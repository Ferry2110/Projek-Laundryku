import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api';
import Badge from '../components/Badge';
import { formatTanggal } from '../util';

const LANGKAH = ['antre', 'proses', 'selesai'];
const NAMA_LANGKAH = { antre: 'Antre', proses: 'Diproses', selesai: 'Selesai' };

export default function Pelacakan() {
  const { kode } = useParams();
  const [p, setP] = useState(null);
  const [sk, setSk] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/pelacakan/${kode}`).then((r) => setP(r.data)).catch((err) => {
      setError(err.response?.status === 404 ? 'Pesanan tidak ditemukan. Periksa kembali link Anda.' : 'Gagal memuat data. Coba lagi nanti.');
    });
    api.get('/syarat-ketentuan').then((r) => setSk(r.data)).catch(() => {});
  }, [kode]);

  if (error) return <div className="container"><div className="kartu"><p className="galat">{error}</p></div></div>;
  if (!p) return <div className="container">Memuat...</div>;

  const idx = LANGKAH.indexOf(p.status_pengerjaan);
  const dibatalkan = p.status_pengerjaan === 'dibatalkan';
  const sudahSelesai = p.status_pengerjaan === 'selesai';

  return (
    <div className="container">
      <h2 style={{ marginBottom: 4 }}>Status Laundry Anda</h2>
      <p className="redup" style={{ marginTop: 0 }}>Pesanan {p.nomor_pesanan} atas nama {p.nama}</p>

      <div className="kartu">
        {dibatalkan ? (
          <p><Badge status="dibatalkan" /> Pesanan ini dibatalkan.</p>
        ) : (
          <div className="langkah">
            {LANGKAH.map((s, i) => (
              <div key={s} className={'langkah-item' + (i <= idx ? ' aktif' : '')}>
                <div className="bulat">{i + 1}</div>
                <div>{NAMA_LANGKAH[s]}</div>
              </div>
            ))}
          </div>
        )}
        {sudahSelesai && p.status_pengambilan !== 'sudah_diambil' && (
          <p className="pengumuman">Pakaian Anda sudah selesai. Silakan diambil di tempat laundry.</p>
        )}
        {p.status_pengambilan === 'sudah_diambil' && <p className="sukses">Pakaian sudah diambil. Terima kasih!</p>}
      </div>

      <div className="kartu">
        <p>Layanan: <strong>{p.layanan}</strong></p>
        <p>Masuk: {formatTanggal(p.tanggal_masuk)}</p>
        <p>Estimasi selesai: <strong>{formatTanggal(p.estimasi_selesai)}</strong></p>
        <p>Nomor WhatsApp terdaftar: {p.nomor_wa}</p>
        {p.catatan && <p>Catatan: {p.catatan}</p>}
      </div>

      <div className="kartu">
        <h3 style={{ marginTop: 0 }}>Rincian pakaian</h3>
        <div className="tabel-bungkus">
          <table>
            <thead><tr><th>Jenis</th><th>Jumlah</th><th>Berat</th><th>Kondisi</th></tr></thead>
            <tbody>
              {p.items.map((it, i) => (
                <tr key={i}>
                  <td>{it.jenis_pakaian}</td>
                  <td>{it.jumlah}</td>
                  <td>{it.berat} kg</td>
                  <td>{it.catatan_kondisi || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {sk && (
        <details className="kartu">
          <summary><strong>Syarat dan ketentuan</strong></summary>
          <div style={{ whiteSpace: 'pre-wrap', marginTop: 8 }}>{sk.isi}</div>
        </details>
      )}
    </div>
  );
}
