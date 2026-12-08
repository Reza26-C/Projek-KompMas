import React, { useEffect, useState } from 'react';
import { Lock, Search } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { ComplaintTimeline } from '../components/ComplaintTimeline.jsx';
import { DemoBadge } from '../components/DemoNotice.jsx';
import { StatusBadge } from '../components/StatusBadge.jsx';
import { useApp } from '../context/AppContext.jsx';
import { sanitizeComplaintForPublic } from '../services/dataService.js';
import { formatDateTime } from '../utils/formatters.js';
import { getEscalationInfo } from '../utils/workingDays.js';

export function TrackTicketPage() {
  const { db } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const urlCode = (searchParams.get('kode') || '').trim().toUpperCase();
  const [inputCode, setInputCode] = useState(urlCode);

  useEffect(() => {
    setInputCode(urlCode);
  }, [urlCode]);

  const rawMatch = urlCode
    ? db.complaints.find((c) => c.id.toUpperCase() === urlCode)
    : null;
  const ticket = rawMatch ? sanitizeComplaintForPublic(rawMatch) : null;
  const esc = ticket ? getEscalationInfo(ticket) : null;
  const relatedProject = ticket?.projectId
    ? db.projects.find((p) => p.id === ticket.projectId)
    : null;

  const handleSearch = (e) => {
    e.preventDefault();
    const cleaned = inputCode.trim().toUpperCase();
    if (!cleaned) {
      setSearchParams({});
      return;
    }
    setSearchParams({ kode: cleaned });
  };

  return (
    <section className="page-section">
      <div className="container" style={{ maxWidth: 920 }}>
        <div className="page-header">
          <div>
            <h1 className="page-title">Lacak Status Pengaduan</h1>
            <p className="page-subtitle">
              Masukkan nomor tiket pengaduan untuk melihat linimasa penanganan dan bukti penyelesaian.
            </p>
          </div>
          <Link to="/pengaduan/baru" className="btn btn-green btn-sm">
            + Buat Aduan Baru
          </Link>
        </div>

        <div className="card" style={{ marginBottom: 20 }}>
          <form onSubmit={handleSearch} style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <input
              type="text"
              className="input"
              style={{ flex: '1 1 240px' }}
              placeholder="Masukkan nomor tiket (contoh: ADU-2026-001)"
              value={inputCode}
              onChange={(e) => setInputCode(e.target.value)}
              aria-label="Nomor tiket pengaduan"
            />
            <button type="submit" className="btn btn-primary">
              <Search size={17} /> Cari Tiket
            </button>
          </form>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12, alignItems: 'center' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>Contoh tiket demo:</span>
            {[
              { kode: 'ADU-2026-001', label: 'ADU-2026-001 (Eskalasi >7 HK)' },
              { kode: 'ADU-2026-002', label: 'ADU-2026-002 (Diterima)' },
              { kode: 'ADU-2026-004', label: 'ADU-2026-004 (Dikerjakan)' },
              { kode: 'ADU-2026-005', label: 'ADU-2026-005 (Selesai + Bukti)' },
            ].map((item) => (
              <button
                key={item.kode}
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setSearchParams({ kode: item.kode })}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {!urlCode && (
          <div className="empty-state">
            Masukkan kode tiket di atas atau klik salah satu contoh tiket demo untuk melihat linimasa
            lengkap.
          </div>
        )}

        {urlCode && !ticket && (
          <div className="alert alert-danger">
            <div>
              <strong>Tiket "{urlCode}" tidak ditemukan.</strong> Periksa kembali format nomor tiket
              (contoh: <code>ADU-2026-001</code>).
            </div>
          </div>
        )}

        {ticket && (
          <div className="card">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                flexWrap: 'wrap',
                gap: 10,
                marginBottom: 16,
                paddingBottom: 14,
                borderBottom: '1px solid var(--border)',
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                  <h2 style={{ margin: 0, color: 'var(--navy)' }}>{ticket.id}</h2>
                  <DemoBadge />
                </div>
                <div style={{ fontSize: '0.86rem', color: 'var(--muted)' }}>
                  Dilaporkan pada {formatDateTime(ticket.createdAt)} • Kategori:{' '}
                  <strong>{ticket.kategori}</strong>
                </div>
              </div>
              <StatusBadge
                status={ticket.status}
                isEscalated={esc.isEscalatedNow}
                wasEscalated={esc.wasEscalated}
              />
            </div>

            <div className="grid grid-2" style={{ marginBottom: 18 }}>
              <div>
                <div style={{ marginBottom: 10 }}>
                  <div className="kpi-label">Lokasi Aduan</div>
                  <div style={{ fontWeight: 700 }}>
                    Dukuh {ticket.dukuh}, {ticket.rtRw}
                  </div>
                </div>
                <div style={{ marginBottom: 10 }}>
                  <div className="kpi-label">Pelapor di Publik</div>
                  <div style={{ fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    {ticket.isAnonymous && <Lock size={14} />}
                    {ticket.reporterDisplayName}
                  </div>
                </div>
                {relatedProject && (
                  <div style={{ marginBottom: 10 }}>
                    <div className="kpi-label">Proyek Terkait</div>
                    <div style={{ fontWeight: 600 }}>
                      {relatedProject.id} — {relatedProject.nama}
                    </div>
                  </div>
                )}
                <div>
                  <div className="kpi-label">Uraian Masalah</div>
                  <p style={{ margin: '4px 0 0' }}>{ticket.deskripsi}</p>
                </div>
              </div>

              <div>
                <div className="kpi-label" style={{ marginBottom: 6 }}>
                  Foto Bukti Laporan Warga
                </div>
                <img
                  src={ticket.fotoBukti}
                  alt={`Bukti laporan ${ticket.id}`}
                  style={{
                    width: '100%',
                    maxHeight: 240,
                    objectFit: 'contain',
                    borderRadius: 8,
                    border: '1px solid var(--border)',
                    background: '#f8fafc',
                  }}
                />
              </div>
            </div>

            <ComplaintTimeline complaint={ticket} />

            <div
              style={{
                marginTop: 20,
                paddingTop: 16,
                borderTop: '1px solid var(--border)',
              }}
              className="grid grid-2"
            >
              <div>
                <h4 style={{ margin: '0 0 8px', color: 'var(--navy)' }}>
                  Tanggapan Resmi &amp; Rencana Tindak Lanjut
                </h4>
                {ticket.kewenangan && (
                  <div style={{ fontSize: '0.84rem', marginBottom: 6 }}>
                    <strong>Kewenangan:</strong> {ticket.kewenangan}
                  </div>
                )}
                <div
                  style={{
                    background: '#f8fafc',
                    padding: 12,
                    borderRadius: 8,
                    border: '1px solid var(--border)',
                    marginBottom: 8,
                  }}
                >
                  <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--muted)' }}>
                    Tanggapan Resmi Admin/Operator:
                  </div>
                  <div style={{ marginTop: 3 }}>
                    {ticket.tanggapanResmi || 'Belum ada tanggapan resmi dari perangkat desa.'}
                  </div>
                </div>
                {ticket.rencanaTindakLanjut && (
                  <div
                    style={{
                      background: '#f8fafc',
                      padding: 12,
                      borderRadius: 8,
                      border: '1px solid var(--border)',
                    }}
                  >
                    <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--muted)' }}>
                      Rencana Tindak Lanjut:
                    </div>
                    <div style={{ marginTop: 3 }}>{ticket.rencanaTindakLanjut}</div>
                  </div>
                )}
              </div>

              <div>
                <h4 style={{ margin: '0 0 8px', color: 'var(--navy)' }}>
                  Bukti Foto Penyelesaian
                </h4>
                {ticket.fotoPenyelesaian ? (
                  <img
                    src={ticket.fotoPenyelesaian}
                    alt={`Bukti penyelesaian ${ticket.id}`}
                    style={{
                      width: '100%',
                      maxHeight: 240,
                      objectFit: 'contain',
                      borderRadius: 8,
                      border: '1px solid #86efac',
                      background: '#ecfdf5',
                    }}
                  />
                ) : (
                  <div className="empty-state" style={{ padding: 24 }}>
                    Bukti foto penyelesaian akan tampil di sini setelah perbaikan selesai diunggah
                    oleh operator desa.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
