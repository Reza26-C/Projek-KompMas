import { assertAdminRole } from './authService.js';
import { COMPLAINT_CATEGORIES, COMPLAINT_STATUSES, DUKUH_LIST } from '../utils/formatters.js';
import { getEscalationInfo } from '../utils/workingDays.js';

/**
 * Generate sequential ticket ID like ADU-2026-009.
 */
export function generateNextTicketId(complaints, year = new Date().getFullYear()) {
  const prefix = `ADU-${year}-`;
  let maxSeq = 0;
  for (const c of complaints || []) {
    if (String(c.id || '').startsWith(prefix)) {
      const tail = Number(c.id.slice(prefix.length));
      if (Number.isFinite(tail) && tail > maxSeq) {
        maxSeq = tail;
      }
    }
  }
  return `${prefix}${String(maxSeq + 1).padStart(3, '0')}`;
}

/**
 * Strip private reporter fields (phone, NIK) and honor anonymity before exposing to Public or BPD.
 */
export function sanitizeComplaintForPublic(complaint) {
  if (!complaint) return null;
  const { reporterPhone, reporterNik, reporterPrivateName, ...safeFields } = complaint;
  return {
    ...safeFields,
    reporterDisplayName: complaint.isAnonymous
      ? 'Warga Anonim (Identitas Dilindungi)'
      : complaint.reporterDisplayName || 'Warga Desa Parangjoro',
  };
}

/**
 * Validate and create a new citizen complaint ticket.
 */
export function createComplaint(db, payload, now = new Date()) {
  const dukuh = String(payload.dukuh || '').trim();
  const rtRw = String(payload.rtRw || '').trim();
  const kategori = String(payload.kategori || '').trim();
  const deskripsi = String(payload.deskripsi || '').trim();

  if (!DUKUH_LIST.includes(dukuh)) {
    throw new Error('Pilih dukuh yang valid di Desa Parangjoro.');
  }
  if (!rtRw) {
    throw new Error('Lokasi RT/RW wajib diisi.');
  }
  if (!COMPLAINT_CATEGORIES.includes(kategori)) {
    throw new Error('Pilih kategori pengaduan (Jalan, Drainase, atau Layanan).');
  }
  if (deskripsi.length < 15) {
    throw new Error('Deskripsi pengaduan minimal 15 karakter agar mudah ditindaklanjuti.');
  }
  if (!payload.fotoBukti) {
    throw new Error('Foto bukti kerusakan/kondisi wajib diunggah.');
  }

  const year = now.getFullYear();
  const id = generateNextTicketId(db.complaints, year);
  const isAnonymous = Boolean(payload.isAnonymous);
  const rawName = String(payload.reporterName || '').trim();
  const createdAt = now.toISOString();

  const complaint = {
    id,
    createdAt,
    dukuh,
    rtRw,
    kategori,
    projectId: String(payload.projectId || '').trim(),
    deskripsi,
    fotoBukti: payload.fotoBukti,
    isAnonymous,
    reporterDisplayName: isAnonymous
      ? 'Warga Anonim (Identitas Dilindungi)'
      : rawName || 'Warga Desa Parangjoro',
    reporterPrivateName: rawName || 'Tidak dicantumkan',
    reporterPhone: String(payload.reporterPhone || '').trim() || '-',
    reporterNik: String(payload.reporterNik || '').trim() || '-',
    status: 'Diterima',
    isVerified: false,
    kewenangan: '',
    tanggapanResmi: '',
    rencanaTindakLanjut: '',
    fotoPenyelesaian: null,
    firstResponseAt: null,
    closedAt: null,
    timeline: [
      {
        timestamp: createdAt,
        status: 'Diterima',
        actor: 'Sistem SIPARANG',
        note: 'Pengaduan warga diterima. Batas waktu respons awal adalah 7 hari kerja.',
      },
    ],
    isDemo: true,
  };

  return {
    db: { ...db, complaints: [complaint, ...db.complaints] },
    complaint,
  };
}

/**
 * Admin-only update of complaint verification, status, official response, follow-up plan, and proof photo.
 */
