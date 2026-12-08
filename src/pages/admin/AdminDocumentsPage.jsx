import React, { useState } from 'react';
import { Download, FileUp, Plus, Trash2 } from 'lucide-react';
import { DemoBadge } from '../../components/DemoNotice.jsx';
import { ConfirmModal, Modal } from '../../components/Modal.jsx';
import { useApp } from '../../context/AppContext.jsx';
import { DOCUMENT_CATEGORIES, formatDate, readPdfAsDataUrl } from '../../utils/formatters.js';
import { downloadDocumentPdf } from '../../utils/pdfGenerator.js';

export function AdminDocumentsPage() {
  const { db, addDocument, deleteDocument, notify } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState({
    judul: '',
    kategori: DOCUMENT_CATEGORIES[0],
    tahun: 2026,
    tanggalPublikasi: new Date().toISOString().slice(0, 10),
    ringkasan: '',
    projectId: '',
    fileDataUrl: null,
    fileName: '',
    ukuranLabel: 'PDF Simulasi (12 KB)',
  });
  const [errMsg, setErrMsg] = useState('');

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readPdfAsDataUrl(file);
      const kb = Math.max(1, Math.round(file.size / 1024));
      setForm((prev) => ({
        ...prev,
        fileDataUrl: dataUrl,
        fileName: file.name,
        ukuranLabel: `PDF (${kb} KB)`,
      }));
      setErrMsg('');
    } catch (err) {
      setErrMsg(err.message);
      notify(err.message, 'error');
    }
  };

  const handleCreate = (e) => {
    e.preventDefault();
    setErrMsg('');
    try {
      addDocument(form);
      setModalOpen(false);
      setForm({
        judul: '',
        kategori: DOCUMENT_CATEGORIES[0],
        tahun: 2026,
        tanggalPublikasi: new Date().toISOString().slice(0, 10),
        ringkasan: '',
        projectId: '',
        fileDataUrl: null,
        fileName: '',
        ukuranLabel: 'PDF Simulasi (12 KB)',
      });
    } catch (err) {
      setErrMsg(err.message);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <h1 className="page-title" style={{ margin: 0 }}>
              Arsip Dokumen Publik (PDF)
            </h1>
            <DemoBadge />
          </div>
          <p className="page-subtitle">
            Publikasikan dokumen Perdes APBDes, RKPDes, Ringkasan RAB, dan Laporan Realisasi.
          </p>
        </div>
        <button type="button" className="btn btn-green" onClick={() => setModalOpen(true)}>
          <Plus size={16} /> Unggah / Tambah Dokumen
        </button>
      </div>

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
            {db.documents.map((doc) => (
              <tr key={doc.id}>
                <td>
                  <strong style={{ color: 'var(--navy)' }}>{doc.judul}</strong>
                  <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>
                    {doc.ukuranLabel} • {doc.ringkasan}
                  </div>
                </td>
                <td>{doc.kategori}</td>
                <td>{doc.tahun}</td>
                <td>{formatDate(doc.tanggalPublikasi)}</td>
                <td>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => downloadDocumentPdf(doc)}
                    >
                      <Download size={14} /> Unduh
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => setDeleteTarget(doc)}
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
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Tambah Dokumen Publik (DATA DEMO)"
      >
        <form onSubmit={handleCreate}>
          {errMsg && (
            <div className="alert alert-danger" style={{ marginBottom: 12 }}>
              {errMsg}
            </div>
          )}
          <div className="form-group">
            <label className="form-label" htmlFor="doc-judul">
              Judul Dokumen<span className="form-required">*</span>
            </label>
            <input
              id="doc-judul"
              type="text"
              className="input"
              placeholder="Contoh: Perdes APBDes TA 2026 (DATA DEMO)"
              value={form.judul}
              onChange={(e) => setForm((f) => ({ ...f, judul: e.target.value }))}
            />
          </div>
          <div className="grid grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="doc-kat">
                Kategori Dokumen
              </label>
              <select
                id="doc-kat"
                className="select"
                value={form.kategori}
                onChange={(e) => setForm((f) => ({ ...f, kategori: e.target.value }))}
              >
                {DOCUMENT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="doc-tahun">
                Tahun Anggaran
              </label>
              <input
                id="doc-tahun"
                type="number"
                className="input"
                value={form.tahun}
                onChange={(e) => setForm((f) => ({ ...f, tahun: Number(e.target.value) }))}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="doc-ringkasan">
              Ringkasan Dokumen
            </label>
            <textarea
              id="doc-ringkasan"
              className="textarea"
              value={form.ringkasan}
              onChange={(e) => setForm((f) => ({ ...f, ringkasan: e.target.value }))}
              placeholder="Penjelasan singkat isi dokumen..."
            />
          </div>

          <div className="form-group">
            <label className="form-label">Berkas PDF (Opsional — Maks 1,5 MB)</label>
            <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer', width: 'fit-content' }}>
              <FileUp size={15} /> Pilih Berkas PDF
              <input
                type="file"
                accept="application/pdf"
                onChange={handleFileChange}
                style={{ display: 'none' }}
              />
            </label>
            <div className="form-hint">
              {form.fileName
                ? `Terpilih: ${form.fileName} (${form.ukuranLabel})`
                : 'Jika tidak mengunggah file, sistem otomatis membuat PDF simulasi dari ringkasan di atas.'}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>
              Batal
            </button>
            <button type="submit" className="btn btn-green">
              Publikasikan Dokumen
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Hapus Dokumen Publik?"
        message={`Dokumen "${deleteTarget?.judul}" akan dihapus dari arsip publik. Lanjutkan?`}
        confirmLabel="Ya, Hapus Dokumen"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          deleteDocument(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
