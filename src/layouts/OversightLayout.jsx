import React, { useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  ExternalLink,
  Eye,
  FileSpreadsheet,
  Inbox,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { Link, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { SiparangLogo } from '../assets/SiparangLogo.jsx';
import { useApp } from '../context/AppContext.jsx';
import { getEscalationInfo } from '../utils/workingDays.js';

export function OversightLayout() {
  const { db, session, logout } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  if (!session || session.role !== 'bpd') {
    return <Navigate to="/login" replace />;
  }

  const escCount = db.complaints.filter((c) => getEscalationInfo(c).isEscalatedNow).length;
  const activeTab = new URLSearchParams(location.search).get('tab') || 'ringkasan';

  const navTab = (tab) => `dash-nav-item${activeTab === tab ? ' active' : ''}`;

  const goTab = (tab) => {
    navigate(`/pengawas?tab=${tab}`);
    setSidebarOpen(false);
  };

  return (
    <div className="dash-shell">
      <div
        className={`sidebar-backdrop${sidebarOpen ? ' open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      <aside className={`dash-sidebar oversight${sidebarOpen ? ' open' : ''}`}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Link to="/" style={{ textDecoration: 'none' }}>
            <SiparangLogo size={36} light />
          </Link>
          <button
            type="button"
            className="mobile-menu-btn"
            style={{ background: 'rgba(255,255,255,0.12)', color: '#fff', borderColor: 'transparent' }}
            onClick={() => setSidebarOpen(false)}
            aria-label="Tutup menu pengawas"
          >
            <X size={16} />
          </button>
        </div>

        <div
          style={{
            background: 'rgba(255,255,255,0.1)',
            borderRadius: 8,
            padding: '10px 12px',
            fontSize: '0.78rem',
          }}
        >
          <div style={{ fontWeight: 700, color: '#ffffff' }}>{session.name}</div>
          <div style={{ color: '#d1fae5' }}>{session.jabatan}</div>
          <div style={{ color: '#fde68a', marginTop: 4, fontWeight: 700 }}>
            Akses: READ-ONLY (Tidak bisa ubah/hapus)
          </div>
        </div>

        <nav className="dash-nav">
          <button type="button" className={navTab('ringkasan')} onClick={() => goTab('ringkasan')}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 9 }}>
              <AlertTriangle size={17} /> Ringkasan &amp; Eskalasi
            </span>
            {escCount > 0 && <span className="dash-nav-count">{escCount}</span>}
          </button>
          <button type="button" className={navTab('pengaduan')} onClick={() => goTab('pengaduan')}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 9 }}>
              <Inbox size={17} /> Seluruh Pengaduan
            </span>
          </button>
          <button type="button" className={navTab('anggaran')} onClick={() => goTab('anggaran')}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 9 }}>
              <FileSpreadsheet size={17} /> Publikasi APBDes &amp; RAB
            </span>
          </button>
          <button type="button" className={navTab('laporan')} onClick={() => goTab('laporan')}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 9 }}>
              <BarChart3 size={17} /> Laporan Kinerja Bulanan
            </span>
          </button>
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
            onClick={() => {
              logout();
              navigate('/login');
            }}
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
              aria-label="Buka menu pengawas"
            >
              <Menu size={18} />
            </button>
            <div>
              <div style={{ fontWeight: 700, color: 'var(--navy)', fontSize: '0.95rem' }}>
                Dasbor Pengawas Independen (BPD Desa Parangjoro)
              </div>
              <div style={{ fontSize: '0.76rem', color: 'var(--muted)' }}>
                Audit respons pengaduan, tiket eskalasi &gt;7 hari kerja, dan transparansi APBDes
              </div>
            </div>
          </div>
          <span className="sim-pill">
            <Eye size={13} /> MODE READ-ONLY BPD
          </span>
        </header>

        <main className="dash-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
