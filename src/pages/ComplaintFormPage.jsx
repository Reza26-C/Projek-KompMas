import React, { useState } from 'react';
import { Check, CheckCircle2, Copy, ImagePlus, Search, Send, Trash2 } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { DEMO_PHOTO_DRAINAGE, DEMO_PHOTO_ROAD_DAMAGED } from '../assets/demoPhotos.js';
import { DemoBanner } from '../components/DemoNotice.jsx';
import { useApp } from '../context/AppContext.jsx';
import {
  COMPLAINT_CATEGORIES,
  DUKUH_LIST,
  resizeImageFile,
} from '../utils/formatters.js';

export function ComplaintFormPage() {
  const { db, submitComplaint, notify } = useApp();
  const [searchParams] = useSearchParams();
  const preselectedProject = searchParams.get('proyek') || '';

  const [dukuh, setDukuh] = useState(DUKUH_LIST[0]);
  const [rtRw, setRtRw] = useState('');
  const [kategori, setKategori] = useState('Jalan');
  const [projectId, setProjectId] = useState(preselectedProject);
  const [deskripsi, setDeskripsi] = useState('');
  const [fotoBukti, setFotoBukti] = useState('');
  const [fotoName, setFotoName] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [reporterName, setReporterName] = useState('');
  const [reporterPhone, setReporterPhone] = useState('');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [createdTicket, setCreatedTicket] = useState(null);
  const [copied, setCopied] = useState(false);

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeImageFile(file);
      setFotoBukti(dataUrl);
      setFotoName(file.name);
      setErrors((prev) => ({ ...prev, fotoBukti: '' }));
    } catch (err) {
      setErrors((prev) => ({ ...prev, fotoBukti: err.message }));
      notify(err.message, 'error');
    }
  };

  const useDemoPhoto = (type) => {
    setFotoBukti(type === 'drainase' ? DEMO_PHOTO_DRAINAGE : DEMO_PHOTO_ROAD_DAMAGED);
    setFotoName(type === 'drainase' ? 'contoh-drainase-demo.svg' : 'contoh-jalan-rusak-demo.svg');
    setErrors((prev) => ({ ...prev, fotoBukti: '' }));
  };

  const validate = () => {
    const next = {};
    if (!DUKUH_LIST.includes(dukuh)) next.dukuh = 'Pilih dukuh yang valid.';
    if (!rtRw.trim()) next.rtRw = 'Lokasi RT/RW wajib diisi (contoh: RT 02 / RW 02).';
    if (!COMPLAINT_CATEGORIES.includes(kategori)) next.kategori = 'Pilih kategori pengaduan.';
    if (deskripsi.trim().length < 15) {
      next.deskripsi = 'Tuliskan uraian masalah minimal 15 karakter.';
    }
    if (!fotoBukti) next.fotoBukti = 'Unggah foto kerusakan/kondisi atau pilih contoh foto demo.';
    if (!isAnonymous && !reporterName.trim()) {
      next.reporterName = 'Isi nama pelapor atau pilih opsi Anonim di publik.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      const ticket = submitComplaint({
        dukuh,
        rtRw,
        kategori,
        projectId,
        deskripsi,
        fotoBukti,
        isAnonymous,
        reporterName,
        reporterPhone,
      });
      setCreatedTicket(ticket);
    } catch (err) {
      notify(err.message || 'Gagal mengirim pengaduan.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyTicket = async () => {
    if (!createdTicket) return;
    try {
      await navigator.clipboard.writeText(createdTicket.id);
      setCopied(true);
      notify(`Nomor tiket ${createdTicket.id} disalin.`, 'success');
      setTimeout(() => setCopied(false), 2500);
    } catch {
      notify('Salin manual nomor tiket dari layar.', 'info');
    }
  };

  if (createdTicket) {
    return (
      <section className="page-section">
        <div className="container" style={{ maxWidth: 680 }}>
          <div className="card" style={{ textAlign: 'center', padding: 28 }}>
            <CheckCircle2 size={48} color="#15803D" style={{ margin: '0 auto 12px' }} />
            <h1 className="page-title">Pengaduan Berhasil Diterima</h1>
            <p className="page-subtitle" style={{ marginBottom: 18 }}>
              Simpan nomor tiket di bawah ini untuk memantau proses verifikasi, tindak lanjut, dan
              status eskalasi (batas respons 7 hari kerja).
            </p>
            <div
              style={{
                background: '#eef2ff',
                border: '2px dashed var(--navy)',
                borderRadius: 12,
                padding: '18px 16px',
                marginBottom: 18,
              }}
            >
              <div style={{ fontSize: '0.82rem', color: 'var(--muted)', fontWeight: 600 }}>
                NOMOR TIKET PENGADUAN ANDA
              </div>
              <div
                data-testid="generated-ticket-id"
                style={{
                  fontSize: '2rem',
                  fontWeight: 900,
                  color: 'var(--navy)',
                  letterSpacing: '0.04em',
                  margin: '4px 0 12px',
                }}
              >
                {createdTicket.id}
              </div>
              <button type="button" className="btn btn-outline btn-sm" onClick={handleCopyTicket}>
                {copied ? <Check size={15} /> : <Copy size={15} />}
                {copied ? 'Tersalin' : 'Salin Nomor Tiket'}
              </button>
            </div>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
              <Link to={`/lacak?kode=${createdTicket.id}`} className="btn btn-primary">
                <Search size={16} /> Lacak Tiket Sekarang
              </Link>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  setCreatedTicket(null);
                  setRtRw('');
                  setDeskripsi('');
                  setFotoBukti('');
                  setFotoName('');
                }}
              >
                Buat Aduan Lainnya
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="page-section">
      <div className="container" style={{ maxWidth: 820 }}>
        <div className="page-header">
          <div>
            <h1 className="page-title">Formulir Pengaduan Warga Desa Parangjoro</h1>
            <p className="page-subtitle">
              Laporkan kerusakan jalan, drainase, atau kendala layanan tanpa perlu membuat akun.
            </p>
          </div>
        </div>

        <DemoBanner text="Pengiriman form di prototype ini langsung menyimpan tiket ke penyimpanan lokal browser agar alur Admin & Pengawas BPD dapat diuji seketika." />

        <form className="card" onSubmit={handleSubmit} noValidate>
          <div className="grid grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="dukuh">
                Dukuh<span className="form-required">*</span>
              </label>
              <select
                id="dukuh"
                className="select"
                value={dukuh}
                onChange={(e) => setDukuh(e.target.value)}
              >
                {DUKUH_LIST.map((d) => (
                  <option key={d} value={d}>
                    Dukuh {d}
                  </option>
                ))}
              </select>
              {errors.dukuh && <span className="form-error">{errors.dukuh}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="rtRw">
                Lokasi RT / RW<span className="form-required">*</span>
              </label>
              <input
                id="rtRw"
                type="text"
                className="input"
                placeholder="Contoh: RT 02 / RW 02"
                value={rtRw}
                onChange={(e) => setRtRw(e.target.value)}
              />
              {errors.rtRw && <span className="form-error">{errors.rtRw}</span>}
            </div>
          </div>

          <div className="grid grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="kategori">
                Kategori Pengaduan<span className="form-required">*</span>
              </label>
              <select
                id="kategori"
                className="select"
                value={kategori}
                onChange={(e) => setKategori(e.target.value)}
              >
                {COMPLAINT_CATEGORIES.map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>
              {errors.kategori && <span className="form-error">{errors.kategori}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="projectId">
                Proyek Terkait (Opsional)
              </label>
              <select
                id="projectId"
                className="select"
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
              >
                <option value="">-- Tidak terkait proyek tertentu --</option>
                {db.projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.id} — {p.nama}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="deskripsi">
              Deskripsi Pengaduan<span className="form-required">*</span>
            </label>
            <textarea
              id="deskripsi"
              className="textarea"
              placeholder="Jelaskan kondisi kerusakan, titik patokan lokasi, atau kendala layanan yang dialami..."
              value={deskripsi}
              onChange={(e) => setDeskripsi(e.target.value)}
            />
            {errors.deskripsi && <span className="form-error">{errors.deskripsi}</span>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="foto-aduan">
              Foto Kerusakan / Bukti<span className="form-required">*</span>
            </label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
              <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }}>
                <ImagePlus size={16} /> Pilih Foto (JPG/PNG/WEBP)
                <input
                  id="foto-aduan"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handlePhotoUpload}
                  style={{ display: 'none' }}
                />
              </label>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => useDemoPhoto('jalan')}
              >
                Gunakan Foto Contoh (Jalan)
              </button>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => useDemoPhoto('drainase')}
              >
                Gunakan Foto Contoh (Drainase)
              </button>
            </div>
            {errors.fotoBukti && <span className="form-error">{errors.fotoBukti}</span>}

            {fotoBukti && (
              <div
                style={{
                  marginTop: 10,
                  border: '1px solid var(--border)',
                  borderRadius: 10,
                  padding: 10,
                  background: '#f8fafc',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <span style={{ fontSize: '0.82rem', fontWeight: 600 }}>
                    Preview Foto: {fotoName}
                  </span>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => {
                      setFotoBukti('');
                      setFotoName('');
                    }}
                  >
                    <Trash2 size={14} /> Hapus
                  </button>
                </div>
                <img
                  src={fotoBukti}
                  alt="Preview bukti pengaduan"
                  style={{ maxHeight: 240, borderRadius: 8, objectFit: 'contain' }}
                />
              </div>
            )}
          </div>

          <div
            style={{
              background: '#f8fafc',
              border: '1px solid var(--border)',
              borderRadius: 10,
              padding: 14,
              marginBottom: 16,
            }}
          >
            <div className="form-label" style={{ marginBottom: 8 }}>
              Pilihan Identitas di Halaman Publik (Perlindungan Pelapor UU PDP)
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginBottom: 12 }}>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                <input
                  type="radio"
                  name="identityMode"
                  checked={!isAnonymous}
                  onChange={() => setIsAnonymous(false)}
                />
                Tampilkan nama saya di publik
              </label>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                <input
                  type="radio"
                  name="identityMode"
                  checked={isAnonymous}
                  onChange={() => setIsAnonymous(true)}
                />
                Sembunyikan identitas (Anonim di publik)
              </label>
            </div>

            <div className="grid grid-2">
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" htmlFor="reporterName">
                  {isAnonymous ? 'Nama (Hanya Admin Verifikator, Opsional)' : 'Nama Pelapor'}
                  {!isAnonymous && <span className="form-required">*</span>}
                </label>
                <input
                  id="reporterName"
                  type="text"
                  className="input"
                  placeholder="Nama lengkap atau inisial"
                  value={reporterName}
                  onChange={(e) => setReporterName(e.target.value)}
                />
                {errors.reporterName && <span className="form-error">{errors.reporterName}</span>}
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" htmlFor="reporterPhone">
                  No. HP/WhatsApp (Privat — Tidak Tampil ke Publik)
                </label>
                <input
                  id="reporterPhone"
                  type="text"
                  className="input"
                  placeholder="08xx-xxxx-xxxx (opsional)"
                  value={reporterPhone}
                  onChange={(e) => setReporterPhone(e.target.value)}
                />
              </div>
            </div>
          </div>

          <button type="submit" className="btn btn-green" disabled={submitting}>
            <Send size={17} /> {submitting ? 'Mengirim Pengaduan...' : 'Kirim Pengaduan'}
          </button>
        </form>
      </div>
    </section>
  );
}
