import React, { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { computeMonthlyMetrics } from '../services/dataService.js';
import { MONTH_NAMES_ID, formatDate } from '../utils/formatters.js';
import { DemoBadge } from './DemoNotice.jsx';
import { SimpleBarChart } from './SimpleBarChart.jsx';
import { StatusBadge } from './StatusBadge.jsx';
import { getEscalationInfo } from '../utils/workingDays.js';

export function MonthlyReportView({ complaints }) {
  const now = new Date();
  const years = useMemo(() => {
    const set = new Set([now.getFullYear()]);
    (complaints || []).forEach((c) => set.add(new Date(c.createdAt).getFullYear()));
    return Array.from(set).sort((a, b) => b - a);
  }, [complaints, now]);

  const [selectedYear, setSelectedYear] = useState(years[0] || now.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(String(now.getMonth()));

  const metrics = useMemo(
    () => computeMonthlyMetrics(complaints, selectedYear, selectedMonth),
    [complaints, selectedYear, selectedMonth]
  );

  const periodLabel =
    selectedMonth === 'all'
      ? `Seluruh Bulan Tahun ${selectedYear}`
      : `${MONTH_NAMES_ID[Number(selectedMonth)]} ${selectedYear}`;

  const chartData = useMemo(() => {
    return metrics.monthlySeries
      .filter((m) => m.masuk > 0 || m.monthIndex === Number(selectedMonth))
      .map((m) => ({
        label: MONTH_NAMES_ID[m.monthIndex].slice(0, 3),
        masuk: m.masuk,
        selesai: m.selesai,
      }));
  }, [metrics.monthlySeries, selectedMonth]);

  const exportCsv = () => {
    const header = [
      'Nomor Tiket',
      'Tanggal Masuk',
      'Dukuh',
      'RT/RW',
      'Kategori',
      'Status',
      'Hari Kerja Respons',
      'Status Eskalasi',
    ];
    const rows = metrics.items.map((c) => {
      const esc = getEscalationInfo(c);
      return [
        c.id,
        formatDate(c.createdAt),
        c.dukuh,
        c.rtRw,
        c.kategori,
        c.status,
        esc.workingDaysToResponse,
        esc.isEscalatedNow || esc.wasEscalated ? 'ESKALASI (>7 HK)' : 'Normal',
      ]
        .map((val) => `"${String(val).replace(/"/g, '""')}"`)
        .join(',');
    });
    const csv = [header.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `laporan-kinerja-siparang-${selectedYear}-${selectedMonth}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <h2 className="page-title" style={{ margin: 0 }}>
              Laporan Kinerja Layanan Bulanan
            </h2>
            <DemoBadge />
          </div>
          <p className="page-subtitle">
            Rekap indikator penyelesaian pengaduan PPID &amp; Desa Anti Korupsi — Periode{' '}
            <strong>{periodLabel}</strong>
          </p>
        </div>
        <button type="button" className="btn btn-outline" onClick={exportCsv}>
          <Download size={16} /> Unduh Rekap CSV
        </button>
      </div>

      <div className="card" style={{ marginBottom: 18 }}>
        <div className="filter-bar" style={{ marginBottom: 0 }}>
          <div>
            <label className="form-label" htmlFor="filter-report-month">
              Bulan
            </label>
            <select
              id="filter-report-month"
              className="select"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
            >
              <option value="all">Semua Bulan (Rekap Tahunan)</option>
              {MONTH_NAMES_ID.map((name, idx) => (
                <option key={name} value={String(idx)}>
                  {name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="form-label" htmlFor="filter-report-year">
              Tahun
            </label>
            <select
              id="filter-report-year"
              className="select"
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
            >
              {years.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-3" style={{ marginBottom: 18 }}>
        <div className="kpi-card">
          <span className="kpi-label">Aduan Masuk ({periodLabel})</span>
          <span className="kpi-value">{metrics.totalMasuk}</span>
          <span className="kpi-sub">Total tiket warga terdaftar</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Aduan Selesai</span>
          <span className="kpi-value" style={{ color: 'var(--green)' }}>
            {metrics.selesai}
          </span>
          <span className="kpi-sub">Sudah ditangani &amp; ditutup</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Belum Selesai</span>
          <span className="kpi-value" style={{ color: '#b45309' }}>
            {metrics.belumSelesai}
          </span>
          <span className="kpi-sub">Diterima / Verifikasi / Dikerjakan</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Rata-rata Waktu Respons</span>
          <span className="kpi-value">{metrics.avgResponseWorkingDays} Hari Kerja</span>
          <span className="kpi-sub">Target maksimal 7 hari kerja</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Tingkat Penyelesaian</span>
          <span className="kpi-value">{metrics.completionRate}%</span>
          <span className="kpi-sub">Rasio tiket selesai vs masuk</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Tiket Mengalami Eskalasi</span>
          <span
            className="kpi-value"
            style={{ color: metrics.eskalasiCount > 0 ? '#b91c1c' : 'var(--green)' }}
          >
            {metrics.eskalasiCount}
          </span>
          <span className="kpi-sub">Melewati batas 7 hari kerja tanpa respons</span>
        </div>
      </div>

      <div className="grid grid-2" style={{ marginBottom: 18 }}>
        <div className="card">
          <h3 className="card-title">Tren Bulanan Tahun {selectedYear}</h3>
          <SimpleBarChart
            data={chartData}
            series={[
              { key: 'masuk', label: 'Aduan Masuk', color: '#0F2C59' },
              { key: 'selesai', label: 'Aduan Selesai', color: '#15803D' },
            ]}
            emptyText="Belum ada aduan pada tahun yang dipilih."
          />
        </div>
        <div className="card">
          <h3 className="card-title">Rekap Per Kategori ({periodLabel})</h3>
          <SimpleBarChart
            data={metrics.byCategory}
            series={[
              { key: 'total', label: 'Masuk', color: '#1D4ED8' },
              { key: 'selesai', label: 'Selesai', color: '#15803D' },
            ]}
            emptyText="Belum ada pengaduan pada periode ini."
          />
        </div>
      </div>

      <div className="card">
        <h3 className="card-title">Daftar Tiket Periode {periodLabel}</h3>
        {metrics.items.length === 0 ? (
          <div className="empty-state">Tidak ada pengaduan tercatat pada periode {periodLabel}.</div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Tiket</th>
                  <th>Tanggal</th>
                  <th>Lokasi</th>
                  <th>Kategori</th>
                  <th>Respons (Hari Kerja)</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {metrics.items.map((c) => {
                  const esc = getEscalationInfo(c);
                  return (
                    <tr key={c.id}>
                      <td style={{ fontWeight: 700, color: 'var(--navy)' }}>{c.id}</td>
                      <td>{formatDate(c.createdAt)}</td>
                      <td>
                        Dukuh {c.dukuh} ({c.rtRw})
                      </td>
                      <td>{c.kategori}</td>
                      <td>{esc.workingDaysToResponse} hari kerja</td>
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
        )}
      </div>
    </div>
  );
}
