import React, { useState } from 'react';
import { RotateCcw, ShieldAlert, ShieldCheck, Users } from 'lucide-react';
import { ConfirmModal } from '../../components/Modal.jsx';
import { useApp } from '../../context/AppContext.jsx';

export function AdminSettingsPage() {
  const { session, resetDemoData } = useApp();
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Pengaturan Akun &amp; Keamanan Prototype</h1>
          <p className="page-subtitle">
            Informasi akun aktif, struktur pengelola sesuai SK Kepala Desa (proposal), dan batasan
            keamanan simulasi.
          </p>
        </div>
      </div>

      <div className="grid grid-2" style={{ marginBottom: 18 }}>
        <div className="card">
          <h2 className="card-title" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <ShieldCheck size={18} /> Profil &amp; Status Autentikasi
          </h2>
          <p style={{ margin: '6px 0' }}>
            Nama: <strong>{session?.name}</strong>
          </p>
          <p style={{ margin: '6px 0' }}>
            Jabatan: <strong>{session?.jabatan}</strong>
          </p>
          <p style={{ margin: '6px 0' }}>
            Peran RBAC: <span className="badge badge-selesai">Admin / Operator (Write)</span>
          </p>
          <p style={{ margin: '6px 0' }}>
            Status 2FA: <span className="sim-pill">Simulasi OTP Terverifikasi (Prototype)</span>
          </p>
        </div>

        <div className="card">
          <h2 className="card-title" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <Users size={18} /> Tata Kelola Tim SIPARANG (Sesuai Proposal)
          </h2>
          <ul style={{ margin: '8px 0 0', paddingLeft: 18, fontSize: '0.88rem', display: 'grid', gap: 6 }}>
            <li>
              <strong>Penanggung Jawab Utama (Sekretaris Desa):</strong> Mengawasi pembaruan Perdes
              APBDes, RKPDes, dan batas waktu respons aduan.
            </li>
            <li>
              <strong>Administrator Harian (Kaur Perencanaan &amp; Staf Operator):</strong>{' '}
              Memverifikasi aduan tiap hari kerja, memperbarui proyek, dan koordinasi TPK.
            </li>
            <li>
              <strong>Dukungan Teknis Lokal (Karang Taruna Desa):</strong> Kader digital untuk
              sosialisasi RT/RW dan pendampingan warga lansia.
            </li>
            <li>
              <strong>Pengawas Independen (BPD Parangjoro):</strong> Evaluasi triwulanan kinerja
              aduan dan keterbukaan anggaran (read-only).
            </li>
          </ul>
        </div>
      </div>

      <div className="alert alert-warning" style={{ marginBottom: 18 }}>
        <ShieldAlert size={20} style={{ flexShrink: 0, marginTop: 2 }} />
        <div>
          <strong>Status Keamanan Prototype (Belum Production):</strong>
          <div style={{ fontSize: '0.86rem', marginTop: 4 }}>
            Enkripsi SSL/HTTPS server, password hashing, TOTP/OTP 2FA asli, otorisasi API backend,
            dan backup basis data otomatis belum berjalan karena aplikasi ini adalah prototype
            frontend berbasis <code>localStorage</code>.
          </div>
        </div>
      </div>

      <div className="card">
        <h2 className="card-title">Reset Data Demo</h2>
        <p style={{ fontSize: '0.88rem', color: 'var(--muted)', marginTop: 0 }}>
          Kembalikan seluruh tiket, anggaran, proyek, dan dokumen ke data awal apabila selesai
          melakukan pengujian alur.
        </p>
        <button type="button" className="btn btn-danger" onClick={() => setConfirmReset(true)}>
          <RotateCcw size={16} /> Reset Semua Data Demo
        </button>
      </div>

      <ConfirmModal
        open={confirmReset}
        title="Reset Data Demo ke Kondisi Awal?"
        message="Seluruh tiket baru, perubahan status, dan suntingan APBDes/proyek yang disimpan di browser akan dihapus dan kembali ke data demo bawaan."
        confirmLabel="Ya, Reset Data Demo"
        onCancel={() => setConfirmReset(false)}
        onConfirm={() => {
          resetDemoData();
          setConfirmReset(false);
        }}
      />
    </div>
  );
}
