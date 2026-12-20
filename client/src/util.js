// Ganti dengan nama laundry kamu (dipakai di teks WhatsApp)
export const NAMA_LAUNDRY = 'Laundry Kami';

export const LABEL_PENGERJAAN = { antre: 'Antre', proses: 'Proses', selesai: 'Selesai', dibatalkan: 'Dibatalkan' };
export const LABEL_PENGAMBILAN = { belum_diambil: 'Belum diambil', sudah_diambil: 'Sudah diambil', tidak_diambil: 'Tidak diambil' };

export function formatTanggal(s) {
  if (!s) return '-';
  const d = new Date(String(s).replace(' ', 'T'));
  if (isNaN(d)) return s;
  return d.toLocaleString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

// "2026-12-22 17:00:00" -> "2026-12-22T17:00" (untuk input datetime-local)
export function keInputDatetime(s) {
  return s ? String(s).slice(0, 16).replace(' ', 'T') : '';
}

// "2026-12-22T17:00" -> "2026-12-22 17:00:00" (untuk dikirim ke server)
export function dariInputDatetime(v) {
  return v ? v.replace('T', ' ') + ':00' : null;
}

export function normalisasiWA(nomor) {
  let s = String(nomor).replace(/\D/g, '');
  if (s.startsWith('0')) s = '62' + s.slice(1);
  else if (s.startsWith('8')) s = '62' + s;
  return s;
}

export function linkWA(nomor, teks) {
  return 'https://wa.me/' + normalisasiWA(nomor) + '?text=' + encodeURIComponent(teks);
}

export function linkPelacakan(kode) {
  return window.location.origin + '/pesanan/' + kode;
}

export function teksDiterima(nama, nomorPesanan, kode) {
  return `Halo ${nama}, pakaian Anda sudah kami terima di ${NAMA_LAUNDRY} dengan nomor pesanan ${nomorPesanan}. Pantau status dan estimasi selesai di sini: ${linkPelacakan(kode)}`;
}

export function teksSelesai(nama, nomorPesanan, kode) {
  return `Halo ${nama}, pakaian Anda dengan nomor pesanan ${nomorPesanan} di ${NAMA_LAUNDRY} sudah selesai dan siap diambil. Detail pesanan: ${linkPelacakan(kode)}. Terima kasih.`;
}

export function teksPengingat(nama, nomorPesanan, kode) {
  return `Halo ${nama}, kami dari ${NAMA_LAUNDRY}. Kami ingin mengingatkan bahwa pakaian Anda dengan nomor pesanan ${nomorPesanan} sudah selesai dan masih berada di tempat kami. Silakan melakukan pengambilan. Detail: ${linkPelacakan(kode)}. Terima kasih.`;
}
