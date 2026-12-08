import React from 'react';
import { Calendar, Download, MessageSquareWarning } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatDate, formatRupiah } from '../utils/formatters.js';
import { downloadProjectRabPdf } from '../utils/pdfGenerator.js';
import { DemoBadge } from './DemoNotice.jsx';
import { Modal } from './Modal.jsx';

export function ProjectDetailModal({ project, open, onClose, allowReportLink = true }) {
  if (!project) return null;
  const serapanPct = project.anggaran
    ? Math.min(100, Math.round((project.realisasiKeuangan / project.anggaran) * 100))
    : 0;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`${project.nama}`}
      footer={
        <>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => downloadProjectRabPdf(project)}
          >
            <Download size={16} /> Unduh Ringkasan RAB (PDF)
          </button>
          {allowReportLink && (
            <Link
              to={`/pengaduan/baru?proyek=${encodeURIComponent(project.id)}`}
              className="btn btn-green"
              onClick={onClose}
            >
              <MessageSquareWarning size={16} /> Adukan Masalah Proyek Ini
            </Link>
          )}
          <button type="button" className="btn btn-primary" onClick={onClose}>
            Tutup
          </button>
        </>
      }
    >
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
        <DemoBadge />
        <span className="badge badge-diverifikasi">{project.id}</span>
        <span className="badge badge-diterima">Dukuh {project.dukuh}</span>
        <span className="badge badge-selesai">{project.status}</span>
      </div>

      <div className="grid grid-2" style={{ marginBottom: 16 }}>
        <div style={{ background: '#f8fafc', padding: 12, borderRadius: 8, border: '1px solid var(--border)' }}>
          <div className="kpi-label">Lokasi &amp; Pelaksana</div>
          <div style={{ fontWeight: 700, marginTop: 4 }}>{project.lokasi}</div>
          <div style={{ fontSize: '0.84rem', color: 'var(--muted)' }}>
            Pelaksana: {project.pelaksana || 'TPK Desa Parangjoro'} • TA {project.tahun}
          </div>
        </div>
        <div style={{ background: '#f8fafc', padding: 12, borderRadius: 8, border: '1px solid var(--border)' }}>
          <div className="kpi-label">Anggaran &amp; Realisasi Keuangan</div>
          <div style={{ fontWeight: 800, color: 'var(--navy)', marginTop: 4 }}>
            {formatRupiah(project.realisasiKeuangan)} / {formatRupiah(project.anggaran)}
          </div>
          <div style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
            Serapan dana {serapanPct}% • Progres fisik {project.progresFisik}%
          </div>
        </div>
      </div>

      <h4 style={{ margin: '0 0 8px', color: 'var(--navy)' }}>Ringkasan RAB Proyek (DATA DEMO)</h4>
      <div className="table-wrap" style={{ marginBottom: 16 }}>
        <table className="table">
          <thead>
            <tr>
              <th>Uraian Pekerjaan / Material</th>
              <th>Volume</th>
              <th>Jumlah Biaya</th>
            </tr>
          </thead>
          <tbody>
            {(project.rabItems || []).map((item, idx) => (
              <tr key={`${item.uraian}-${idx}`}>
                <td>{item.uraian}</td>
                <td>{item.volume}</td>
                <td style={{ fontWeight: 600 }}>{formatRupiah(item.jumlah)}</td>
              </tr>
            ))}
            {(!project.rabItems || project.rabItems.length === 0) && (
              <tr>
                <td colSpan={3} style={{ color: 'var(--muted)' }}>
                  Belum ada rincian item RAB.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div style={{ marginBottom: 14 }}>
        <h4 style={{ margin: '0 0 6px', color: 'var(--navy)' }}>Laporan Realisasi</h4>
        <p style={{ margin: 0, fontSize: '0.9rem' }}>{project.laporanRealisasi || '-'}</p>
      </div>

      <div className="alert alert-info">
        <Calendar size={18} style={{ flexShrink: 0, marginTop: 2 }} />
        <div>
          <strong>Jadwal Masa Pemeliharaan:</strong>{' '}
          {formatDate(project.pemeliharaan?.mulai)} s.d. {formatDate(project.pemeliharaan?.selesai)}
          <div style={{ fontSize: '0.84rem', marginTop: 2 }}>
            Penanggung jawab: {project.pemeliharaan?.penanggungJawab || '-'} —{' '}
            {project.pemeliharaan?.catatan || 'Monitoring rutin kualitas konstruksi.'}
          </div>
        </div>
      </div>
    </Modal>
  );
}
