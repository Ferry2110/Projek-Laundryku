import { Router } from 'express';
import { nanoid } from 'nanoid';
import pool from '../config/db.js';
import { auth } from '../middleware/auth.js';
import { normalisasiWA } from '../utils/helpers.js';

const router = Router();
router.use(auth);

// Buat pesanan baru
router.post('/', async (req, res) => {
  const { nama, nomor_wa, layanan_id, estimasi_selesai, catatan, sk_disampaikan, items } = req.body;
  const wa = normalisasiWA(nomor_wa || '');
  if (!nama || wa.length < 10 || !layanan_id || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ pesan: 'Data belum lengkap' });
  }
  if (!sk_disampaikan) return res.status(400).json({ pesan: 'Centang dulu: S&K sudah disampaikan' });

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    let [pl] = await conn.query('SELECT id FROM pelanggan WHERE nomor_wa = ?', [wa]);
    let pelangganId = pl[0]?.id;
    if (!pelangganId) {
      const [r] = await conn.query('INSERT INTO pelanggan (nama, nomor_wa) VALUES (?, ?)', [nama, wa]);
      pelangganId = r.insertId;
    }

    const [[sk]] = await conn.query('SELECT MAX(versi) AS v FROM syarat_ketentuan');
    const kode = nanoid(21);
    const [p] = await conn.query(
      'INSERT INTO pesanan (kode_unik, pelanggan_id, layanan_id, estimasi_selesai, catatan, sk_disampaikan, versi_sk, dibuat_oleh) VALUES (?,?,?,?,?,1,?,?)',
      [kode, pelangganId, layanan_id, estimasi_selesai || null, catatan || null, sk.v, req.user.id]
    );
    const nomor = 'LDR' + String(p.insertId).padStart(3, '0');
    await conn.query('UPDATE pesanan SET nomor_pesanan = ? WHERE id = ?', [nomor, p.insertId]);

    for (const it of items) {
      await conn.query(
        'INSERT INTO item_pesanan (pesanan_id, jenis_pakaian, jumlah, berat, catatan_kondisi) VALUES (?,?,?,?,?)',
        [p.insertId, it.jenis_pakaian, it.jumlah, it.berat, it.catatan_kondisi || null]
      );
    }
    await conn.query("INSERT INTO riwayat_status (pesanan_id, jenis_status, nilai_baru, diubah_oleh) VALUES (?, 'pengerjaan', 'antre', ?)", [p.insertId, req.user.id]);

    await conn.commit();
    res.status(201).json({ id: p.insertId, nomor_pesanan: nomor, kode_unik: kode, link: process.env.CLIENT_URL + '/pesanan/' + kode });
  } catch (e) {
    await conn.rollback();
    console.error(e);
    res.status(500).json({ pesan: 'Gagal menyimpan pesanan' });
  } finally {
    conn.release();
  }
});

// Daftar / riwayat pesanan (cari + filter)
router.get('/', async (req, res) => {
  const q = '%' + (req.query.q || '') + '%';
  const params = [q, q];
  let sql = `SELECT p.id, p.nomor_pesanan, p.kode_unik, p.tanggal_masuk, p.estimasi_selesai, p.status_pengerjaan, p.status_pengambilan,
    pl.nama, pl.nomor_wa, l.nama AS layanan,
    (p.status_pengerjaan IN ('antre','proses') AND p.estimasi_selesai IS NOT NULL AND p.estimasi_selesai < NOW()) AS terlambat
    FROM pesanan p JOIN pelanggan pl ON pl.id = p.pelanggan_id JOIN layanan l ON l.id = p.layanan_id
    WHERE p.deleted_at IS NULL AND (p.nomor_pesanan LIKE ? OR pl.nama LIKE ?)`;
  if (req.query.status) { sql += ' AND p.status_pengerjaan = ?'; params.push(req.query.status); }
  sql += ' ORDER BY p.id DESC LIMIT 100';
  const [rows] = await pool.query(sql, params);
  res.json(rows);
});

// Detail satu pesanan
router.get('/:id', async (req, res) => {
  const [[p]] = await pool.query(
    'SELECT p.*, pl.nama, pl.nomor_wa, l.nama AS layanan FROM pesanan p JOIN pelanggan pl ON pl.id = p.pelanggan_id JOIN layanan l ON l.id = p.layanan_id WHERE p.id = ? AND p.deleted_at IS NULL',
    [req.params.id]
  );
  if (!p) return res.status(404).json({ pesan: 'Tidak ditemukan' });
  const [items] = await pool.query('SELECT * FROM item_pesanan WHERE pesanan_id = ?', [p.id]);
  const [riwayat] = await pool.query('SELECT * FROM riwayat_status WHERE pesanan_id = ? ORDER BY id', [p.id]);
  res.json({ ...p, items, riwayat });
});

// Ubah status pengerjaan / pengambilan
router.patch('/:id/status', async (req, res) => {
  const { jenis, nilai, alasan } = req.body;
  const kolom = jenis === 'pengerjaan' ? 'status_pengerjaan' : jenis === 'pengambilan' ? 'status_pengambilan' : null;
  const sah = {
    pengerjaan: ['antre', 'proses', 'selesai', 'dibatalkan'],
    pengambilan: ['belum_diambil', 'sudah_diambil'],
  };
  if (!kolom || !sah[jenis].includes(nilai)) return res.status(400).json({ pesan: 'Status tidak valid' });

  const [[p]] = await pool.query('SELECT * FROM pesanan WHERE id = ? AND deleted_at IS NULL', [req.params.id]);
  if (!p) return res.status(404).json({ pesan: 'Tidak ditemukan' });
  if (jenis === 'pengambilan' && nilai === 'sudah_diambil' && p.status_pengerjaan !== 'selesai') {
    return res.status(400).json({ pesan: 'Pesanan belum selesai' });
  }
  if (nilai === 'dibatalkan' && !alasan) return res.status(400).json({ pesan: 'Alasan pembatalan wajib' });

  let sql = `UPDATE pesanan SET ${kolom} = ?`;
  const params = [nilai];
  if (nilai === 'selesai') sql += ', selesai_pada = NOW()';
  if (nilai === 'dibatalkan') { sql += ', alasan_batal = ?'; params.push(alasan); }
  sql += ' WHERE id = ?';
  params.push(p.id);

  await pool.query(sql, params);
  await pool.query('INSERT INTO riwayat_status (pesanan_id, jenis_status, nilai_lama, nilai_baru, diubah_oleh) VALUES (?,?,?,?,?)', [p.id, jenis, p[kolom], nilai, req.user.id]);
  res.json({ pesan: 'Status diperbarui' });
});

// Ubah estimasi
router.patch('/:id/estimasi', async (req, res) => {
  await pool.query('UPDATE pesanan SET estimasi_selesai = ? WHERE id = ?', [req.body.estimasi_selesai, req.params.id]);
  res.json({ pesan: 'Estimasi diperbarui' });
});

// Ringkasan dashboard
router.get('/ringkasan/dashboard', async (req, res) => {
  const [[r]] = await pool.query(`SELECT
    SUM(status_pengerjaan = 'antre') AS antre,
    SUM(status_pengerjaan = 'proses') AS proses,
    SUM(status_pengerjaan = 'selesai') AS selesai,
    SUM(status_pengerjaan = 'selesai' AND status_pengambilan = 'belum_diambil') AS belum_diambil,
    SUM(status_pengerjaan IN ('antre','proses') AND estimasi_selesai < NOW()) AS terlambat
    FROM pesanan WHERE deleted_at IS NULL`);
  res.json(r);
});

export default router;