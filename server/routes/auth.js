import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '../config/db.js';
import { auth } from '../middleware/auth.js';

const router = Router();

router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  const [rows] = await pool.query('SELECT * FROM pengguna WHERE username = ? AND aktif = 1', [username]);
  const user = rows[0];
  if (!user || !(await bcrypt.compare(password || '', user.password_hash))) {
    return res.status(401).json({ pesan: 'Username atau password salah' });
  }
  const token = jwt.sign({ id: user.id, nama: user.nama, peran: user.peran }, process.env.JWT_SECRET, { expiresIn: '12h' });
  res.cookie('token', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 12 * 60 * 60 * 1000,
  });
  res.json({ id: user.id, nama: user.nama, peran: user.peran });
});

router.post('/logout', (req, res) => {
  res.clearCookie('token');
  res.json({ pesan: 'Berhasil logout' });
});

router.get('/me', auth, (req, res) => res.json(req.user));

export default router;