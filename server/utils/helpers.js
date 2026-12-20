export function normalisasiWA(nomor) {
  let s = String(nomor).replace(/\D/g, '');
  if (s.startsWith('0')) s = '62' + s.slice(1);
  else if (s.startsWith('8')) s = '62' + s;
  return s;
}

export function samarkanWA(nomor) {
  return nomor.slice(0, 5) + '****' + nomor.slice(-3);
}