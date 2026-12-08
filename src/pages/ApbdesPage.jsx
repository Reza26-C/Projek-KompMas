import React, { useMemo, useState } from 'react';
import { Download, Eye, FileText, FolderKanban } from 'lucide-react';
import { DemoBadge, DemoBanner } from '../components/DemoNotice.jsx';
import { ProjectDetailModal } from '../components/ProjectDetailModal.jsx';
import { SimpleBarChart } from '../components/SimpleBarChart.jsx';
import { useApp } from '../context/AppContext.jsx';
import {
  DOCUMENT_CATEGORIES,
  DUKUH_LIST,
  formatCompactRupiah,
  formatDate,
  formatRupiah,
} from '../utils/formatters.js';
import { downloadDocumentPdf } from '../utils/pdfGenerator.js';

export function ApbdesPage() {
  const { db } = useApp();
  const years = useMemo(() => db.budgets.map((b) => b.tahun).sort((a, b) => b - a), [db.budgets]);
  const [selectedYear, setSelectedYear] = useState(years[0] || 2026);
  const [selectedDukuh, setSelectedDukuh] = useState('Semua');
  const [selectedDocCategory, setSelectedDocCategory] = useState('Semua');
  const [activeProject, setActiveProject] = useState(null);

  const budget = useMemo(
    () => db.budgets.find((b) => b.tahun === Number(selectedYear)) || db.budgets[0],
    [db.budgets, selectedYear]
  );

  const totals = useMemo(() => {
    const sum = (arr = [], key) => arr.reduce((acc, item) => acc + (Number(item[key]) || 0), 0);
    return {
      pendapatanAnggaran: sum(budget?.pendapatan, 'anggaran'),
      pendapatanRealisasi: sum(budget?.pendapatan, 'realisasi'),
      belanjaAnggaran: sum(budget?.belanja, 'anggaran'),
      belanjaRealisasi: sum(budget?.belanja, 'realisasi'),
      pembiayaanAnggaran: sum(budget?.pembiayaan, 'anggaran'),
      pembiayaanRealisasi: sum(budget?.pembiayaan, 'realisasi'),
    };
  }, [budget]);

  const overviewChart = [
    {
      label: 'Pendapatan',
      anggaran: totals.pendapatanAnggaran,
      realisasi: totals.pendapatanRealisasi,
    },
    {
      label: 'Belanja',
      anggaran: totals.belanjaAnggaran,
      realisasi: totals.belanjaRealisasi,
    },
    {
      label: 'Pembiayaan',
      anggaran: totals.pembiayaanAnggaran,
      realisasi: totals.pembiayaanRealisasi,
    },
  ];

  const belanjaChart = (budget?.belanja || []).map((b) => {
    const clean = b.uraian.split('(')[0].trim();
    const label = clean.length > 20 ? `${clean.slice(0, 18)}…` : clean;
    return {
      label,
      anggaran: b.anggaran,
      realisasi: b.realisasi,
    };
  });

  const filteredProjects = useMemo(() => {
    return db.projects.filter((p) => {
      const matchDukuh = selectedDukuh === 'Semua' || p.dukuh === selectedDukuh;
      return matchDukuh;
    });
  }, [db.projects, selectedDukuh]);

  const filteredDocs = useMemo(() => {
    return db.documents.filter((d) => {
      const matchCat = selectedDocCategory === 'Semua' || d.kategori === selectedDocCategory;
      return matchCat;
    });
  }, [db.documents, selectedDocCategory]);

  return (
    <section className="page-section">
      <div className="container">
        <div className="page-header">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <h1 className="page-title" style={{ margin: 0 }}>
                Dasbor Transparansi APBDes &amp; Proyek Desa
              </h1>
              <DemoBadge label="DATA DUMMY" />
            </div>
            <p className="page-subtitle">
              Akses terbuka ringkasan pendapatan, belanja, pembiayaan, RAB per proyek, realisasi,
              jadwal pemeliharaan, dan arsip dokumen PDF Desa Parangjoro.
            </p>
          </div>

          <div>
            <label className="form-label" htmlFor="apbdes-year-select">
              Tahun Anggaran
            </label>
            <select
              id="apbdes-year-select"
              className="select"
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
            >
              {years.map((y) => (
                <option key={y} value={y}>
                  TA {y} (DATA DUMMY)
                </option>
              ))}
            </select>
          </div>
        </div>

        <DemoBanner />

        <div className="grid grid-3" style={{ marginBottom: 20 }}>
          <div className="kpi-card">
            <span className="kpi-label">Pendapatan Desa TA {budget?.tahun} (DATA DUMMY)</span>
            <span className="kpi-value">{formatRupiah(totals.pendapatanAnggaran)}</span>
            <span className="kpi-sub">
              Realisasi: {formatRupiah(totals.pendapatanRealisasi)}
            </span>
          </div>
          <div className="kpi-card">
            <span className="kpi-label">Belanja Desa TA {budget?.tahun} (DATA DUMMY)</span>
            <span className="kpi-value" style={{ color: 'var(--green)' }}>
              {formatRupiah(totals.belanjaAnggaran)}
            </span>
            <span className="kpi-sub">Realisasi: {formatRupiah(totals.belanjaRealisasi)}</span>
          </div>
          <div className="kpi-card">
            <span className="kpi-label">Pembiayaan Desa TA {budget?.tahun} (DATA DUMMY)</span>
            <span className="kpi-value">{formatRupiah(totals.pembiayaanAnggaran)}</span>
            <span className="kpi-sub">Realisasi: {formatRupiah(totals.pembiayaanRealisasi)}</span>
          </div>
        </div>

        <div className="grid grid-2" style={{ marginBottom: 24 }}>
          <div className="card">
            <h2 className="card-title">Ringkasan APBDes {budget?.tahun} (DATA DUMMY)</h2>
            <SimpleBarChart
              data={overviewChart}
              series={[
                { key: 'anggaran', label: 'Anggaran', color: '#0F2C59' },
                { key: 'realisasi', label: 'Realisasi', color: '#15803D' },
              ]}
              formatValue={formatCompactRupiah}
            />
          </div>
          <div className="card">
            <h2 className="card-title">Belanja per Bidang TA {budget?.tahun} (DATA DUMMY)</h2>
            <SimpleBarChart
              data={belanjaChart}
              series={[
                { key: 'anggaran', label: 'Pagu', color: '#1D4ED8' },
                { key: 'realisasi', label: 'Realisasi', color: '#15803D' },
              ]}
              formatValue={formatCompactRupiah}
            />
          </div>
        </div>

        <div className="card" style={{ marginBottom: 28 }}>
          <h2 className="card-title">Rincian Tabel Anggaran TA {budget?.tahun} (DATA DUMMY)</h2>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Kelompok</th>
                  <th>Uraian Anggaran</th>
                  <th>Anggaran</th>
                  <th>Realisasi</th>
                  <th>Serapan</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { grp: 'Pendapatan', items: budget?.pendapatan || [] },
                  { grp: 'Belanja', items: budget?.belanja || [] },
                  { grp: 'Pembiayaan', items: budget?.pembiayaan || [] },
                ].flatMap((group) =>
                  group.items.map((row) => {
                    const pct = row.anggaran ? Math.round((row.realisasi / row.anggaran) * 100) : 0;
                    return (
                      <tr key={row.id}>
                        <td>
                          <strong>{group.grp}</strong>
                        </td>
                        <td>{row.uraian}</td>
                        <td>{formatRupiah(row.anggaran)}</td>
                        <td>{formatRupiah(row.realisasi)}</td>
                        <td>{pct}%</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card" style={{ marginBottom: 28 }}>
          <div className="page-header" style={{ marginBottom: 14 }}>
            <div>
              <h2 className="card-title" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <FolderKanban size={18} /> Daftar Proyek Pembangunan Berdasarkan Dukuh
              </h2>
              <p className="page-subtitle">
                Klik detail proyek untuk melihat rincian RAB, laporan realisasi, dan jadwal masa
                pemeliharaan.
              </p>
            </div>
            <div>
              <label className="form-label" htmlFor="filter-dukuh-proyek">
                Filter Dukuh
              </label>
              <select
                id="filter-dukuh-proyek"
                className="select"
                value={selectedDukuh}
                onChange={(e) => setSelectedDukuh(e.target.value)}
              >
                <option value="Semua">Semua Dukuh (5 Wilayah)</option>
                {DUKUH_LIST.map((d) => (
                  <option key={d} value={d}>
                    Dukuh {d}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {filteredProjects.length === 0 ? (
            <div className="empty-state">Tidak ada proyek pada dukuh yang dipilih.</div>
          ) : (
            <div className="grid grid-2">
              {filteredProjects.map((project) => (
                <div
                  key={project.id}
                  style={{
                    border: '1px solid var(--border)',
                    borderRadius: 10,
                    padding: 16,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                    <span className="badge badge-diverifikasi">Dukuh {project.dukuh}</span>
                    <DemoBadge label="DATA DUMMY" />
                  </div>
                  <h3 style={{ margin: 0, fontSize: '1.02rem', color: 'var(--navy)' }}>
                    {project.nama}
                  </h3>
                  <div style={{ fontSize: '0.84rem', color: 'var(--muted)' }}>
                    {project.lokasi} • Status: <strong>{project.status}</strong>
                  </div>
                  <div style={{ fontSize: '0.88rem' }}>
                    Anggaran: <strong>{formatRupiah(project.anggaran)}</strong> • Realisasi:{' '}
                    <strong>{formatRupiah(project.realisasiKeuangan)}</strong>
                  </div>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: 4 }}>
                      <span>Progres Fisik</span>
                      <strong>{project.progresFisik}%</strong>
                    </div>
                    <div className="progress-track">
                      <div className="progress-fill" style={{ width: `${project.progresFisik}%` }} />
                    </div>
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>
                    Masa Pemeliharaan: {formatDate(project.pemeliharaan?.mulai)} s.d.{' '}
                    {formatDate(project.pemeliharaan?.selesai)}
                  </div>
                  <div style={{ marginTop: 'auto', paddingTop: 4 }}>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => setActiveProject(project)}
                    >
                      <Eye size={15} /> Lihat Detail RAB &amp; Realisasi
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <div className="page-header" style={{ marginBottom: 14 }}>
            <div>
              <h2 className="card-title" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <FileText size={18} /> Arsip Dokumen Publik APBDes (Unduh PDF)
              </h2>
              <p className="page-subtitle">
                Menggantikan status arsip yang sebelumnya hanya tersedia fisik di kantor desa.
              </p>
            </div>
            <div>
              <label className="form-label" htmlFor="filter-doc-cat">
                Kategori Dokumen
              </label>
              <select
                id="filter-doc-cat"
                className="select"
                value={selectedDocCategory}
                onChange={(e) => setSelectedDocCategory(e.target.value)}
              >
                <option value="Semua">Semua Kategori</option>
                {DOCUMENT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {filteredDocs.length === 0 ? (
            <div className="empty-state">Belum ada dokumen pada kategori ini.</div>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Judul Dokumen</th>
                    <th>Kategori</th>
                    <th>Tahun</th>
                    <th>Publikasi</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredDocs.map((doc) => (
                    <tr key={doc.id}>
                      <td>
                        <div style={{ fontWeight: 700, color: 'var(--navy)' }}>{doc.judul}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>{doc.ringkasan}</div>
                      </td>
                      <td>{doc.kategori}</td>
                      <td>{doc.tahun}</td>
                      <td>{formatDate(doc.tanggalPublikasi)}</td>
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
          )}
        </div>

        <ProjectDetailModal
          project={activeProject}
          open={Boolean(activeProject)}
          onClose={() => setActiveProject(null)}
        />
      </div>
    </section>
  );
}
