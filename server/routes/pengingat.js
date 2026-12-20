import { Router } from 'express';
import pool from '../config/db.js';
import { auth } from '../middleware/auth.js';

const router = Router();
router.use(auth);

async function ambilPengaturan() {
  const [rows] = await pool.query(
    "SELECT kunci, nilai FROM pengaturan WHERE kunci IN ('interval_pengingat_hari', 'maks_pengingat')"
  );
  const peta = Object.fromEntries(rows.map((r) => [r.kunci, Number(r.nilai)]));
  return { interval: peta.interval_pengingat_hari || 3, maks: peta.maks_pengingat || 3 };
}

// Pesanan yang sudah waktunya diingatkan
router.get('/hari-ini', async (req, res) => {
  const { interval, maks } = await ambilPengaturan();
  const [rows] = await pool.query(
    `SELECT p.id, p.nomor_pesanan, p.kode_unik, p.selesai_pada, pl.nama, pl.nomor_wa
     FROM pesanan p JOIN pelanggan pl ON pl.id = p.pelanggan_id
     WHERE p.status_pengerjaan = 'selesai'
       AND p.status_pengambilan = 'belum_diambil'
       AND p.deleted_at IS NULL
       AND (SELECT COUNT(*) FROM pesan_wa w WHERE w.pesanan_id = p.id AND w.jenis = 'pengingat') < ?
       AND COALESCE(
             (SELECT MAX(w.jadwal_kirim) FROM pesan_wa w WHERE w.pesanan_id = p.id AND w.jenis = 'pengingat'),
             p.selesai_pada
           ) <= NOW() - INTERVAL ? DAY
     ORDER BY p.selesai_pada`,
    [maks, interval]
  );
  res.json(rows);
});

// Petugas menandai pengingat sudah dikirim (lewat wa.me)
router.post('/:id/tandai', async (req, res) => {
  await pool.query(
    "INSERT INTO pesan_wa (pesanan_id, jenis, status, waktu_kirim) VALUES (?, 'pengingat', 'terkirim', NOW())",
    [req.params.id]
  );
  res.json({ pesan: 'Pengingat dicatat' });
});

export default router;
