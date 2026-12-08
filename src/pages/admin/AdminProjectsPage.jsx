import React, { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { DemoBadge } from '../../components/DemoNotice.jsx';
import { ConfirmModal, Modal } from '../../components/Modal.jsx';
import { useApp } from '../../context/AppContext.jsx';
import { COMPLAINT_CATEGORIES, DUKUH_LIST, formatDate, formatRupiah } from '../../utils/formatters.js';

const EMPTY_PROJECT = {
  id: '',
  nama: '',
  dukuh: DUKUH_LIST[0],
  lokasi: '',
  tahun: 2026,
  kategori: 'Jalan',
  anggaran: 0,
  realisasiKeuangan: 0,
  progresFisik: 0,
  status: 'Berjalan',
  pelaksana: 'TPK Desa Parangjoro',
  laporanRealisasi: '',
  pemeliharaan: {
    mulai: '2026-12-01',
    selesai: '2027-06-01',
    penanggungJawab: 'TPK Desa Parangjoro',
    catatan: '',
  },
  rabItems: [{ uraian: '', volume: '', jumlah: 0 }],
};

export function AdminProjectsPage() {
  const { db, saveProject, deleteProject } = useApp();
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [error, setError] = useState('');

  const openNew = () => {
    setError('');
    setEditing({ ...EMPTY_PROJECT, pemeliharaan: { ...EMPTY_PROJECT.pemeliharaan }, rabItems: [{ uraian: '', volume: '', jumlah: 0 }] });
  };

  const openEdit = (p) => {
    setError('');
    setEditing({
      ...p,
      pemeliharaan: { ...(p.pemeliharaan || EMPTY_PROJECT.pemeliharaan) },
      rabItems: p.rabItems?.length ? p.rabItems.map((r) => ({ ...r })) : [{ uraian: '', volume: '', jumlah: 0 }],
    });
  };

  const handleSave = (e) => {
    e.preventDefault();
    setError('');
    try {
      saveProject(editing);
      setEditing(null);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <h1 className="page-title" style={{ margin: 0 }}>
              Manajemen Proyek &amp; RAB
            </h1>
            <DemoBadge />
          </div>
          <p className="page-subtitle">
            Tambah atau perbarui proyek pembangunan per dukuh, ringkasan RAB, realisasi, dan jadwal
            masa pemeliharaan.
          </p>
        </div>
        <button type="button" className="btn btn-green" onClick={openNew}>
          <Plus size={16} /> Tambah Proyek (Demo)
        </button>
      </div>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Kode &amp; Nama Proyek</th>
              <th>Dukuh / Lokasi</th>
              <th>Anggaran &amp; Realisasi</th>
              <th>Pemeliharaan</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {db.projects.map((p) => (
              <tr key={p.id}>
                <td>
                  <strong style={{ color: 'var(--navy)' }}>{p.nama}</strong>
                  <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>
                    {p.id} • TA {p.tahun} • Fisik {p.progresFisik}% ({p.status})
                  </div>
                </td>
                <td>
                  Dukuh {p.dukuh}
                  <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>{p.lokasi}</div>
                </td>
                <td>
                  <div>{formatRupiah(p.anggaran)}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--green)' }}>
                    Realisasi: {formatRupiah(p.realisasiKeuangan)}
                  </div>
                </td>
                <td style={{ fontSize: '0.82rem' }}>
                  {formatDate(p.pemeliharaan?.mulai)} – {formatDate(p.pemeliharaan?.selesai)}
                </td>
                <td>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => openEdit(p)}
                    >
                      <Pencil size={14} /> Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => setDeleteTarget(p)}
                    >
                      <Trash2 size={14} /> Hapus
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing?.id ? `Edit Proyek ${editing.id}` : 'Tambah Proyek Baru (DATA DEMO)'}
      >
        {editing && (
          <form onSubmit={handleSave}>
            {error && (
              <div className="alert alert-danger" style={{ marginBottom: 12 }}>
                {error}
              </div>
            )}

            <div className="form-group">
              <label className="form-label" htmlFor="prj-nama">
                Nama Proyek<span className="form-required">*</span>
              </label>
              <input
                id="prj-nama"
                type="text"
                className="input"
                value={editing.nama}
                onChange={(e) => setEditing((p) => ({ ...p, nama: e.target.value }))}
              />
            </div>

            <div className="grid grid-3">
              <div className="form-group">
                <label className="form-label" htmlFor="prj-dukuh">
                  Dukuh
                </label>
                <select
                  id="prj-dukuh"
                  className="select"
                  value={editing.dukuh}
                  onChange={(e) => setEditing((p) => ({ ...p, dukuh: e.target.value }))}
                >
                  {DUKUH_LIST.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="prj-kat">
                  Kategori
                </label>
                <select
                  id="prj-kat"
                  className="select"
                  value={editing.kategori}
                  onChange={(e) => setEditing((p) => ({ ...p, kategori: e.target.value }))}
                >
                  {COMPLAINT_CATEGORIES.map((k) => (
                    <option key={k} value={k}>
                      {k}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="prj-tahun">
                  Tahun
                </label>
                <input
                  id="prj-tahun"
                  type="number"
                  className="input"
                  value={editing.tahun}
                  onChange={(e) => setEditing((p) => ({ ...p, tahun: Number(e.target.value) }))}
                />
              </div>
            </div>

            <div className="grid grid-2">
              <div className="form-group">
                <label className="form-label" htmlFor="prj-lokasi">
                  Lokasi Lengkap (RT/RW)
                </label>
                <input
                  id="prj-lokasi"
                  type="text"
                  className="input"
                  value={editing.lokasi}
                  onChange={(e) => setEditing((p) => ({ ...p, lokasi: e.target.value }))}
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="prj-status">
                  Status Pelaksanaan
                </label>
                <select
                  id="prj-status"
                  className="select"
                  value={editing.status}
                  onChange={(e) => setEditing((p) => ({ ...p, status: e.target.value }))}
                >
                  <option value="Perencanaan">Perencanaan</option>
                  <option value="Berjalan">Berjalan</option>
                  <option value="Masa Pemeliharaan">Masa Pemeliharaan</option>
                  <option value="Selesai">Selesai</option>
                </select>
              </div>
            </div>

            <div className="grid grid-3">
              <div className="form-group">
                <label className="form-label" htmlFor="prj-anggaran">
                  Anggaran (Rp)
                </label>
                <input
                  id="prj-anggaran"
                  type="number"
                  className="input"
                  value={editing.anggaran}
                  onChange={(e) => setEditing((p) => ({ ...p, anggaran: Number(e.target.value) }))}
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="prj-realisasi">
                  Realisasi Dana (Rp)
                </label>
                <input
                  id="prj-realisasi"
                  type="number"
                  className="input"
                  value={editing.realisasiKeuangan}
                  onChange={(e) =>
                    setEditing((p) => ({ ...p, realisasiKeuangan: Number(e.target.value) }))
                  }
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="prj-fisik">
                  Progres Fisik (%)
                </label>
                <input
                  id="prj-fisik"
                  type="number"
                  min={0}
                  max={100}
                  className="input"
                  value={editing.progresFisik}
                  onChange={(e) =>
                    setEditing((p) => ({ ...p, progresFisik: Number(e.target.value) }))
                  }
                />
              </div>
            </div>

            <div className="grid grid-2">
              <div className="form-group">
                <label className="form-label" htmlFor="prj-pm-mulai">
                  Pemeliharaan Mulai
                </label>
                <input
                  id="prj-pm-mulai"
                  type="date"
                  className="input"
                  value={editing.pemeliharaan?.mulai || ''}
                  onChange={(e) =>
                    setEditing((p) => ({
                      ...p,
                      pemeliharaan: { ...p.pemeliharaan, mulai: e.target.value },
                    }))
                  }
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="prj-pm-selesai">
                  Pemeliharaan Selesai
                </label>
                <input
                  id="prj-pm-selesai"
                  type="date"
                  className="input"
                  value={editing.pemeliharaan?.selesai || ''}
                  onChange={(e) =>
                    setEditing((p) => ({
                      ...p,
                      pemeliharaan: { ...p.pemeliharaan, selesai: e.target.value },
                    }))
                  }
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="prj-lap">
                Laporan Realisasi Proyek
              </label>
              <textarea
                id="prj-lap"
                className="textarea"
                value={editing.laporanRealisasi}
                onChange={(e) => setEditing((p) => ({ ...p, laporanRealisasi: e.target.value }))}
              />
            </div>

            <div style={{ marginBottom: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span className="form-label">Rincian Item RAB</span>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() =>
                    setEditing((p) => ({
                      ...p,
                      rabItems: [...p.rabItems, { uraian: '', volume: '', jumlah: 0 }],
                    }))
                  }
                >
                  + Baris RAB
                </button>
              </div>
              {editing.rabItems.map((item, idx) => (
                <div
                  key={idx}
                  style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr auto', gap: 6, marginBottom: 6 }}
                >
                  <input
                    type="text"
                    className="input"
                    placeholder="Uraian item"
                    value={item.uraian}
                    onChange={(e) => {
                      const next = [...editing.rabItems];
                      next[idx] = { ...next[idx], uraian: e.target.value };
                      setEditing((p) => ({ ...p, rabItems: next }));
                    }}
                  />
                  <input
                    type="text"
                    className="input"
                    placeholder="Volume"
                    value={item.volume}
                    onChange={(e) => {
                      const next = [...editing.rabItems];
                      next[idx] = { ...next[idx], volume: e.target.value };
                      setEditing((p) => ({ ...p, rabItems: next }));
                    }}
                  />
                  <input
                    type="number"
                    className="input"
                    placeholder="Biaya"
                    value={item.jumlah}
                    onChange={(e) => {
                      const next = [...editing.rabItems];
                      next[idx] = { ...next[idx], jumlah: Number(e.target.value) };
                      setEditing((p) => ({ ...p, rabItems: next }));
                    }}
                  />
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() =>
                      setEditing((p) => ({
                        ...p,
                        rabItems: p.rabItems.filter((_, i) => i !== idx),
                      }))
                    }
                    aria-label="Hapus baris RAB"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button type="button" className="btn btn-outline" onClick={() => setEditing(null)}>
                Batal
              </button>
              <button type="submit" className="btn btn-green">
                Simpan Proyek
              </button>
            </div>
          </form>
        )}
      </Modal>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Hapus Data Proyek?"
        message={`Proyek "${deleteTarget?.nama}" akan dihapus dari daftar transparansi lokal. Lanjutkan?`}
        confirmLabel="Ya, Hapus Proyek"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          deleteProject(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
