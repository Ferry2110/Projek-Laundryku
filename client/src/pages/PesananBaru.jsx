import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { dariInputDatetime, linkWA, linkPelacakan, teksDiterima } from '../util';

const itemKosong = () => ({ jenis_pakaian: '', jumlah: 1, berat: '', catatan_kondisi: '' });

export default function PesananBaru() {
  const [layanan, setLayanan] = useState([]);
  const [form, setForm] = useState({ nama: '', nomor_wa: '', layanan_id: '', estimasi_selesai: '', catatan: '', sk: false });
  const [items, setItems] = useState([itemKosong()]);
  const [saran, setSaran] = useState([]);
  const [terpilih, setTerpilih] = useState('');
  const [error, setError] = useState('');
  const [kirim, setKirim] = useState(false);
  const [hasil, setHasil] = useState(null);

  useEffect(() => {
    api.get('/layanan').then((r) => setLayanan(r.data)).catch(() => setError('Gagal memuat layanan'));
  }, []);

  // Saran pelanggan lama saat mengetik nama
  useEffect(() => {
    if (form.nama.length < 2 || form.nama === terpilih) return;
    const t = setTimeout(() => {
      api.get('/pelanggan', { params: { q: form.nama } }).then((r) => setSaran(r.data)).catch(() => {});
    }, 300);
    return () => clearTimeout(t);
  }, [form.nama, terpilih]);

  const ubah = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const ubahItem = (i, k, v) => setItems((arr) => arr.map((it, n) => (n === i ? { ...it, [k]: v } : it)));

  function pilihPelanggan(p) {
    setForm((f) => ({ ...f, nama: p.nama, nomor_wa: p.nomor_wa }));
    setTerpilih(p.nama);
    setSaran([]);
  }

  async function submit(e) {
    e.preventDefault();
    setError('');
    setKirim(true);
    try {
      const r = await api.post('/pesanan', {
        nama: form.nama,
        nomor_wa: form.nomor_wa,
        layanan_id: Number(form.layanan_id),
        estimasi_selesai: dariInputDatetime(form.estimasi_selesai),
        catatan: form.catatan,
        sk_disampaikan: form.sk,
        items: items.map((it) => ({
          jenis_pakaian: it.jenis_pakaian,
          jumlah: Number(it.jumlah),
          berat: Number(it.berat),
          catatan_kondisi: it.catatan_kondisi,
        })),
      });
      setHasil({ ...r.data, nama: form.nama, nomor_wa: form.nomor_wa });
    } catch (err) {
      setError(err.response?.data?.pesan || 'Gagal menyimpan pesanan');
    } finally {
      setKirim(false);
    }
  }

  if (hasil) {
    const link = linkPelacakan(hasil.kode_unik);
    return (
      <div className="kartu">
        <h2 style={{ marginTop: 0 }}>Pesanan tersimpan</h2>
        <p>Nomor pesanan: <strong>{hasil.nomor_pesanan}</strong></p>
        <p>Link pelacakan:<br /><code>{link}</code></p>
        <div className="aksi">
          <a
            className="tombol tombol-wa"
            href={linkWA(hasil.nomor_wa, teksDiterima(hasil.nama, hasil.nomor_pesanan, hasil.kode_unik))}
            target="_blank"
            rel="noreferrer"
          >
            Kirim link via WhatsApp
          </a>
          <button className="tombol tombol-abu" onClick={() => navigator.clipboard.writeText(link)}>Salin link</button>
          <Link className="tombol tombol-abu" to={`/order/${hasil.id}`}>Lihat pesanan</Link>
          <Link className="tombol tombol-abu" to="/order/baru" reloadDocument>Pesanan baru lagi</Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit}>
      <h2>Pesanan Baru</h2>

      <div className="kartu">
        <h3 style={{ marginTop: 0 }}>Pelanggan</h3>
        <label>Nama</label>
        <input value={form.nama} onChange={(e) => ubah('nama', e.target.value)} />
        {saran.length > 0 && form.nama !== terpilih && (
          <div className="saran">
            <div className="redup">Pelanggan lama:</div>
            {saran.map((p) => (
              <button type="button" key={p.id} className="saran-item" onClick={() => pilihPelanggan(p)}>
                {p.nama} - {p.nomor_wa}
              </button>
            ))}
          </div>
        )}
        <label>Nomor WhatsApp</label>
        <input value={form.nomor_wa} onChange={(e) => ubah('nomor_wa', e.target.value)} placeholder="0812xxxxxxx" inputMode="tel" />
      </div>

      <div className="kartu">
        <h3 style={{ marginTop: 0 }}>Layanan</h3>
        <label>Jenis layanan</label>
        <select value={form.layanan_id} onChange={(e) => ubah('layanan_id', e.target.value)}>
          <option value="">Pilih layanan...</option>
          {layanan.map((l) => <option key={l.id} value={l.id}>{l.nama}</option>)}
        </select>
        <label>Estimasi selesai</label>
        <input type="datetime-local" value={form.estimasi_selesai} onChange={(e) => ubah('estimasi_selesai', e.target.value)} />
      </div>

      <div className="kartu">
        <h3 style={{ marginTop: 0 }}>Rincian pakaian</h3>
        {items.map((it, i) => (
          <div className="item-baris" key={i}>
            <input placeholder="Jenis (kemeja, kaos...)" value={it.jenis_pakaian} onChange={(e) => ubahItem(i, 'jenis_pakaian', e.target.value)} />
            <input type="number" min="1" placeholder="Jumlah" value={it.jumlah} onChange={(e) => ubahItem(i, 'jumlah', e.target.value)} />
            <input type="number" min="0" step="0.1" placeholder="Berat (kg)" value={it.berat} onChange={(e) => ubahItem(i, 'berat', e.target.value)} />
            <input placeholder="Catatan kondisi (opsional)" value={it.catatan_kondisi} onChange={(e) => ubahItem(i, 'catatan_kondisi', e.target.value)} />
            {items.length > 1 && (
              <button type="button" className="tombol tombol-bahaya tombol-kecil" onClick={() => setItems((a) => a.filter((_, n) => n !== i))}>
                Hapus
              </button>
            )}
          </div>
        ))}
        <button type="button" className="tombol tombol-abu tombol-kecil" onClick={() => setItems((a) => [...a, itemKosong()])}>
          + Tambah baris
        </button>
        <label style={{ marginTop: 12 }}>Catatan pesanan (opsional)</label>
        <textarea rows="2" value={form.catatan} onChange={(e) => ubah('catatan', e.target.value)} />
      </div>

      <div className="kartu">
        <label className="centang">
          <input type="checkbox" checked={form.sk} onChange={(e) => ubah('sk', e.target.checked)} />
          Syarat dan ketentuan sudah disampaikan kepada pelanggan
        </label>
        {error && <p className="galat">{error}</p>}
        <button className="tombol" disabled={kirim}>{kirim ? 'Menyimpan...' : 'Simpan pesanan'}</button>
      </div>
    </form>
  );
}
