import React, { useMemo, useState } from 'react';
import { ImagePlus, Lock, ShieldCheck, Trash2, Wrench } from 'lucide-react';
import { DEMO_PHOTO_ROAD_FIXED } from '../../assets/demoPhotos.js';
import { ComplaintTimeline } from '../../components/ComplaintTimeline.jsx';
import { DemoBadge } from '../../components/DemoNotice.jsx';
import { Modal } from '../../components/Modal.jsx';
import { StatusBadge } from '../../components/StatusBadge.jsx';
import { useApp } from '../../context/AppContext.jsx';
import {
  AUTHORITY_CATEGORIES,
  COMPLAINT_CATEGORIES,
  COMPLAINT_STATUSES,
  DUKUH_LIST,
  formatDate,
  resizeImageFile,
} from '../../utils/formatters.js';
import { getEscalationInfo } from '../../utils/workingDays.js';

export function AdminComplaintsPage({ verificationOnly = false }) {
  const { db, updateComplaint, notify } = useApp();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState(verificationOnly ? 'Diterima' : 'Semua');
  const [catFilter, setCatFilter] = useState('Semua');
  const [dukuhFilter, setDukuhFilter] = useState('Semua');
  const [onlyEscalated, setOnlyEscalated] = useState(false);

  const [selectedId, setSelectedId] = useState(null);
  const [formState, setFormState] = useState({
    status: 'Diterima',
    isVerified: false,
    kewenangan: '',
    tanggapanResmi: '',
    rencanaTindakLanjut: '',
    fotoPenyelesaian: null,
    timelineNote: '',
  });
  const [formError, setFormError] = useState('');

  const filtered = useMemo(() => {
    return db.complaints.filter((c) => {
      const esc = getEscalationInfo(c);
      if (verificationOnly && c.status === 'Selesai') return false;
      if (statusFilter !== 'Semua' && c.status !== statusFilter) return false;
      if (catFilter !== 'Semua' && c.kategori !== catFilter) return false;
      if (dukuhFilter !== 'Semua' && c.dukuh !== dukuhFilter) return false;
      if (onlyEscalated && !esc.isEscalatedNow) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const hay = `${c.id} ${c.dukuh} ${c.rtRw} ${c.deskripsi}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [db.complaints, verificationOnly, statusFilter, catFilter, dukuhFilter, onlyEscalated, search]);

  const activeTicket = useMemo(
    () => db.complaints.find((c) => c.id === selectedId) || null,
    [db.complaints, selectedId]
  );

  const openTicketModal = (ticket) => {
    setSelectedId(ticket.id);
    setFormError('');
    setFormState({
      status: ticket.status,
      isVerified: Boolean(ticket.isVerified),
      kewenangan: ticket.kewenangan || '',
      tanggapanResmi: ticket.tanggapanResmi || '',
      rencanaTindakLanjut: ticket.rencanaTindakLanjut || '',
      fotoPenyelesaian: ticket.fotoPenyelesaian || null,
      timelineNote: '',
    });
  };

  const handleUploadCompletionPhoto = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeImageFile(file);
      setFormState((prev) => ({ ...prev, fotoPenyelesaian: dataUrl }));
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleSaveTicket = (e) => {
    e.preventDefault();
    if (!activeTicket) return;
    setFormError('');
    try {
      updateComplaint(activeTicket.id, formState);
      setSelectedId(null);
    } catch (err) {
      setFormError(err.message);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <h1 className="page-title" style={{ margin: 0 }}>
              {verificationOnly ? 'Verifikasi Pengaduan Masuk' : 'Kelola Seluruh Pengaduan Warga'}
            </h1>
            <DemoBadge />
          </div>
          <p className="page-subtitle">
            {verificationOnly
              ? 'Periksa kelengkapan bukti foto, tetapkan kategori kewenangan, dan ubah status menjadi Diverifikasi.'
              : 'Verifikasi aduan, perbarui progres tindak lanjut, tulis tanggapan resmi, dan unggah bukti foto selesai.'}
          </p>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="filter-bar" style={{ marginBottom: 0 }}>
          <input
            type="text"
            className="input"
            style={{ flex: '1 1 200px' }}
            placeholder="Cari tiket, lokasi RT/RW, atau isi laporan..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter status"
          >
            <option value="Semua">Semua Status</option>
            {COMPLAINT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <select
            className="select"
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            aria-label="Filter kategori"
          >
            <option value="Semua">Semua Kategori</option>
            {COMPLAINT_CATEGORIES.map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </select>
          <select
            className="select"
            value={dukuhFilter}
            onChange={(e) => setDukuhFilter(e.target.value)}
            aria-label="Filter dukuh"
          >
            <option value="Semua">Semua Dukuh</option>
            {DUKUH_LIST.map((d) => (
              <option key={d} value={d}>
                Dukuh {d}
              </option>
            ))}
          </select>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.86rem', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={onlyEscalated}
              onChange={(e) => setOnlyEscalated(e.target.checked)}
            />
            Hanya Eskalasi (&gt;7 HK)
          </label>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">Tidak ada pengaduan yang sesuai dengan filter.</div>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Tiket</th>
                <th>Tanggal &amp; Durasi</th>
                <th>Lokasi</th>
                <th>Kategori</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => {
                const esc = getEscalationInfo(c);
                return (
                  <tr key={c.id}>
                    <td>
                      <strong style={{ color: 'var(--navy)' }}>{c.id}</strong>
                      <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>
                        {c.isAnonymous ? 'Pelapor Anonim' : c.reporterDisplayName}
                      </div>
                    </td>
                    <td>
                      <div>{formatDate(c.createdAt)}</div>
                      <div style={{ fontSize: '0.76rem', color: esc.isEscalatedNow ? '#b91c1c' : 'var(--muted)' }}>
                        {esc.workingDaysToResponse} hari kerja
                      </div>
                    </td>
                    <td>
                      Dukuh {c.dukuh}
                      <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>{c.rtRw}</div>
                    </td>
                    <td>{c.kategori}</td>
                    <td>
                      <StatusBadge
                        status={c.status}
                        isEscalated={esc.isEscalatedNow}
                        wasEscalated={esc.wasEscalated}
                      />
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => openTicketModal(c)}
                      >
                        <Wrench size={14} /> Proses Aduan
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={Boolean(activeTicket)}
        onClose={() => setSelectedId(null)}
        title={activeTicket ? `Detail & Tindak Lanjut Tiket ${activeTicket.id}` : ''}
      >
        {activeTicket && (
          <form onSubmit={handleSaveTicket}>
            <div className="grid grid-2" style={{ marginBottom: 14 }}>
              <div>
                <div className="kpi-label">Lokasi &amp; Kategori</div>
                <div style={{ fontWeight: 700, marginBottom: 8 }}>
                  Dukuh {activeTicket.dukuh}, {activeTicket.rtRw} ({activeTicket.kategori})
                </div>

                <div className="kpi-label">Deskripsi Pengaduan</div>
                <p style={{ margin: '4px 0 10px', fontSize: '0.9rem' }}>{activeTicket.deskripsi}</p>

                <div
                  style={{
                    background: '#eff6ff',
                    border: '1px solid #bfdbfe',
                    borderRadius: 8,
                    padding: 10,
                    fontSize: '0.82rem',
                  }}
                >
                  <div style={{ fontWeight: 700, color: 'var(--navy)', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <Lock size={14} /> Data Pelapor Terbatas (Khusus Admin - UU PDP)
                  </div>
                  <div style={{ marginTop: 4 }}>
                    Nama asli: <strong>{activeTicket.reporterPrivateName}</strong> • HP:{' '}
                    <strong>{activeTicket.reporterPhone}</strong>
                    {activeTicket.isAnonymous && ' (Disembunyikan di publik)'}
                  </div>
                </div>
              </div>

              <div>
                <div className="kpi-label" style={{ marginBottom: 6 }}>
                  Foto Bukti Laporan Warga
                </div>
                <img
                  src={activeTicket.fotoBukti}
                  alt="Bukti laporan"
                  style={{
                    width: '100%',
                    maxHeight: 200,
                    objectFit: 'contain',
                    borderRadius: 8,
                    border: '1px solid var(--border)',
                    background: '#f8fafc',
                  }}
                />
              </div>
            </div>

            {formError && (
              <div className="alert alert-danger" style={{ marginBottom: 12 }}>
                {formError}
              </div>
            )}

            <div className="grid grid-2">
              <div className="form-group">
                <label className="form-label" htmlFor="adm-kewenangan">
                  Kategori Kewenangan<span className="form-required">*</span>
                </label>
                <select
                  id="adm-kewenangan"
                  className="select"
                  value={formState.kewenangan}
                  onChange={(e) => setFormState((s) => ({ ...s, kewenangan: e.target.value }))}
                >
                  <option value="">-- Pilih Kewenangan --</option>
                  {AUTHORITY_CATEGORIES.map((k) => (
                    <option key={k} value={k}>
                      {k}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="adm-status">
                  Status Penanganan<span className="form-required">*</span>
                </label>
                <select
                  id="adm-status"
                  className="select"
                  value={formState.status}
                  onChange={(e) =>
                    setFormState((s) => ({
                      ...s,
                      status: e.target.value,
                      isVerified: e.target.value !== 'Diterima' ? true : s.isVerified,
                    }))
                  }
                >
                  {COMPLAINT_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontWeight: 600, fontSize: '0.88rem' }}>
                <input
                  type="checkbox"
                  checked={formState.isVerified}
                  onChange={(e) => setFormState((s) => ({ ...s, isVerified: e.target.checked }))}
                />
                <ShieldCheck size={16} color="#15803D" /> Kelengkapan bukti foto dan lokasi sudah
                terverifikasi
              </label>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="adm-tanggapan">
                Tanggapan Resmi Pemerintah Desa
              </label>
              <textarea
                id="adm-tanggapan"
                className="textarea"
                placeholder="Tulis penjelasan resmi untuk ditampilkan di halaman pelacakan warga..."
                value={formState.tanggapanResmi}
                onChange={(e) => setFormState((s) => ({ ...s, tanggapanResmi: e.target.value }))}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="adm-rencana">
                Rencana Tindak Lanjut (TPK / Perangkat Desa)
              </label>
              <input
                id="adm-rencana"
                type="text"
                className="input"
                placeholder="Contoh: Survei lapangan TPK dan penambalan material minggu ke-2"
                value={formState.rencanaTindakLanjut}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, rencanaTindakLanjut: e.target.value }))
                }
              />
            </div>

            <div className="form-group">
              <label className="form-label">Bukti Foto Penyelesaian (Diunggah Saat Selesai)</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
                <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }}>
                  <ImagePlus size={15} /> Unggah Foto Hasil
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleUploadCompletionPhoto}
                    style={{ display: 'none' }}
                  />
                </label>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() =>
                    setFormState((s) => ({ ...s, fotoPenyelesaian: DEMO_PHOTO_ROAD_FIXED }))
                  }
                >
                  Pakai Foto Bukti Selesai (Demo)
                </button>
                {formState.fotoPenyelesaian && (
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => setFormState((s) => ({ ...s, fotoPenyelesaian: null }))}
                  >
                    <Trash2 size={14} /> Hapus Foto
                  </button>
                )}
              </div>
              {formState.fotoPenyelesaian && (
                <img
                  src={formState.fotoPenyelesaian}
                  alt="Preview bukti penyelesaian"
                  style={{
                    marginTop: 8,
                    maxHeight: 160,
                    borderRadius: 8,
                    border: '1px solid #86efac',
                  }}
                />
              )}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="adm-note">
                Catatan Khusus Linimasa (Opsional)
              </label>
              <input
                id="adm-note"
                type="text"
                className="input"
                placeholder="Ringkasan aktivitas untuk riwayat tiket..."
                value={formState.timelineNote}
                onChange={(e) => setFormState((s) => ({ ...s, timelineNote: e.target.value }))}
              />
            </div>

            <div style={{ marginBottom: 14 }}>
              <ComplaintTimeline complaint={activeTicket} />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setSelectedId(null)}
              >
                Batal
              </button>
              <button type="submit" className="btn btn-green">
                Simpan Perubahan Tiket
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
