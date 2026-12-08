import React, { useState } from 'react';
import { KeyRound, LogIn, ShieldAlert, ShieldCheck, UserCheck } from 'lucide-react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { DEMO_ACCOUNTS } from '../data/seedData.js';

export function LoginPage() {
  const { session, loginStep1, loginStep2Otp } = useApp();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [pending2FAUser, setPending2FAUser] = useState(null);
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');

  if (session?.role === 'admin') return <Navigate to="/admin" replace />;
  if (session?.role === 'bpd') return <Navigate to="/pengawas" replace />;

  const handleStep1 = (e) => {
    e.preventDefault();
    setError('');
    const res = loginStep1(username, password);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    if (res.requires2FA) {
      setPending2FAUser(res.pendingUser);
      return;
    }
    navigate(res.session.role === 'admin' ? '/admin' : '/pengawas');
  };

  const handleStep2 = (e) => {
    e.preventDefault();
    setError('');
    const res = loginStep2Otp(pending2FAUser.username, otp);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    navigate('/admin');
  };

  const fillDemoAccount = (acc) => {
    setPending2FAUser(null);
    setOtp('');
    setError('');
    setUsername(acc.username);
    setPassword(acc.password);
  };

  return (
    <section className="page-section">
      <div className="container" style={{ maxWidth: 920 }}>
        <div className="grid grid-2" style={{ alignItems: 'start' }}>
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <h1 className="page-title" style={{ fontSize: '1.3rem', margin: 0 }}>
                {pending2FAUser ? 'Verifikasi Dua Langkah (2FA)' : 'Masuk Pengelola & Pengawas'}
              </h1>
              <span className="sim-pill">SIMULASI PROTOTYPE</span>
            </div>

            {!pending2FAUser ? (
              <form onSubmit={handleStep1}>
                <p style={{ fontSize: '0.88rem', color: 'var(--muted)', marginTop: 0 }}>
                  Login khusus Admin/Operator Desa atau Pengawas BPD. Warga tidak perlu login untuk
                  melihat APBDes maupun melapor.
                </p>

                {error && (
                  <div className="alert alert-danger" style={{ marginBottom: 12 }}>
                    {error}
                  </div>
                )}

                <div className="form-group">
                  <label className="form-label" htmlFor="login-username">
                    Nama Pengguna
                  </label>
                  <input
                    id="login-username"
                    type="text"
                    className="input"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Contoh: admin.operator"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="login-password">
                    Kata Sandi
                  </label>
                  <input
                    id="login-password"
                    type="password"
                    className="input"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan kata sandi demo"
                  />
                </div>

                <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                  <LogIn size={17} /> Masuk
                </button>
              </form>
            ) : (
              <form onSubmit={handleStep2}>
                <div className="alert alert-info" style={{ marginBottom: 14 }}>
                  <ShieldCheck size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                  <div>
                    <strong>Simulasi Autentikasi Dua Langkah (2FA)</strong>
                    <div style={{ fontSize: '0.84rem', marginTop: 2 }}>
                      Akun: <strong>{pending2FAUser.name}</strong> ({pending2FAUser.jabatan}).
                      <br />
                      Masukkan kode OTP simulasi <code>123456</code> untuk menyelesaikan akses panel
                      Admin.
                    </div>
                  </div>
                </div>

                {error && (
                  <div className="alert alert-danger" style={{ marginBottom: 12 }}>
                    {error}
                  </div>
                )}

                <div className="form-group">
                  <label className="form-label" htmlFor="login-otp">
                    Kode OTP Simulasi (6 Digit)
                  </label>
                  <input
                    id="login-otp"
                    type="text"
                    className="input"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="123456"
                    maxLength={6}
                  />
                </div>

                <div style={{ display: 'flex', gap: 10 }}>
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => {
                      setPending2FAUser(null);
                      setOtp('');
                      setError('');
                    }}
                  >
                    Kembali
                  </button>
                  <button type="submit" className="btn btn-green" style={{ flex: 1 }}>
                    <KeyRound size={16} /> Verifikasi &amp; Buka Admin
                  </button>
                </div>
              </form>
            )}
          </div>

          <div className="card">
            <h2 className="card-title" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <UserCheck size={18} /> Akun Uji Coba Prototype (Klik untuk Isi)
            </h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--muted)', marginTop: 0 }}>
              Pilih salah satu peran berikut untuk menguji alur Admin dan Pengawas BPD:
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 14 }}>
              {DEMO_ACCOUNTS.map((acc) => (
                <div
                  key={acc.username}
                  style={{
                    border: '1px solid var(--border)',
                    borderRadius: 8,
                    padding: 12,
                    background: '#f8fafc',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 10,
                    flexWrap: 'wrap',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, color: 'var(--navy)', fontSize: '0.92rem' }}>
                      {acc.name} — {acc.role === 'admin' ? 'Admin Desa' : 'Pengawas BPD (Read-Only)'}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>{acc.jabatan}</div>
                    <div style={{ fontSize: '0.78rem', marginTop: 3 }}>
                      User: <code>{acc.username}</code> • Sandi: <code>{acc.password}</code>
                      {acc.requires2FA ? ` • OTP: ${acc.demoOtp}` : ' • Tanpa 2FA'}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => fillDemoAccount(acc)}
                  >
                    Gunakan Akun
                  </button>
                </div>
              ))}
            </div>

            <div className="alert alert-warning">
              <ShieldAlert size={18} style={{ flexShrink: 0, marginTop: 2 }} />
              <div style={{ fontSize: '0.8rem' }}>
                <strong>Catatan Kejujuran Prototype:</strong> Verifikasi kata sandi, 2FA OTP,
                pembatasan hak akses (RBAC), dan penyimpanan data pada versi ini masih berjalan di
                sisi frontend (<code>localStorage</code>). Pada tahap production wajib dipindahkan ke
                server dengan HTTPS, hashing kata sandi, 2FA asli, serta backup basis data berkala.
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