export function updateComplaintByAdmin(db, session, ticketId, updates, now = new Date()) {
  assertAdminRole(session);
  const idx = db.complaints.findIndex((c) => c.id === ticketId);
  if (idx === -1) {
    throw new Error(`Tiket ${ticketId} tidak ditemukan.`);
  }

  const prev = db.complaints[idx];
  const nextStatus = updates.status || prev.status;
  if (!COMPLAINT_STATUSES.includes(nextStatus)) {
    throw new Error('Status pengaduan tidak valid.');
  }

  const officialResponse =
    updates.tanggapanResmi !== undefined ? String(updates.tanggapanResmi).trim() : prev.tanggapanResmi;
  const followUpPlan =
    updates.rencanaTindakLanjut !== undefined
      ? String(updates.rencanaTindakLanjut).trim()
      : prev.rencanaTindakLanjut;
  const kewenangan =
    updates.kewenangan !== undefined ? String(updates.kewenangan).trim() : prev.kewenangan;
  const nextPhoto =
    updates.fotoPenyelesaian !== undefined ? updates.fotoPenyelesaian : prev.fotoPenyelesaian;

  if (nextStatus !== 'Diterima' && !kewenangan) {
    throw new Error('Tetapkan kategori kewenangan sebelum memverifikasi atau memproses tiket.');
  }
  if (nextStatus === 'Selesai' && !officialResponse) {
    throw new Error('Isi tanggapan resmi sebelum menutup tiket sebagai Selesai.');
  }

  const stamp = now.toISOString();
  const hasResponded = nextStatus !== 'Diterima' || Boolean(officialResponse);
  const firstResponseAt = prev.firstResponseAt || (hasResponded ? stamp : null);
  const closedAt = nextStatus === 'Selesai' ? prev.closedAt || stamp : null;

  const noteParts = [];
  if (updates.timelineNote && String(updates.timelineNote).trim()) {
    noteParts.push(String(updates.timelineNote).trim());
  } else {
    if (nextStatus !== prev.status) noteParts.push(`Status diubah ke ${nextStatus}.`);
    if (kewenangan && kewenangan !== prev.kewenangan) noteParts.push(`Kewenangan: ${kewenangan}.`);
    if (officialResponse && officialResponse !== prev.tanggapanResmi) {
      noteParts.push(`Tanggapan resmi diperbarui.`);
    }
    if (nextPhoto && nextPhoto !== prev.fotoPenyelesaian) {
      noteParts.push('Bukti foto penyelesaian diunggah.');
    }
  }

  const timelineEntry = {
    timestamp: stamp,
    status: nextStatus,
    actor: `${session.name} (${session.jabatan})`,
    note: noteParts.length ? noteParts.join(' ') : 'Pembaruan data tindak lanjut oleh operator.',
  };

  const updated = {
    ...prev,
    status: nextStatus,
    isVerified: updates.isVerified !== undefined ? Boolean(updates.isVerified) : nextStatus !== 'Diterima',
    kewenangan,
    tanggapanResmi: officialResponse,
    rencanaTindakLanjut: followUpPlan,
    fotoPenyelesaian: nextPhoto,
    firstResponseAt,
    closedAt,
    timeline: [...prev.timeline, timelineEntry],
  };

  const nextComplaints = [...db.complaints];
  nextComplaints[idx] = updated;
  return {
    db: { ...db, complaints: nextComplaints },
    complaint: updated,
  };
}

export function saveProjectByAdmin(db, session, projectData) {
  assertAdminRole(session);
  if (!String(projectData.nama || '').trim()) {
    throw new Error('Nama proyek wajib diisi.');
  }
  if (!DUKUH_LIST.includes(projectData.dukuh)) {
    throw new Error('Pilih dukuh proyek yang valid.');
  }

  const cleanRab = (projectData.rabItems || [])
    .filter((r) => String(r.uraian || '').trim())
    .map((r) => ({
      uraian: String(r.uraian).trim(),
      volume: String(r.volume || '-').trim(),
      jumlah: Math.max(0, Number(r.jumlah) || 0),
    }));

  const anggaran = Math.max(0, Number(projectData.anggaran) || 0);
  const realisasiKeuangan = Math.max(0, Number(projectData.realisasiKeuangan) || 0);
  const progresFisik = Math.min(100, Math.max(0, Number(projectData.progresFisik) || 0));

  if (projectData.id) {
    const exists = db.projects.some((p) => p.id === projectData.id);
    if (exists) {
      const nextProjects = db.projects.map((p) =>
        p.id === projectData.id
          ? {
              ...p,
              ...projectData,
              anggaran,
              realisasiKeuangan,
              progresFisik,
              rabItems: cleanRab,
              isDemo: true,
            }
          : p
      );
      return { ...db, projects: nextProjects };
    }
  }

  const tahun = Number(projectData.tahun) || new Date().getFullYear();
  const nextSeq = String(db.projects.length + 1).padStart(2, '0');
  const newProject = {
    ...projectData,
    id: `PRJ-${tahun}-${nextSeq}-${Date.now().toString().slice(-3)}`,
    tahun,
    anggaran,
    realisasiKeuangan,
    progresFisik,
    rabItems: cleanRab,
    isDemo: true,
  };
  return { ...db, projects: [newProject, ...db.projects] };
}

export function deleteProjectByAdmin(db, session, projectId) {
  assertAdminRole(session);
  return {
    ...db,
    projects: db.projects.filter((p) => p.id !== projectId),
  };
}

