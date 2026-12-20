import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './auth';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import PesananBaru from './pages/PesananBaru';
import Riwayat from './pages/Riwayat';
import DetailPesanan from './pages/DetailPesanan';
import Pelanggan from './pages/Pelanggan';
import SyaratKetentuan from './pages/SyaratKetentuan';
import Pelacakan from './pages/Pelacakan';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Halaman publik */}
          <Route path="/login" element={<Login />} />
          <Route path="/pesanan/:kode" element={<Pelacakan />} />

          {/* Halaman petugas (wajib login) */}
          <Route element={<Layout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/order/baru" element={<PesananBaru />} />
            <Route path="/order" element={<Riwayat />} />
            <Route path="/order/:id" element={<DetailPesanan />} />
            <Route path="/pelanggan" element={<Pelanggan />} />
            <Route path="/syarat" element={<SyaratKetentuan />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
