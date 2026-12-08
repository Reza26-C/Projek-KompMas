import React, { useMemo, useState } from 'react';
import { AlertTriangle, Download, Eye, Lock } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { ComplaintTimeline } from '../../components/ComplaintTimeline.jsx';
import { DemoBadge, DemoBanner } from '../../components/DemoNotice.jsx';
import { Modal } from '../../components/Modal.jsx';
import { MonthlyReportView } from '../../components/MonthlyReportView.jsx';
import { ProjectDetailModal } from '../../components/ProjectDetailModal.jsx';
import { SimpleBarChart } from '../../components/SimpleBarChart.jsx';
import { StatusBadge } from '../../components/StatusBadge.jsx';
import { useApp } from '../../context/AppContext.jsx';
import { sanitizeComplaintForPublic } from '../../services/dataService.js';
import { formatCompactRupiah, formatDate, formatRupiah } from '../../utils/formatters.js';
import { downloadDocumentPdf } from '../../utils/pdfGenerator.js';
import { getEscalationInfo } from '../../utils/workingDays.js';

export function OversightDashboardPage() {
  const { db } = useApp();
  const [searchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'ringkasan';

  const [selectedComplaintId, setSelectedComplaintId] = useState(null);
  const [activeProject, setActiveProject] = useState(null);

  const sanitizedComplaints = useMemo(
    () => db.complaints.map((c) => sanitizeComplaintForPublic(c)),
    [db.complaints]
  );

  const escalatedList = useMemo(
    () => sanitizedComplaints.filter((c) => getEscalationInfo(c).isEscalatedNow),
    [sanitizedComplaints]
  );

  const avgResponse = useMemo(() => {
    const responded = sanitizedComplaints.filter((c) => Boolean(c.firstResponseAt));
    if (!responded.length) return '0';
    const sum = responded.reduce((s, c) => s + getEscalationInfo(c).workingDaysToResponse, 0);
    return (sum / responded.length).toFixed(1);
  }, [sanitizedComplaints]);

  const budget2026 = db.budgets.find((b) => b.tahun === 2026) || db.budgets[0];
  const budgetChart = [
    {
      label: 'Pendapatan',
      anggaran: (budget2026?.pendapatan || []).reduce((s, r) => s + r.anggaran, 0),
      realisasi: (budget2026?.pendapatan || []).reduce((s, r) => s + r.realisasi, 0),
    },
    {
      label: 'Belanja',
      anggaran: (budget2026?.belanja || []).reduce((s, r) => s + r.anggaran, 0),
      realisasi: (budget2026?.belanja || []).reduce((s, r) => s + r.realisasi, 0),
    },
    {
      label: 'Pembiayaan',
      anggaran: (budget2026?.pembiayaan || []).reduce((s, r) => s + r.anggaran, 0),
      realisasi: (budget2026?.pembiayaan || []).reduce((s, r) => s + r.realisasi, 0),
    },
  ];

  const activeTicket = useMemo(
    () => sanitizedComplaints.find((c) => c.id === selectedComplaintId) || null,
    [sanitizedComplaints, selectedComplaintId]
  );

  if (activeTab === 'laporan') {
    return (
      <div>
        <div className="alert alert-info" style={{ marginBottom: 16 }}>
          <Eye size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>Mode Pengawas Independen (Read-Only):</strong> BPD dapat mengevaluasi dan
            mengunduh rekap kinerja bulanan tanpa hak ubah/hapus data.
          </div>
        </div>
        <MonthlyReportView complaints={sanitizedComplaints} />
      </div>
    );
  }

  if (activeTab === 'anggaran') {
    return (
      <div>
        <div className="page-header">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <h1 className="page-title" style={{ margin: 0 }}>
                Audit Publikasi APBDes, RAB &amp; Realisasi
              </h1>
              <DemoBadge label="DATA DUMMY" />
            </div>
            <p className="page-subtitle">
              Pemeriksaan keterbukaan dokumen anggaran dan progres proyek oleh Pengawas BPD
              (read-only).
            </p>
          </div>
        </div>

        <DemoBanner />

        <div className="card" style={{ marginBottom: 18 }}>
          <h2 className="card-title">Ringkasan APBDes TA {budget2026?.tahun} (Read-Only)</h2>
          <SimpleBarChart
            data={budgetChart}
            series={[
              { key: 'anggaran', label: 'Anggaran', color: '#0F2C59' },
              { key: 'realisasi', label: 'Realisasi', color: '#15803D' },
            ]}
            formatValue={formatCompactRupiah}
          />
        </div>

        <div className="card" style={{ marginBottom: 18 }}>
          <h2 className="card-title">Daftar Proyek &amp; Realisasi Fisik (Read-Only)</h2>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Proyek</th>
                  <th>Dukuh</th>
                  <th>Anggaran / Realisasi</th>
                  <th>Fisik</th>
                  <th>Detail</th>
                </tr>
              </thead>
              <tbody>
                {db.projects.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <strong>{p.nama}</strong>
                      <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>{p.id}</div>
                    </td>
                    <td>{p.dukuh}</td>
                    <td>
                      {formatRupiah(p.anggaran)} /{' '}
                      <strong style={{ color: 'var(--green)' }}>
                        {formatRupiah(p.realisasiKeuangan)}
                      </strong>
                    </td>
                    <td>{p.progresFisik}%</td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => setActiveProject(p)}
                      >
                        <Eye size={14} /> Lihat RAB
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <h2 className="card-title">Dokumen Publik Terverifikasi (Read-Only)</h2>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Judul Dokumen</th>
                  <th>Kategori</th>
                  <th>Tahun</th>
                  <th>Unduh</th>
                </tr>
              </thead>
              <tbody>
                {db.documents.map((doc) => (
                  <tr key={doc.id}>
                    <td>{doc.judul}</td>
                    <td>{doc.kategori}</td>
                    <td>{doc.tahun}</td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-green btn-sm"
                        onClick={() => downloadDocumentPdf(doc)}
                      >
                        <Download size={14} /> Unduh PDF
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <ProjectDetailModal
          project={activeProject}
          open={Boolean(activeProject)}
          onClose={() => setActiveProject(null)}
          allowReportLink={false}
        />
      </div>
    );
  }

  const listToShow = activeTab === 'pengaduan' ? sanitizedComplaints : escalatedList;

  return (
    <div>
      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <h1 className="page-title" style={{ margin: 0 }}>
              {activeTab === 'pengaduan'
                ? 'Daftar Seluruh Pengaduan Warga (Read-Only)'
                : 'Dasbor Pengawasan BPD & Pemantauan Eskalasi'}
            </h1>
            <DemoBadge />
          </div>
          <p className="page-subtitle">
            Pantau seluruh tiket pengaduan, ketepatan waktu respons admin, dan eskalasi melewati 7
            hari kerja. Akun BPD tidak memiliki izin edit maupun hapus.
          </p>
        </div>
      </div>

      <div className="grid grid-4" style={{ marginBottom: 18 }}>
        <div className="kpi-card">
          <span className="kpi-label">Total Laporan Masuk</span>
          <span className="kpi-value">{sanitizedComplaints.length}</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Tiket Melewati 7 Hari Kerja</span>
          <span className="kpi-value" style={{ color: escalatedList.length ? '#b91c1c' : 'var(--green)' }}>
            {escalatedList.length}
          </span>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Rata-rata Waktu Respons Admin</span>
          <span className="kpi-value">{avgResponse} Hari Kerja</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Hak Akses Pengawas</span>
          <span className="kpi-value" style={{ fontSize: '1.1rem', color: 'var(--green)' }}>
            READ-ONLY
          </span>
        </div>
      </div>

      <div className="card">
        <h2 className="card-title" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
          {activeTab === 'pengaduan' ? (
            'Semua Pengaduan & Status Tindak Lanjut'
          ) : (
            <>
              <AlertTriangle size={18} color="#b91c1c" /> Daftar Tiket Eskalasi (&gt;7 Hari Kerja Tanpa
              Respons)
            </>
          )}
        </h2>

        {listToShow.length === 0 ? (
          <div className="empty-state">
            Tidak ada tiket berstatus eskalasi aktif saat ini.
          </div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Tiket</th>
                  <th>Tanggal</th>
                  <th>Lokasi</th>
                  <th>Waktu Respons</th>
                  <th>Status</th>
                  <th>Lihat</th>
                </tr>
              </thead>
              <tbody>
                {listToShow.map((c) => {
                  const esc = getEscalationInfo(c);
                  return (
                    <tr key={c.id}>
                      <td>
                        <strong style={{ color: 'var(--navy)' }}>{c.id}</strong>
                        <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>{c.kategori}</div>
                      </td>
                      <td>{formatDate(c.createdAt)}</td>
                      <td>
                        Dukuh {c.dukuh} ({c.rtRw})
                      </td>
                      <td>
                        {c.firstResponseAt
                          ? `${esc.workingDaysToResponse} hari kerja`
                          : `Belum direspons (${esc.workingDaysToResponse} HK berjalan)`}
                      </td>
                      <td>
                        <StatusBadge
                          status={c.status}
                          isEscalated={esc.isEscalatedNow}
                          wasEscalated={esc.wasEscalated}
                        />
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => setSelectedComplaintId(c.id)}
                        >
                          <Eye size={14} /> Detail
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        open={Boolean(activeTicket)}
        onClose={() => setSelectedComplaintId(null)}
        title={activeTicket ? `Audit Pengaduan ${activeTicket.id} (Read-Only)` : ''}
        footer={
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setSelectedComplaintId(null)}
          >
            Tutup
          </button>
        }
      >
        {activeTicket && (
          <div>
            <div className="alert alert-info" style={{ marginBottom: 14 }}>
              <Lock size={17} style={{ flexShrink: 0, marginTop: 2 }} />
              <div style={{ fontSize: '0.84rem' }}>
                Data pribadi pelapor (No. HP/NIK) disembunyikan sesuai UU PDP dan hak akses
                read-only BPD.
              </div>
            </div>
            <p>
              <strong>Lokasi:</strong> Dukuh {activeTicket.dukuh}, {activeTicket.rtRw} •{' '}
              <strong>Pelapor:</strong> {activeTicket.reporterDisplayName}
            </p>
            <p>
              <strong>Deskripsi:</strong> {activeTicket.deskripsi}
            </p>
            <p>
              <strong>Tanggapan Resmi Admin:</strong>{' '}
              {activeTicket.tanggapanResmi || 'Belum ada tanggapan resmi.'}
            </p>
            <ComplaintTimeline complaint={activeTicket} />
          </div>
        )}
      </Modal>
    </div>
  );
}
