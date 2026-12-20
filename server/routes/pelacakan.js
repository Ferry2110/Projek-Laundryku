import { Router } from 'express';
import pool from '../config/db.js';
import { samarkanWA } from '../utils/helpers.js';

const router = Router();

router.get('/:kode', async (req, res) => {
  const [[p]] = await pool.query(
    `SELECT p.id, p.nomor_pesanan, p.tanggal_masuk, p.estimasi_selesai, p.status_pengerjaan, p.status_pengambilan, p.catatan,
      pl.nama, pl.nomor_wa, l.nama AS layanan
     FROM pesanan p JOIN pelanggan pl ON pl.id = p.pelanggan_id JOIN layanan l ON l.id = p.layanan_id
     WHERE p.kode_unik = ? AND p.deleted_at IS NULL`,
    [req.params.kode]
  );
  if (!p) return res.status(404).json({ pesan: 'Pesanan tidak ditemukan' });
  const [items] = await pool.query('SELECT jenis_pakaian, jumlah, berat, catatan_kondisi FROM item_pesanan WHERE pesanan_id = ?', [p.id]);
  delete p.id;
  res.json({ ...p, nomor_wa: samarkanWA(p.nomor_wa), items });
});

export default router;