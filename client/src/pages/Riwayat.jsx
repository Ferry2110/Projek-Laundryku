import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import Badge from '../components/Badge';
import { formatTanggal } from '../util';

export default function Riwayat() {
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const t = setTimeout(() => {
      api
        .get('/pesanan', { params: { q, status } })
        .then((r) => setRows(r.data))
        .catch(() => setError('Gagal memuat riwayat'));
    }, 250);
    return () => clearTimeout(t);
  }, [q, status]);

  return (
    <>
      <h2>Riwayat Pesanan</h2>
      <div className="kartu">
        <div className="filter">
          <input placeholder="Cari nomor pesanan atau nama..." value={q} onChange={(e) => setQ(e.target.value)} />
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">Semua status</option>
            <option value="antre">Antre</option>
            <option value="proses">Proses</option>
            <option value="selesai">Selesai</option>
            <option value="dibatalkan">Dibatalkan</option>
          </select>
        </div>
        {error && <p className="galat">{error}</p>}
        <div className="tabel-bungkus">
          <table>
            <thead>
              <tr><th>No.</th><th>Pelanggan</th><th>Layanan</th><th>Masuk</th><th>Estimasi</th><th>Status</th><th>Pengambilan</th></tr>
            </thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p.id}>
                  <td><Link to={`/order/${p.id}`}>{p.nomor_pesanan}</Link></td>
                  <td>{p.nama}</td>
                  <td>{p.layanan}</td>
                  <td>{formatTanggal(p.tanggal_masuk)}</td>
                  <td>{formatTanggal(p.estimasi_selesai)}</td>
                  <td>
                    <Badge status={p.status_pengerjaan} />{' '}
                    {Number(p.terlambat) === 1 && <span className="badge badge-terlambat">Terlambat</span>}
                  </td>
                  <td><Badge status={p.status_pengambilan} jenis="pengambilan" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {rows.length === 0 && <p className="redup">Tidak ada pesanan.</p>}
      </div>
    </>
  );
}
