import React from 'react';
import { Info } from 'lucide-react';

export function DemoBadge({ label = 'DATA DEMO' }) {
  return (
    <span className="demo-pill" title="Data simulasi untuk pengujian prototype">
      {label}
    </span>
  );
}

export function DemoBanner({ text }) {
  return (
    <div className="alert alert-warning" style={{ marginBottom: 16 }}>
      <Info size={18} style={{ flexShrink: 0, marginTop: 2 }} />
      <div>
        <strong style={{ marginRight: 8 }}>DATA DEMO / SIMULASI PROTOTYPE:</strong>
        <span>
          {text ||
            'Seluruh angka APBDes, rincian RAB proyek, dokumen PDF contoh, dan riwayat aduan di halaman ini adalah data simulasi untuk uji prototype, bukan data resmi Pemerintah Desa Parangjoro.'}
        </span>
      </div>
    </div>
  );
}
