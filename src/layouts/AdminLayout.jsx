import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  CheckSquare,
  ExternalLink,
  FileText,
  FolderKanban,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Wallet,
  X,
} from 'lucide-react';
import { Link, NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom';
import { SiparangLogo } from '../assets/SiparangLogo.jsx';
import { useApp } from '../context/AppContext.jsx';
import { getEscalationInfo } from '../utils/workingDays.js';

export function AdminLayout() {
  const { db, session, logout } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const counts = useMemo(() => {
    const newCount = db.complaints.filter((c) => c.status === 'Diterima').length;
    const escCount = db.complaints.filter((c) => getEscalationInfo(c).isEscalatedNow).length;
    return { newCount, escCount };
  }, [db.complaints]);

  if (!session || session.role !== 'admin') {
    return <Navigate to="/login" replace />;
  }

  const navClass = ({ isActive }) => `dash-nav-item${isActive ? ' active' : ''}`;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="dash-shell">
      <div
        className={`sidebar-backdrop${sidebarOpen ? ' open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      <aside className={`dash-sidebar${sidebarOpen ? ' open' : ''}`} aria-label="Menu Admin Desa">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Link to="/" style={{ textDecoration: 'none' }}>
            <SiparangLogo size={36} light />
          </Link>
          <button
            type="button"
            className="mobile-menu-btn"
            style={{ background: 'rgba(255,255,255,0.12)', color: '#fff', borderColor: 'transparent' }}
            onClick={() => setSidebarOpen(false)}
            aria-label="Tutup menu sidebar"
          >
            <X size={16} />
          </button>
        </div>

        <div
          style={{
            background: 'rgba(255,255,255,0.08)',
            borderRadius: 8,
            padding: '10px 12px',
            fontSize: '0.78rem',
          }}
        >
          <div style={{ fontWeight: 700, color: '#ffffff' }}>{session.name}</div>
          <div style={{ color: '#cbd5e1' }}>{session.jabatan}</div>
          <div style={{ color: '#86efac', marginTop: 3 }}>2FA Simulasi: Terverifikasi</div>
        </div>

        <nav className="dash-nav">
          <NavLink to="/admin" end className={navClass} onClick={() => setSidebarOpen(false)}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 9 }}>
              <LayoutDashboard size={17} /> Dashboard
            </span>
          </NavLink>
          <NavLink to="/admin/pengaduan" className={navClass} onClick={() => setSidebarOpen(false)}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 9 }}>
              <Inbox size={17} /> Pengaduan Masuk
            </span>
            {counts.newCount > 0 && <span className="dash-nav-count">{counts.newCount}</span>}
          </NavLink>
          <NavLink to="/admin/verifikasi" className={navClass} onClick={() => setSidebarOpen(false)}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 9 }}>
              <CheckSquare size={17} /> Verifikasi Pengaduan
            </span>
            {counts.escCount > 0 && (
              <span className="dash-nav-count" title="Tiket eskalasi >7 hari kerja">
                {counts.escCount}!
              </span>
            )}
          </NavLink>
          <NavLink to="/admin/proyek" className={navClass} onClick={() => setSidebarOpen(false)}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 9 }}>
              <FolderKanban size={17} /> Manajemen Proyek
            </span>
          </NavLink>
          <NavLink to="/admin/apbdes" className={navClass} onClick={() => setSidebarOpen(false)}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 9 }}>
              <Wallet size={17} /> Manajemen APBDes
            </span>
          </NavLink>
          <NavLink to="/admin/dokumen" className={navClass} onClick={() => setSidebarOpen(false)}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 9 }}>
              <FileText size={17} /> Arsip Dokumen
            </span>
          </NavLink>
          <NavLink to="/admin/laporan" className={navClass} onClick={() => setSidebarOpen(false)}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 9 }}>
              <BarChart3 size={17} /> Laporan Kinerja
            </span>
          </NavLink>
          <NavLink to="/admin/pengaturan" className={navClass} onClick={() => setSidebarOpen(false)}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 9 }}>
              <Settings size={17} /> Pengaturan Akun
            </span>
          </NavLink>
        </nav>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <Link
            to="/"
            className="btn btn-outline btn-sm"
            style={{ background: 'transparent', color: '#e2e8f0', borderColor: 'rgba(255,255,255,0.28)' }}
          >
            <ExternalLink size={15} /> Portal Publik Warga
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="btn btn-sm"
            style={{ background: '#dc2626', color: '#fff' }}
          >
            <LogOut size={15} /> Keluar
          </button>
        </div>
      </aside>

      <div className="dash-main">
        <header className="dash-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Buka menu panel admin"
            >
              <Menu size={18} />
            </button>
            <div>
              <div style={{ fontWeight: 700, color: 'var(--navy)', fontSize: '0.95rem' }}>
                Panel Admin / Operator Desa Parangjoro
              </div>
              <div style={{ fontSize: '0.76rem', color: 'var(--muted)' }}>
                Hak akses tulis aktif • Penyimpanan lokal prototype (DATA DEMO)
              </div>
            </div>
          </div>
          <span className="demo-pill">PROTOTYPE RBAC ADMIN</span>
        </header>

        <main className="dash-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
