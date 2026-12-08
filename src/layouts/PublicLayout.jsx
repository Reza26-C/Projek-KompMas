import React, { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { LogIn, Menu, Shield, X } from 'lucide-react';
import { SiparangLogo } from '../assets/SiparangLogo.jsx';
import { useApp } from '../context/AppContext.jsx';
import { VILLAGE_INFO } from '../data/seedData.js';

export function PublicLayout() {
  const { session } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);

  const navClass = ({ isActive }) => `nav-link${isActive ? ' active' : ''}`;
  const panelLink = session?.role === 'admin' ? '/admin' : session?.role === 'bpd' ? '/pengawas' : '/login';
  const panelLabel =
    session?.role === 'admin'
      ? 'Panel Admin'
      : session?.role === 'bpd'
      ? 'Panel Pengawas BPD'
      : 'Login Admin / BPD';

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <div className="demo-strip">
        <div className="container demo-strip-inner">
          <span className="demo-pill">DATA DEMO / PROTOTYPE</span>
          <span>
            Simulasi Portal SIPARANG {VILLAGE_INFO.nama} ({VILLAGE_INFO.situsResmiKonsep}). Seluruh
            angka APBDes, proyek, dan tiket aduan adalah data contoh uji coba.
          </span>
        </div>
      </div>

      <header className="site-header">
        <div className="container header-inner">
          <Link to="/" style={{ textDecoration: 'none' }} onClick={() => setMenuOpen(false)}>
            <SiparangLogo />
          </Link>

          <nav className="nav-links" aria-label="Navigasi Utama">
            <NavLink to="/" end className={navClass}>
              Beranda
            </NavLink>
            <NavLink to="/apbdes" className={navClass}>
              Info APBDes &amp; Proyek
            </NavLink>
            <NavLink to="/pengaduan/baru" className={navClass}>
              Buat Aduan
            </NavLink>
            <NavLink to="/lacak" className={navClass}>
              Lacak Tiket
            </NavLink>
          </nav>

          <div className="header-auth-desktop">
            <Link to={panelLink} className="btn btn-primary btn-sm">
              {session ? <Shield size={15} /> : <LogIn size={15} />}
              {panelLabel}
            </Link>
          </div>

          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Buka menu navigasi"
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
            Menu
          </button>
        </div>

        <div className={`mobile-drawer${menuOpen ? ' open' : ''}`}>
          <NavLink to="/" end className={navClass} onClick={() => setMenuOpen(false)}>
            Beranda
          </NavLink>
          <NavLink to="/apbdes" className={navClass} onClick={() => setMenuOpen(false)}>
            Info APBDes &amp; Proyek
          </NavLink>
          <NavLink to="/pengaduan/baru" className={navClass} onClick={() => setMenuOpen(false)}>
            Buat Aduan
          </NavLink>
          <NavLink to="/lacak" className={navClass} onClick={() => setMenuOpen(false)}>
            Lacak Tiket
          </NavLink>
          <Link
            to={panelLink}
            className="btn btn-primary"
            onClick={() => setMenuOpen(false)}
          >
            {panelLabel}
          </Link>
        </div>
      </header>

      <main style={{ flex: 1 }}>
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="container grid grid-2" style={{ alignItems: 'center' }}>
          <div>
            <div style={{ fontWeight: 800, color: '#ffffff', fontSize: '1rem', marginBottom: 4 }}>
              SIPARANG — {VILLAGE_INFO.nama}
            </div>
            <div>
              {VILLAGE_INFO.alamatKantor}, {VILLAGE_INFO.kecamatan}, {VILLAGE_INFO.kabupaten},{' '}
              {VILLAGE_INFO.provinsi}
            </div>
            <div style={{ marginTop: 4, color: '#94a3b8', fontSize: '0.8rem' }}>
              Prototype layanan PPID, Transparansi APBDes, dan Pengaduan Warga berbasis kode tiket.
              Penyimpanan lokal browser (bukan server production).
            </div>
          </div>
          <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
            <Link to="/apbdes" style={{ color: '#e2e8f0' }}>
              Transparansi APBDes
            </Link>
            <Link to="/pengaduan/baru" style={{ color: '#e2e8f0' }}>
              Kirim Pengaduan
            </Link>
            <Link to="/lacak" style={{ color: '#e2e8f0' }}>
              Lacak Tiket
            </Link>
            <Link to="/login" style={{ color: '#e2e8f0' }}>
              Login Pengelola
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
