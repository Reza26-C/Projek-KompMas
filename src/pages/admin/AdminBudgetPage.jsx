import React, { useMemo, useState } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import { DemoBadge, DemoBanner } from '../../components/DemoNotice.jsx';
import { ConfirmModal } from '../../components/Modal.jsx';
import { useApp } from '../../context/AppContext.jsx';
import { formatRupiah } from '../../utils/formatters.js';

export function AdminBudgetPage() {
  const { db, saveBudgetYear, notify } = useApp();
  const years = useMemo(() => db.budgets.map((b) => b.tahun).sort((a, b) => b - a), [db.budgets]);
  const [selectedYear, setSelectedYear] = useState(years[0] || 2026);

  const initialDraft = useMemo(() => {
    const found = db.budgets.find((b) => b.tahun === Number(selectedYear)) || db.budgets[0];
    return JSON.parse(JSON.stringify(found));
  }, [db.budgets, selectedYear]);

  const [draft, setDraft] = useState(initialDraft);
  const [removeConfirm, setRemoveConfirm] = useState(null);

  const switchYear = (yearNum) => {
    setSelectedYear(yearNum);
    const found = db.budgets.find((b) => b.tahun === Number(yearNum));
    if (found) setDraft(JSON.parse(JSON.stringify(found)));
  };

  const updateRow = (section, idx, field, value) => {
    setDraft((prev) => {
      const rows = [...prev[section]];
      rows[idx] = {
        ...rows[idx],
        [field]: field === 'uraian' ? value : Math.max(0, Number(value) || 0),
      };
      return { ...prev, [section]: rows };
    });
  };

  const addRow = (section) => {
    setDraft((prev) => ({
      ...prev,
      [section]: [
        ...prev[section],
        { id: `${section[0]}-${Date.now()}`, uraian: '', anggaran: 0, realisasi: 0 },
      ],
    }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    try {
      saveBudgetYear(draft);
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const renderSection = (title, key) => {
    const rows = draft[key] || [];
    const totalAnggaran = rows.reduce((s, r) => s + (Number(r.anggaran) || 0), 0);
    const totalRealisasi = rows.reduce((s, r) => s + (Number(r.realisasi) || 0), 0);

    return (
      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
          <div>
            <h2 className="card-title" style={{ margin: 0 }}>
              {title}
            </h2>
            <div style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
              Total Anggaran: <strong>{formatRupiah(totalAnggaran)}</strong> • Realisasi:{' '}
              <strong>{formatRupiah(totalRealisasi)}</strong>
            </div>
          </div>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => addRow(key)}>
            <Plus size={14} /> Tambah Baris
          </button>
        </div>

        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Uraian Pos Anggaran</th>
                <th>Anggaran (Rp)</th>
                <th>Realisasi (Rp)</th>
                <th>Hapus</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, idx) => (
                <tr key={r.id || idx}>
                  <td>
                    <input
                      type="text"
                      className="input"
                      value={r.uraian}
                      onChange={(e) => updateRow(key, idx, 'uraian', e.target.value)}
                      placeholder="Uraian pos anggaran"
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      className="input"
                      value={r.anggaran}
                      onChange={(e) => updateRow(key, idx, 'anggaran', e.target.value)}
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      className="input"
                      value={r.realisasi}
                      onChange={(e) => updateRow(key, idx, 'realisasi', e.target.value)}
                    />
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => setRemoveConfirm({ section: key, idx, uraian: r.uraian || 'baris ini' })}
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <h1 className="page-title" style={{ margin: 0 }}>
              Manajemen APBDes (Pendapatan, Belanja, Pembiayaan)
            </h1>
            <DemoBadge label="DATA DUMMY" />
          </div>
          <p className="page-subtitle">
            Kelola angka anggaran simulasi untuk ditampilkan pada Dasbor Transparansi publik.
          </p>
        </div>
        <div>
          <select
            className="select"
            value={selectedYear}
            onChange={(e) => switchYear(Number(e.target.value))}
            aria-label="Pilih Tahun APBDes"
          >
            {years.map((y) => (
              <option key={y} value={y}>
                Tahun Anggaran {y}
              </option>
            ))}
          </select>
        </div>
      </div>

      <DemoBanner text="Perubahan data APBDes akan langsung memperbarui grafik dan ringkasan di halaman Transparansi Publik dengan label DATA DUMMY." />

      <form onSubmit={handleSave}>
        {renderSection('1. Pendapatan Desa', 'pendapatan')}
        {renderSection('2. Belanja Desa', 'belanja')}
        {renderSection('3. Pembiayaan Desa', 'pembiayaan')}

        <button type="submit" className="btn btn-green">
          <Save size={16} /> Simpan Data APBDes TA {draft.tahun}
        </button>
      </form>

      <ConfirmModal
        open={Boolean(removeConfirm)}
        title="Hapus Pos Anggaran?"
        message={`Pos "${removeConfirm?.uraian}" akan dihapus dari rincian TA ${draft.tahun}. Lanjutkan?`}
        confirmLabel="Ya, Hapus Baris"
        onCancel={() => setRemoveConfirm(null)}
        onConfirm={() => {
          setDraft((prev) => ({
            ...prev,
            [removeConfirm.section]: prev[removeConfirm.section].filter(
              (_, i) => i !== removeConfirm.idx
            ),
          }));
          setRemoveConfirm(null);
        }}
      />
    </div>
  );
}
