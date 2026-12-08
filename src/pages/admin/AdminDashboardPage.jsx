import React, { useMemo } from 'react';
import { AlertTriangle, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { DemoBadge } from '../../components/DemoNotice.jsx';
import { SimpleBarChart } from '../../components/SimpleBarChart.jsx';
import { StatusBadge } from '../../components/StatusBadge.jsx';
import { useApp } from '../../context/AppContext.jsx';
import { COMPLAINT_CATEGORIES, COMPLAINT_STATUSES, formatDate } from '../../utils/formatters.js';
import { getEscalationInfo } from '../../utils/workingDays.js';

export function AdminDashboardPage() {
  const { db } = useApp();

  const summary = useMemo(() => {
    const items = db.complaints;
    const total = items.length;
    const baru = items.filter((c) => c.status === 'Diterima').length;
    const diverifikasi = items.filter((c) => c.status === 'Diverifikasi').length;
    const dikerjakan = items.filter((c) => c.status === 'Dikerjakan/Diteruskan').length;
    const selesai = items.filter((c) => c.status === 'Selesai').length;
    const eskalasi = items.filter((c) => getEscalationInfo(c).isEscalatedNow).length;

    const responded = items.filter((c) => Boolean(c.firstResponseAt));
    const avgResponse = responded.length
      ? (
          responded.reduce((sum, c) => sum + getEscalationInfo(c).workingDaysToResponse, 0) /
          responded.length
        ).toFixed(1)
      : '0';

    return { total, baru, diverifikasi, dikerjakan, selesai, eskalasi, avgResponse };
  }, [db.complaints]);

  const statusChart = COMPLAINT_STATUSES.map((st) => ({
    label: st.replace('/Diteruskan', ''),
    jumlah: db.complaints.filter((c) => c.status === st).length,
  }));

  const categoryChart = COMPLAINT_CATEGORIES.map((kat) => ({
    label: kat,
    jumlah: db.complaints.filter((c) => c.kategori === kat).length,
  }));

  return (
    <div>
      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <h1 className="page-title" style={{ margin: 0 }}>
              Dashboard Operasional Admin
            </h1>
            <DemoBadge />
          </div>
          <p className="page-subtitle">
            Ringkasan seluruh pengaduan warga, status tindak lanjut, eskalasi &gt;7 hari kerja, dan
            waktu respons operator desa.
          </p>
        </div>
        <Link to="/admin/verifikasi" className="btn btn-primary btn-sm">
          Verifikasi Aduan Masuk <ArrowRight size={15} />
        </Link>
      </div>

      {summary.eskalasi > 0 && (
        <div className="alert alert-danger" style={{ marginBottom: 18 }}>
          <AlertTriangle size={20} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>Perhatian: {summary.eskalasi} Tiket Berstatus ESKALASI (&gt; 7 Hari Kerja)</strong>
            <div style={{ fontSize: '0.86rem', marginTop: 2 }}>
              Segera verifikasi dan berikan tanggapan resmi pada menu{' '}
              <Link to="/admin/verifikasi" style={{ fontWeight: 700, color: '#991b1b' }}>
                Verifikasi Pengaduan
              </Link>
              . Tiket eskalasi terlihat oleh BPD dan Kecamatan.
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-4" style={{ marginBottom: 18 }}>
        <div className="kpi-card">
          <span className="kpi-label">Total Pengaduan</span>
          <span className="kpi-value">{summary.total}</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Pengaduan Baru (Diterima)</span>
          <span className="kpi-value" style={{ color: '#1d4ed8' }}>
            {summary.baru}
          </span>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Diverifikasi</span>
          <span className="kpi-value" style={{ color: '#0e7490' }}>
            {summary.diverifikasi}
          </span>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Dalam Pengerjaan</span>
          <span className="kpi-value" style={{ color: '#b45309' }}>
            {summary.dikerjakan}
          </span>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Pengaduan Selesai</span>
          <span className="kpi-value" style={{ color: 'var(--green)' }}>
            {summary.selesai}
          </span>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Eskalasi Aktif (&gt;7 HK)</span>
          <span className="kpi-value" style={{ color: summary.eskalasi ? '#b91c1c' : 'var(--green)' }}>
            {summary.eskalasi}
          </span>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Rata-rata Waktu Respons</span>
          <span className="kpi-value">{summary.avgResponse} Hari Kerja</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Proyek &amp; Dokumen Terpublikasi</span>
          <span className="kpi-value">
            {db.projects.length} / {db.documents.length}
          </span>
        </div>
      </div>

      <div className="grid grid-2" style={{ marginBottom: 18 }}>
        <div className="card">
          <h2 className="card-title">Statistik Pengaduan per Status</h2>
          <SimpleBarChart
            data={statusChart}
            series={[{ key: 'jumlah', label: 'Jumlah Tiket', color: '#0F2C59' }]}
          />
        </div>
        <div className="card">
          <h2 className="card-title">Statistik Pengaduan per Kategori</h2>
          <SimpleBarChart
            data={categoryChart}
            series={[{ key: 'jumlah', label: 'Jumlah Tiket', color: '#15803D' }]}
          />
        </div>
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <h2 className="card-title" style={{ margin: 0 }}>
            Pengaduan Terbaru
          </h2>
          <Link to="/admin/pengaduan" className="btn btn-outline btn-sm">
            Kelola Semua Aduan
          </Link>
        </div>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Tiket</th>
                <th>Tanggal</th>
                <th>Lokasi</th>
                <th>Kategori</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {db.complaints.slice(0, 6).map((c) => {
                const esc = getEscalationInfo(c);
                return (
                  <tr key={c.id}>
                    <td style={{ fontWeight: 700, color: 'var(--navy)' }}>{c.id}</td>
                    <td>{formatDate(c.createdAt)}</td>
                    <td>
                      Dukuh {c.dukuh} ({c.rtRw})
                    </td>
                    <td>{c.kategori}</td>
                    <td>
                      <StatusBadge
                        status={c.status}
                        isEscalated={esc.isEscalatedNow}
                        wasEscalated={esc.wasEscalated}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
