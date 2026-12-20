import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api';
import Badge from '../components/Badge';
import {
  formatTanggal, keInputDatetime, dariInputDatetime, linkWA, linkPelacakan, teksDiterima, teksSelesai,
} from '../util';

export default function DetailPesanan() {
  const { id } = useParams();
  const [p, setP] = useState(null);
  const [estimasi, setEstimasi] = useState('');
  const [pesan, setPesan] = useState('');
  const [error, setError] = useState('');

  const muat = useCallback(async () => {
    try {
      const r = await api.get(`/pesanan/${id}`);
      setP(r.data);
      setEstimasi(keInputDatetime(r.data.estimasi_selesai));
    } catch {
      setError('Pesanan tidak ditemukan');
    }
  }, [id]);

  useEffect(() => {
    muat();
  }, [muat]);

  async function ubahStatus(jenis, nilai) {
    setPesan('');
    setError('');
    let alasan;
    if (nilai === 'dibatalkan') {
      alasan = window.prompt('Alasan pembatalan?');
      if (!alasan) return;
    }
    try {
      await api.patch(`/pesanan/${id}/status`, { jenis, nilai, alasan });
      setPesan('Status diperbarui');
      muat();
    } catch (err) {
      setError(err.response?.data?.pesan || 'Gagal mengubah status');
    }
  }

  async function simpanEstimasi() {
    setPesan('');
    try {
      await api.patch(`/pesanan/${id}/estimasi`, { estimasi_selesai: dariInputDatetime(estimasi) });
      setPesan('Estimasi diperbarui');
      muat();
    } catch {
      setError('Gagal mengubah estimasi');
    }
  }

  if (error && !p) return <p className="galat">{error}</p>;
  if (!p) return <p>Memuat...</p>;

  const link = linkPelacakan(p.kode_unik);
  const dibatalkan = p.status_pengerjaan === 'dibatalkan';
  const totalBerat = p.items.reduce((s, it) => s + Number(it.berat), 0);

  return (
    <>
      <h2>Pesanan {p.nomor_pesanan}</h2>
      {pesan && <p className="sukses">{pesan}</p>}
      {error && <p className="galat">{error}</p>}

      <div className="kartu">
        <p><strong>{p.nama}</strong> ({p.nomor_wa})</p>
        <p>Layanan: {p.layanan}</p>
        <p>Masuk: {formatTanggal(p.tanggal_masuk)}</p>
        <p>
          Status: <Badge status={p.status_pengerjaan} />{' '}
          <Badge status={p.status_pengambilan} jenis="pengambilan" />
        </p>
        {p.alasan_batal && <p className="redup">Alasan batal: {p.alasan_batal}</p>}
        {p.catatan && <p>Catatan: {p.catatan}</p>}
      </div>

      <div className="kartu">
        <h3 style={{ marginTop: 0 }}>Rincian pakaian</h3>
        <div className="tabel-bungkus">
          <table>
            <thead><tr><th>Jenis</th><th>Jumlah</th><th>Berat</th><th>Kondisi</th></tr></thead>
            <tbody>
              {p.items.map((it) => (
                <tr key={it.id}>
                  <td>{it.jenis_pakaian}</td>
                  <td>{it.jumlah}</td>
                  <td>{it.berat} kg</td>
                  <td>{it.catatan_kondisi || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="redup">Total berat: {totalBerat.toFixed(1)} kg</p>
      </div>

      {!dibatalkan && (
        <div className="kartu">
          <h3 style={{ marginTop: 0 }}>Ubah status</h3>
          <div className="aksi">
            {['antre', 'proses', 'selesai'].map((s) => (
              <button
                key={s}
                className={'tombol tombol-kecil ' + (p.status_pengerjaan === s ? '' : 'tombol-abu')}
                disabled={p.status_pengerjaan === s}
                onClick={() => ubahStatus('pengerjaan', s)}
              >
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </button>
            ))}
            <button className="tombol tombol-bahaya tombol-kecil" onClick={() => ubahStatus('pengerjaan', 'dibatalkan')}>
              Batalkan pesanan
            </button>
          </div>
          {p.status_pengerjaan === 'selesai' && p.status_pengambilan !== 'sudah_diambil' && (
            <div style={{ marginTop: 12 }}>
              <button className="tombol" onClick={() => ubahStatus('pengambilan', 'sudah_diambil')}>
                Tandai sudah diambil
              </button>
            </div>
          )}

          <label style={{ marginTop: 16 }}>Estimasi selesai</label>
          <div className="aksi">
            <input type="datetime-local" value={estimasi} onChange={(e) => setEstimasi(e.target.value)} style={{ maxWidth: 260, marginBottom: 0 }} />
            <button className="tombol tombol-kecil" onClick={simpanEstimasi}>Simpan estimasi</button>
          </div>
        </div>
      )}

      <div className="kartu">
        <h3 style={{ marginTop: 0 }}>WhatsApp dan link</h3>
        <p className="redup">Link pelacakan: <code>{link}</code></p>
        <div className="aksi">
          <a className="tombol tombol-wa tombol-kecil" target="_blank" rel="noreferrer"
            href={linkWA(p.nomor_wa, teksDiterima(p.nama, p.nomor_pesanan, p.kode_unik))}>
            Kirim link pesanan
          </a>
          {p.status_pengerjaan === 'selesai' && (
            <a className="tombol tombol-wa tombol-kecil" target="_blank" rel="noreferrer"
              href={linkWA(p.nomor_wa, teksSelesai(p.nama, p.nomor_pesanan, p.kode_unik))}>
              Kabari sudah selesai
            </a>
          )}
          <button className="tombol tombol-abu tombol-kecil" onClick={() => navigator.clipboard.writeText(link)}>
            Salin link
          </button>
        </div>
      </div>

      <div className="kartu">
        <h3 style={{ marginTop: 0 }}>Riwayat status</h3>
        {p.riwayat.map((r) => (
          <div className="redup" key={r.id}>
            {formatTanggal(r.waktu)}: {r.jenis_status} {r.nilai_lama ? `${r.nilai_lama} → ` : ''}{r.nilai_baru}
          </div>
        ))}
      </div>
    </>
  );
}
