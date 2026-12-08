import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  FileSpreadsheet,
  FolderKanban,
  LogIn,
  MessageSquarePlus,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { DemoBadge } from '../components/DemoNotice.jsx';
import { StatusBadge } from '../components/StatusBadge.jsx';
import { useApp } from '../context/AppContext.jsx';
import { VILLAGE_INFO } from '../data/seedData.js';
import { formatCompactRupiah } from '../utils/formatters.js';
import { getEscalationInfo } from '../utils/workingDays.js';

export function LandingPage() {
  const { db } = useApp();
  const [ticketQuery, setTicketQuery] = useState('');
  const navigate = useNavigate();

  const stats = useMemo(() => {
    const budget2026 = db.budgets.find((b) => b.tahun === 2026) || db.budgets[0];
    const totalBelanja = (budget2026?.belanja || []).reduce((s, x) => s + x.anggaran, 0);
    const totalRealisasi = (budget2026?.belanja || []).reduce((s, x) => s + x.realisasi, 0);
    const totalAduan = db.complaints.length;
    const aduanSelesai = db.complaints.filter((c) => c.status === 'Selesai').length;
    const aduanEskalasi = db.complaints.filter((c) => getEscalationInfo(c).isEscalatedNow).length;

    return {
      tahunAnggaran: budget2026?.tahun || 2026,
      totalBelanja,
      totalRealisasi,
      totalProyek: db.projects.length,
      totalAduan,
      aduanSelesai,
      aduanEskalasi,
    };
  }, [db]);

  const handleQuickTrack = (e) => {
    e.preventDefault();
    const cleaned = ticketQuery.trim().toUpperCase();
    if (!cleaned) {
      navigate('/lacak');
      return;
    }
    navigate(`/lacak?kode=${encodeURIComponent(cleaned)}`);
  };

  return (
    <div>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                background: 'rgba(255,255,255,0.14)',
                padding: '5px 12px',
                borderRadius: 999,
                fontSize: '0.8rem',
                fontWeight: 600,
              }}
            >
              <ShieldCheck size={15} /> Portal Resmi Konsep Transparansi • {VILLAGE_INFO.nama},{' '}
              {VILLAGE_INFO.kecamatan}
            </span>
            <h1>
              SIPARANG: Sistem Informasi Pengaduan Warga &amp; Transparansi Anggaran Desa Parangjoro
            </h1>
            <p>
              Warga dapat memantau rincian APBDes, RAB proyek per dukuh, mengunduh dokumen anggaran,
              serta melaporkan kerusakan infrastruktur atau layanan desa dengan nomor tiket yang
              terlacak terbuka.
            </p>
            <div className="hero-actions">
              <Link to="/pengaduan/baru" className="btn btn-green">
                <MessageSquarePlus size={18} /> Buat Aduan
              </Link>
              <Link to="/apbdes" className="btn btn-light">
                <FileSpreadsheet size={18} /> Info APBDes &amp; Proyek
              </Link>
              <Link to="/lacak" className="btn btn-outline" style={{ color: '#fff', borderColor: 'rgba(255,255,255,0.45)', background: 'transparent' }}>
                <Search size={18} /> Lacak Tiket
              </Link>
              <Link to="/login" className="btn btn-outline" style={{ color: '#fff', borderColor: 'rgba(255,255,255,0.45)', background: 'transparent' }}>
                <LogIn size={18} /> Login Admin / BPD
              </Link>
            </div>
          </div>

          <div className="hero-track-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <h2 style={{ margin: 0, fontSize: '1.08rem', color: 'var(--navy)' }}>
                Cek Status Pengaduan Warga
              </h2>
              <DemoBadge />
            </div>
            <p style={{ color: 'var(--muted)', fontSize: '0.86rem', margin: '0 0 12px' }}>
              Masukkan kode tiket (contoh: <code>ADU-2026-001</code> atau <code>ADU-2026-005</code>)
              untuk melihat perkembangan tindak lanjut tanpa perlu login.
            </p>
            <form onSubmit={handleQuickTrack} style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
              <input
                type="text"
                className="input"
                placeholder="Contoh: ADU-2026-001"
                value={ticketQuery}
                onChange={(e) => setTicketQuery(e.target.value)}
                aria-label="Masukkan nomor tiket"
              />
              <button type="submit" className="btn btn-primary">
                Lacak
              </button>
            </form>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, fontSize: '0.78rem' }}>
              <span style={{ color: 'var(--muted)' }}>Uji cepat:</span>
              {['ADU-2026-001', 'ADU-2026-004', 'ADU-2026-005'].map((kode) => (
                <Link
                  key={kode}
                  to={`/lacak?kode=${kode}`}
                  style={{
                    background: '#eff6ff',
                    padding: '2px 8px',
                    borderRadius: 6,
                    fontWeight: 700,
                    color: 'var(--navy)',
                  }}
                >
                  {kode}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="page-section">
        <div className="container">
          <div className="grid grid-3" style={{ marginBottom: 28 }}>
            <div className="kpi-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="kpi-label">Ringkasan Belanja APBDes {stats.tahunAnggaran}</span>
                <DemoBadge />
              </div>
              <span className="kpi-value">{formatCompactRupiah(stats.totalBelanja)}</span>
              <span className="kpi-sub">
                Realisasi simulasi: {formatCompactRupiah(stats.totalRealisasi)} •{' '}
                <Link to="/apbdes">Buka rincian &amp; PDF</Link>
              </span>
            </div>

            <div className="kpi-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="kpi-label">Proyek Infrastruktur &amp; Layanan</span>
                <DemoBadge />
              </div>
              <span className="kpi-value" style={{ color: 'var(--green)' }}>
                {stats.totalProyek} Proyek Terdata
              </span>
              <span className="kpi-sub">
                Tersebar di 5 dukuh lengkap dengan RAB &amp; jadwal pemeliharaan
              </span>
            </div>

            <div className="kpi-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="kpi-label">Ringkasan Pengaduan Warga</span>
                <DemoBadge />
              </div>
              <span className="kpi-value">{stats.totalAduan} Tiket Masuk</span>
              <span className="kpi-sub">
                {stats.aduanSelesai} selesai •{' '}
                <strong style={{ color: stats.aduanEskalasi > 0 ? '#b91c1c' : 'var(--green)' }}>
                  {stats.aduanEskalasi} status eskalasi (&gt;7 hari kerja)
                </strong>
              </span>
            </div>
          </div>

          <div className="card" style={{ marginBottom: 28 }}>
            <h2 className="card-title" style={{ marginBottom: 14 }}>
              Alur Kepastian Penanganan Aduan Warga
            </h2>
            <div className="grid grid-4">
              <div style={{ padding: 12, background: '#f8fafc', borderRadius: 8 }}>
                <div style={{ fontWeight: 700, color: 'var(--navy)', marginBottom: 4 }}>
                  1. Lapor Tanpa Login
                </div>
                <div style={{ fontSize: '0.86rem', color: 'var(--muted)' }}>
                  Isi lokasi RT/RW, dukuh, unggah foto bukti, dan pilih opsi tampilkan nama atau
                  anonim di publik.
                </div>
              </div>
              <div style={{ padding: 12, background: '#f8fafc', borderRadius: 8 }}>
                <div style={{ fontWeight: 700, color: 'var(--navy)', marginBottom: 4 }}>
                  2. Terima Nomor Tiket
                </div>
                <div style={{ fontSize: '0.86rem', color: 'var(--muted)' }}>
                  Sistem menerbitkan kode unik (mis. <code>ADU-2026-009</code>) untuk dilacak kapan
                  saja.
                </div>
              </div>
              <div style={{ padding: 12, background: '#f8fafc', borderRadius: 8 }}>
                <div style={{ fontWeight: 700, color: 'var(--navy)', marginBottom: 4 }}>
                  3. Batas 7 Hari Kerja
                </div>
                <div style={{ fontSize: '0.86rem', color: 'var(--muted)' }}>
                  Bila melewati 7 hari kerja tanpa respons, tiket otomatis bertanda{' '}
                  <strong>ESKALASI</strong> untuk diawasi BPD &amp; Kecamatan.
                </div>
              </div>
              <div style={{ padding: 12, background: '#f8fafc', borderRadius: 8 }}>
                <div style={{ fontWeight: 700, color: 'var(--navy)', marginBottom: 4 }}>
                  4. Tanggapan &amp; Bukti Foto
                </div>
                <div style={{ fontSize: '0.86rem', color: 'var(--muted)' }}>
                  Operator dan TPK menuliskan rencana tindak lanjut serta mengunggah foto hasil
                  perbaikan saat selesai.
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-2">
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <h2 className="card-title" style={{ margin: 0, display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <FolderKanban size={18} /> Proyek Terkini Per Dukuh
                </h2>
                <Link to="/apbdes" className="btn btn-outline btn-sm">
                  Semua Proyek <ArrowRight size={14} />
                </Link>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {db.projects.slice(0, 3).map((p) => (
                  <div
                    key={p.id}
                    style={{
                      padding: 12,
                      border: '1px solid var(--border)',
                      borderRadius: 8,
                      background: '#fafafa',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                      <strong style={{ color: 'var(--navy)', fontSize: '0.92rem' }}>{p.nama}</strong>
                      <DemoBadge />
                    </div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--muted)', margin: '4px 0 8px' }}>
                      Dukuh {p.dukuh} • Anggaran {formatCompactRupiah(p.anggaran)} • Fisik {p.progresFisik}%
                    </div>
                    <div className="progress-track">
                      <div className="progress-fill" style={{ width: `${p.progresFisik}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <h2 className="card-title" style={{ margin: 0, display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <ClipboardList size={18} /> Pengaduan Terbaru (Publik)
                </h2>
                <Link to="/lacak" className="btn btn-outline btn-sm">
                  Lacak Tiket <ArrowRight size={14} />
                </Link>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {db.complaints.slice(0, 3).map((c) => {
                  const esc = getEscalationInfo(c);
                  return (
                    <Link
                      key={c.id}
                      to={`/lacak?kode=${c.id}`}
                      style={{
                        display: 'block',
                        padding: 12,
                        border: '1px solid var(--border)',
                        borderRadius: 8,
                        background: '#ffffff',
                        color: 'inherit',
                        textDecoration: 'none',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
                        <strong style={{ color: 'var(--navy)' }}>
                          {c.id} • {c.kategori}
                        </strong>
                        <StatusBadge
                          status={c.status}
                          isEscalated={esc.isEscalatedNow}
                          wasEscalated={esc.wasEscalated}
                        />
                      </div>
                      <div style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
                        Dukuh {c.dukuh} ({c.rtRw}) • Pelapor:{' '}
                        {c.isAnonymous ? 'Warga Anonim' : c.reporterDisplayName}
                      </div>
                    </Link>
                  );
                })}
              </div>
              <div className="alert alert-success" style={{ marginTop: 12, padding: '10px 12px' }}>
                <CheckCircle2 size={17} style={{ flexShrink: 0, marginTop: 2 }} />
                <span style={{ fontSize: '0.82rem' }}>
                  Sesuai prinsip UU PDP, nomor telepon dan NIK pelapor tidak pernah ditampilkan di
                  halaman publik.
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