export function saveBudgetYearByAdmin(db, session, yearBudget) {
  assertAdminRole(session);
  const tahun = Number(yearBudget.tahun);
  if (!Number.isInteger(tahun) || tahun < 2020 || tahun > 2035) {
    throw new Error('Tahun anggaran tidak valid.');
  }

  const normalizeItems = (rows = []) =>
    rows
      .filter((r) => String(r.uraian || '').trim())
      .map((r, i) => ({
        id: r.id || `row-${tahun}-${i}-${Date.now()}`,
        uraian: String(r.uraian).trim(),
        anggaran: Math.max(0, Number(r.anggaran) || 0),
        realisasi: Math.max(0, Number(r.realisasi) || 0),
      }));

  const normalized = {
    tahun,
    isDemo: true,
    keterangan: yearBudget.keterangan || `DATA DEMO - Simulasi Ringkasan APBDes TA ${tahun}`,
    pendapatan: normalizeItems(yearBudget.pendapatan),
    belanja: normalizeItems(yearBudget.belanja),
    pembiayaan: normalizeItems(yearBudget.pembiayaan),
  };

  const exists = db.budgets.some((b) => b.tahun === tahun);
  const nextBudgets = exists
    ? db.budgets.map((b) => (b.tahun === tahun ? normalized : b))
    : [normalized, ...db.budgets].sort((a, b) => b.tahun - a.tahun);

  return { ...db, budgets: nextBudgets };
}

export function addDocumentByAdmin(db, session, docData) {
  assertAdminRole(session);
  if (!String(docData.judul || '').trim()) {
    throw new Error('Judul dokumen wajib diisi.');
  }
  const newDoc = {
    id: `DOC-${docData.tahun || 2026}-${Date.now().toString().slice(-4)}`,
    judul: String(docData.judul).trim(),
    kategori: docData.kategori,
    tahun: Number(docData.tahun) || new Date().getFullYear(),
    tanggalPublikasi: docData.tanggalPublikasi || new Date().toISOString().slice(0, 10),
    ukuranLabel: docData.ukuranLabel || 'PDF Simulasi (12 KB)',
    ringkasan: String(docData.ringkasan || '').trim(),
    projectId: docData.projectId || '',
    fileDataUrl: docData.fileDataUrl || null,
    fileName: docData.fileName || '',
    isDemo: true,
  };
  return { ...db, documents: [newDoc, ...db.documents] };
}

export function deleteDocumentByAdmin(db, session, docId) {
  assertAdminRole(session);
  return {
    ...db,
    documents: db.documents.filter((d) => d.id !== docId),
  };
}

/**
 * Compute monthly and yearly complaint KPI metrics using working-day response times.
 */
export function computeMonthlyMetrics(complaints, year, monthIndex, now = new Date()) {
  const yearNum = Number(year);
  const filtered = (complaints || []).filter((c) => {
    const d = new Date(c.createdAt);
    if (d.getFullYear() !== yearNum) return false;
    if (monthIndex === 'all') return true;
    return d.getMonth() === Number(monthIndex);
  });

  const totalMasuk = filtered.length;
  const selesai = filtered.filter((c) => c.status === 'Selesai').length;
  const belumSelesai = totalMasuk - selesai;

  const responded = filtered.filter((c) => Boolean(c.firstResponseAt));
  const avgResponseWorkingDays = responded.length
    ? Number(
        (
          responded.reduce(
            (sum, c) => sum + getEscalationInfo(c, now).workingDaysToResponse,
            0
          ) / responded.length
        ).toFixed(1)
      )
    : 0;

  const completionRate = totalMasuk ? Math.round((selesai / totalMasuk) * 100) : 0;
  const eskalasiCount = filtered.filter((c) => {
    const esc = getEscalationInfo(c, now);
    return esc.isEscalatedNow || esc.wasEscalated;
  }).length;

  const byCategory = COMPLAINT_CATEGORIES.map((kat) => ({
    label: kat,
    total: filtered.filter((c) => c.kategori === kat).length,
    selesai: filtered.filter((c) => c.kategori === kat && c.status === 'Selesai').length,
  }));

  const monthlySeries = Array.from({ length: 12 }, (_, m) => {
    const items = (complaints || []).filter((c) => {
      const d = new Date(c.createdAt);
      return d.getFullYear() === yearNum && d.getMonth() === m;
    });
    return {
      monthIndex: m,
      masuk: items.length,
      selesai: items.filter((c) => c.status === 'Selesai').length,
      eskalasi: items.filter((c) => {
        const esc = getEscalationInfo(c, now);
        return esc.isEscalatedNow || esc.wasEscalated;
      }).length,
    };
  });

  return {
    totalMasuk,
    selesai,
    belumSelesai,
    avgResponseWorkingDays,
    completionRate,
    eskalasiCount,
    byCategory,
    monthlySeries,
    items: filtered,
  };
}
