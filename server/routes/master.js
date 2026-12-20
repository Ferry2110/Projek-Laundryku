import { Router } from 'express';
import pool from '../config/db.js';
import { auth, hanyaAdmin } from '../middleware/auth.js';

const router = Router();

router.get('/layanan', auth, async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM layanan WHERE aktif = 1');
  res.json(rows);
});

router.get('/pelanggan', auth, async (req, res) => {
  const q = '%' + (req.query.q || '') + '%';
  const [rows] = await pool.query('SELECT * FROM pelanggan WHERE nama LIKE ? OR nomor_wa LIKE ? ORDER BY nama LIMIT 20', [q, q]);
  res.json(rows);
});

router.get('/syarat-ketentuan', async (req, res) => {
  const [rows] = await pool.query('SELECT versi, isi FROM syarat_ketentuan ORDER BY versi DESC LIMIT 1');
  res.json(rows[0]);
});

router.put('/syarat-ketentuan', auth, hanyaAdmin, async (req, res) => {
  const [[{ v }]] = await pool.query('SELECT COALESCE(MAX(versi), 0) + 1 AS v FROM syarat_ketentuan');
  await pool.query('INSERT INTO syarat_ketentuan (versi, isi) VALUES (?, ?)', [v, req.body.isi]);
  res.json({ versi: v });
});

export default router;