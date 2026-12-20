import { useEffect, useState } from 'react';
import api from '../api';
import { linkWA } from '../util';

export default function Pelanggan() {
  const [q, setQ] = useState('');
  const [rows, setRows] = useState([]);

  useEffect(() => {
    const t = setTimeout(() => {
      api.get('/pelanggan', { params: { q } }).then((r) => setRows(r.data)).catch(() => {});
    }, 250);
    return () => clearTimeout(t);
  }, [q]);

  return (
    <>
      <h2>Pelanggan</h2>
      <div className="kartu">
        <input placeholder="Cari nama atau nomor..." value={q} onChange={(e) => setQ(e.target.value)} />
        <div className="tabel-bungkus">
          <table>
            <thead><tr><th>Nama</th><th>Nomor WhatsApp</th><th></th></tr></thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p.id}>
                  <td>{p.nama}</td>
                  <td>{p.nomor_wa}</td>
                  <td>
                    <a className="tombol tombol-wa tombol-kecil" href={linkWA(p.nomor_wa, '')} target="_blank" rel="noreferrer">
                      Chat
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {rows.length === 0 && <p className="redup">Pelanggan tidak ditemukan.</p>}
        <p className="redup">Menampilkan maksimal 20 hasil. Pelanggan baru ditambahkan otomatis saat membuat pesanan.</p>
      </div>
    </>
  );
}
