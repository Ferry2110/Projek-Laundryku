import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import Badge from '../components/Badge';
import { formatTanggal, linkWA, teksPengingat } from '../util';

export default function Dashboard() {
  const [ringkasan, setRingkasan] = useState(null);
  const [terbaru, setTerbaru] = useState([]);
  const [ingat, setIngat] = useState([]);
  const [error, setError] = useState('');

  const muat = useCallback(async () => {
    try {
      const [a, b, c] = await Promise.all([
        api.get('/pesanan/ringkasan/dashboard'),
        api.get('/pesanan'),
        api.get('/pengingat/hari-ini'),
      ]);
      setRingkasan(a.data);
      setTerbaru(b.data.slice(0, 10));
      setIngat(c.data);
    } catch {
      setError('Gagal memuat data dashboard');
    }
  }, []);

  useEffect(() => {
    muat();
  }, [muat]);

  async function tandai(id) {
    await api.post(`/pengingat/${id}/tandai`);
    muat();
  }

  const kartu = ringkasan
    ? [
        ['Antre', ringkasan.antre],
        ['Proses', ringkasan.proses],
        ['Selesai', ringkasan.selesai],
        ['Belum diambil', ringkasan.belum_diambil],
        ['Terlambat', ringkasan.terlambat],
      ]
    : [];

  return (
    <>
      <h2>Dashboard</h2>
      {error && <p className="galat">{error}</p>}

      <div className="grid-ringkasan">
        {kartu.map(([label, nilai]) => (
          <div className="kartu kartu-angka" key={label}>
            <div className="angka">{nilai}</div>
            <div>{label}</div>
          </div>
        ))}
      </div>

      <div className="kartu">
        <h3 style={{ marginTop: 0 }}>Perlu diingatkan hari ini ({ingat.length})</h3>
        {ingat.length === 0 && <p className="redup">Tidak ada pengingat yang perlu dikirim.</p>}
        {ingat.map((p) => (
          <div className="baris" key={p.id}>
            <div>
              <strong>{p.nomor_pesanan}</strong> - {p.nama}
              <div className="redup">Selesai: {formatTanggal(p.selesai_pada)}</div>
            </div>
            <div className="aksi">
              <a
                className="tombol tombol-wa tombol-kecil"
                href={linkWA(p.nomor_wa, teksPengingat(p.nama, p.nomor_pesanan, p.kode_unik))}
                target="_blank"
                rel="noreferrer"
              >
                Kirim WA
              </a>
              <button className="tombol tombol-kecil" onClick={() => tandai(p.id)}>
                Tandai terkirim
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="kartu">
        <h3 style={{ marginTop: 0 }}>Pesanan terbaru</h3>
        <div className="tabel-bungkus">
          <table>
            <thead>
              <tr><th>No.</th><th>Pelanggan</th><th>Status</th><th>Estimasi</th></tr>
            </thead>
            <tbody>
              {terbaru.map((p) => (
                <tr key={p.id}>
                  <td><Link to={`/order/${p.id}`}>{p.nomor_pesanan}</Link></td>
                  <td>{p.nama}</td>
                  <td>
                    <Badge status={p.status_pengerjaan} />{' '}
                    {Number(p.terlambat) === 1 && <span className="badge badge-terlambat">Terlambat</span>}
                  </td>
                  <td>{formatTanggal(p.estimasi_selesai)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {terbaru.length === 0 && <p className="redup">Belum ada pesanan.</p>}
      </div>
    </>
  );
}
