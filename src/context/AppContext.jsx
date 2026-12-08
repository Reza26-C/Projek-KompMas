import React, { createContext, useCallback, useContext, useState } from 'react';
import {
  verifyCredentials,
  verifySimulatedOtp,
} from '../services/authService.js';
import {
  addDocumentByAdmin,
  createComplaint,
  deleteDocumentByAdmin,
  deleteProjectByAdmin,
  saveBudgetYearByAdmin,
  saveProjectByAdmin,
  updateComplaintByAdmin,
} from '../services/dataService.js';
import {
  clearSession,
  loadDb,
  loadSession,
  resetDb,
  saveDb,
  saveSession,
} from '../services/storage.js';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [db, setDb] = useState(() => loadDb());
  const [session, setSession] = useState(() => loadSession());
  const [toasts, setToasts] = useState([]);

  const notify = useCallback((message, type = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const commitDb = useCallback(
    (nextDb) => {
      const saved = saveDb(nextDb);
      setDb(saved);
      return saved;
    },
    []
  );

  const submitComplaint = useCallback(
    (payload) => {
      const result = createComplaint(db, payload);
      commitDb(result.db);
      notify(`Pengaduan berhasil dikirim dengan nomor tiket ${result.complaint.id}.`, 'success');
      return result.complaint;
    },
    [db, commitDb, notify]
  );

  const updateComplaint = useCallback(
    (ticketId, updates) => {
      const result = updateComplaintByAdmin(db, session, ticketId, updates);
      commitDb(result.db);
      notify(`Tiket ${ticketId} berhasil diperbarui (${result.complaint.status}).`, 'success');
      return result.complaint;
    },
    [db, session, commitDb, notify]
  );

  const saveProject = useCallback(
    (projectData) => {
      const nextDb = saveProjectByAdmin(db, session, projectData);
      commitDb(nextDb);
      notify('Data proyek berhasil disimpan (DATA DEMO).', 'success');
    },
    [db, session, commitDb, notify]
  );

  const deleteProject = useCallback(
    (projectId) => {
      const nextDb = deleteProjectByAdmin(db, session, projectId);
      commitDb(nextDb);
      notify('Proyek berhasil dihapus.', 'success');
    },
    [db, session, commitDb, notify]
  );

  const saveBudgetYear = useCallback(
    (yearData) => {
      const nextDb = saveBudgetYearByAdmin(db, session, yearData);
      commitDb(nextDb);
      notify(`Data APBDes tahun ${yearData.tahun} berhasil disimpan (DATA DEMO).`, 'success');
    },
    [db, session, commitDb, notify]
  );

  const addDocument = useCallback(
    (docData) => {
      const nextDb = addDocumentByAdmin(db, session, docData);
      commitDb(nextDb);
      notify('Dokumen PDF publik berhasil ditambahkan ke arsip.', 'success');
    },
    [db, session, commitDb, notify]
  );

  const deleteDocument = useCallback(
    (docId) => {
      const nextDb = deleteDocumentByAdmin(db, session, docId);
      commitDb(nextDb);
      notify('Dokumen berhasil dihapus dari arsip.', 'success');
    },
    [db, session, commitDb, notify]
  );

  const resetDemoData = useCallback(() => {
    const fresh = resetDb();
    setDb(fresh);
    notify('Seluruh data demo dikembalikan ke kondisi awal.', 'info');
  }, [notify]);

  const loginStep1 = useCallback((username, password) => {
    const res = verifyCredentials(username, password);
    if (res.ok && !res.requires2FA && res.session) {
      saveSession(res.session);
      setSession(res.session);
      notify(`Selamat datang, ${res.session.name}.`, 'success');
    }
    return res;
  }, [notify]);

  const loginStep2Otp = useCallback((username, otp) => {
    const res = verifySimulatedOtp(username, otp);
    if (res.ok && res.session) {
      saveSession(res.session);
      setSession(res.session);
      notify(`Verifikasi 2 langkah berhasil. Selamat datang, ${res.session.name}.`, 'success');
    }
    return res;
  }, [notify]);

  const logout = useCallback(() => {
    clearSession();
    setSession(null);
    notify('Anda telah keluar dari sesi panel.', 'info');
  }, [notify]);

  return (
    <AppContext.Provider
      value={{
        db,
        session,
        toasts,
        notify,
        dismissToast,
        submitComplaint,
        updateComplaint,
        saveProject,
        deleteProject,
        saveBudgetYear,
        addDocument,
        deleteDocument,
        resetDemoData,
        loginStep1,
        loginStep2Otp,
        logout,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp harus digunakan di dalam AppProvider.');
  return ctx;
}
