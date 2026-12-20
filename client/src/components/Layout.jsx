import { Navigate, NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../auth';

export default function Layout() {
  const { user, loading, logout } = useAuth();

  if (loading) return <div className="container">Memuat...</div>;
  if (!user) return <Navigate to="/login" replace />;

  return (
    <>
      <header className="topbar">
        <div className="topbar-isi">
          <strong>Pengingat Laundry</strong>
          <nav>
            <NavLink to="/" end>Dashboard</NavLink>
            <NavLink to="/order/baru">Pesanan Baru</NavLink>
            <NavLink to="/order" end>Riwayat</NavLink>
            <NavLink to="/pelanggan">Pelanggan</NavLink>
            <NavLink to="/syarat">S&amp;K</NavLink>
          </nav>
          <button className="tombol tombol-kecil tombol-abu" onClick={logout}>
            Keluar ({user.nama})
          </button>
        </div>
      </header>
      <main className="container">
        <Outlet />
      </main>
    </>
  );
}
