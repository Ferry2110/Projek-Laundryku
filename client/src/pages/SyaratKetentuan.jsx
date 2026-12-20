import { useEffect, useState } from 'react';
import api from '../api';
import { useAuth } from '../auth';

export default function SyaratKetentuan() {
  const { user } = useAuth();
  const [isi, setIsi] = useState('');
  const [versi, setVersi] = useState(null);
  const [pesan, setPesan] = useState('');
  const [error, setError] = useState('');
  const admin = user?.peran === 'admin';

  useEffect(() => {
    api.get('/syarat-ketentuan').then((r) => {
      setIsi(r.data?.isi || '');
      setVersi(r.data?.versi);
    }).catch(() => setError('Gagal memuat syarat dan ketentuan'));
  }, []);

  async function simpan() {
    setPesan('');
    setError('');
    try {
      const r = await api.put('/syarat-ketentuan', { isi });
      setVersi(r.data.versi);
      setPesan('Tersimpan sebagai versi ' + r.data.versi);
    } catch (err) {
      setError(err.response?.data?.pesan || 'Gagal menyimpan');
    }
  }

  return (
    <>
      <h2>Syarat dan Ketentuan {versi ? `(versi ${versi})` : ''}</h2>
      <div className="kartu">
        {admin ? (
          <>
            <textarea rows="14" value={isi} onChange={(e) => setIsi(e.target.value)} />
            {pesan && <p className="sukses">{pesan}</p>}
            {error && <p className="galat">{error}</p>}
            <button className="tombol" onClick={simpan}>Simpan versi baru</button>
            <p className="redup">Setiap simpan membuat versi baru. Pesanan lama tetap mencatat versi saat dibuat.</p>
          </>
        ) : (
          <>
            <div style={{ whiteSpace: 'pre-wrap' }}>{isi}</div>
            <p className="redup">Hanya Admin yang dapat mengubah syarat dan ketentuan.</p>
          </>
        )}
      </div>
    </>
  );
}
