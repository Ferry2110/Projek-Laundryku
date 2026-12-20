import bcrypt from 'bcryptjs';
import pool from '../config/db.js';

const hash = await bcrypt.hash('admin123', 10);
await pool.query("INSERT INTO pengguna (nama, username, password_hash, peran) VALUES ('Pemilik', 'admin', ?, 'admin')", [hash]);
console.log('Admin dibuat');
process.exit();