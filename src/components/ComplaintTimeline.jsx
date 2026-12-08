import React from 'react';
import { AlertTriangle, CheckCircle2, Circle } from 'lucide-react';
import { COMPLAINT_STATUSES, formatDateTime } from '../utils/formatters.js';
import { ESCALATION_THRESHOLD_DAYS, getEscalationInfo } from '../utils/workingDays.js';

export function ComplaintTimeline({ complaint }) {
  const esc = getEscalationInfo(complaint);
  const currentIdx = COMPLAINT_STATUSES.indexOf(complaint.status);

  return (
    <div>
      {esc.isEscalatedNow && (
        <div className="alert alert-danger" style={{ marginBottom: 16 }}>
          <AlertTriangle size={20} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>STATUS ESKALASI OTOMATIS (&gt; {ESCALATION_THRESHOLD_DAYS} Hari Kerja)</strong>
            <div style={{ fontSize: '0.86rem', marginTop: 3 }}>
              Pengaduan ini telah melewati batas {ESCALATION_THRESHOLD_DAYS} hari kerja tanpa
              tanggapan resmi awal ({esc.workingDaysToResponse} hari kerja berjalan). Sistem
              menandai tiket agar dipantau langsung oleh <strong>BPD Desa Parangjoro</strong> dan{' '}
              <strong>Pihak Kecamatan Grogol</strong>.
            </div>
          </div>
        </div>
      )}

      {!esc.isEscalatedNow && esc.wasEscalated && (
        <div className="alert alert-warning" style={{ marginBottom: 16 }}>
          <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>Catatan Pengawasan:</strong> Tiket ini menerima respons awal pada hari kerja
            ke-{esc.workingDaysToResponse} (melewati batas {ESCALATION_THRESHOLD_DAYS} hari kerja)
            dan tercatat dalam riwayat eskalasi BPD &amp; Kecamatan.
          </div>
        </div>
      )}

      <div className="stepper">
        {COMPLAINT_STATUSES.map((step, i) => {
          const isDone = i < currentIdx || complaint.status === 'Selesai';
          const isCurrent = i === currentIdx && complaint.status !== 'Selesai';
          const cls = isDone ? 'step-box done' : isCurrent ? 'step-box current' : 'step-box';
          return (
            <div className={cls} key={step}>
              {isDone ? <CheckCircle2 size={16} /> : <Circle size={16} />}
              <span>{step}</span>
            </div>
          );
        })}
      </div>

      <h4 style={{ margin: '0 0 10px', fontSize: '0.95rem', color: 'var(--navy)' }}>
        Linimasa Perubahan Status
      </h4>
      <div className="timeline-list">
        {(complaint.timeline || []).map((item, idx) => (
          <div className="timeline-item" key={`${item.timestamp}-${idx}`}>
            <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--navy)' }}>
              {item.status}
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>
              {formatDateTime(item.timestamp)} — {item.actor}
            </div>
            <div style={{ fontSize: '0.86rem', marginTop: 2 }}>{item.note}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
