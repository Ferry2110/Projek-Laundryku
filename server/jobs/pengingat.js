import cron from 'node-cron';
import pool from '../config/db.js';

// setiap hari pukul 09.00
cron.schedule('0 9 * * *', async () => {
  // 1. Ubah menjadi 'tidak_diambil' bila pengingat sudah mencapai batas maksimal
  await pool.query(`UPDATE pesanan p SET status_pengambilan = 'tidak_diambil'
    WHERE status_pengerjaan = 'selesai' AND status_pengambilan = 'belum_diambil'
    AND (SELECT COUNT(*) FROM pesan_wa w WHERE w.pesanan_id = p.id AND w.jenis = 'pengingat') >= 3
    AND (SELECT MAX(w.jadwal_kirim) FROM pesan_wa w WHERE w.pesanan_id = p.id AND w.jenis = 'pengingat') < NOW() - INTERVAL 3 DAY`);

  // 2. (Tahap API) kirim pengingat otomatis untuk pesanan yang jatuh tempo
});