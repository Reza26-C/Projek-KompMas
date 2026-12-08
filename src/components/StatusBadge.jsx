import React from 'react';
import { AlertTriangle, CheckCircle2, Clock, ShieldCheck, Wrench } from 'lucide-react';

const STATUS_STYLE = {
  Diterima: { cls: 'badge-diterima', Icon: Clock },
  Diverifikasi: { cls: 'badge-diverifikasi', Icon: ShieldCheck },
  'Dikerjakan/Diteruskan': { cls: 'badge-dikerjakan', Icon: Wrench },
  Selesai: { cls: 'badge-selesai', Icon: CheckCircle2 },
};

export function StatusBadge({ status, isEscalated = false, wasEscalated = false }) {
  const cfg = STATUS_STYLE[status] || STATUS_STYLE.Diterima;
  const Icon = cfg.Icon;

  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
      <span className={`badge ${cfg.cls}`}>
        <Icon size={13} />
        {status}
      </span>
      {isEscalated && (
        <span className="badge badge-eskalasi" title="Belum ditanggapi melebihi 7 hari kerja">
          <AlertTriangle size={13} />
          ESKALASI (&gt;7 Hari Kerja)
        </span>
      )}
      {!isEscalated && wasEscalated && (
        <span className="badge badge-eskalasi" title="Riwayat melewati batas 7 hari kerja">
          <AlertTriangle size={13} />
          Pernah Eskalasi
        </span>
      )}
    </span>
  );
}
