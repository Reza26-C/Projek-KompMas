import React from 'react';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { ToastContainer } from './components/ToastContainer.jsx';
import { AppProvider } from './context/AppContext.jsx';
import { AdminLayout } from './layouts/AdminLayout.jsx';
import { OversightLayout } from './layouts/OversightLayout.jsx';
import { PublicLayout } from './layouts/PublicLayout.jsx';
import { AdminBudgetPage } from './pages/admin/AdminBudgetPage.jsx';
import { AdminComplaintsPage } from './pages/admin/AdminComplaintsPage.jsx';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage.jsx';
import { AdminDocumentsPage } from './pages/admin/AdminDocumentsPage.jsx';
import { AdminProjectsPage } from './pages/admin/AdminProjectsPage.jsx';
import { AdminReportPage } from './pages/admin/AdminReportPage.jsx';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage.jsx';
import { ApbdesPage } from './pages/ApbdesPage.jsx';
import { ComplaintFormPage } from './pages/ComplaintFormPage.jsx';
import { LandingPage } from './pages/LandingPage.jsx';
import { LoginPage } from './pages/LoginPage.jsx';
import { OversightDashboardPage } from './pages/oversight/OversightDashboardPage.jsx';
import { TrackTicketPage } from './pages/TrackTicketPage.jsx';

function NotFoundPage() {
  return (
    <section className="page-section">
      <div className="container" style={{ textAlign: 'center', maxWidth: 520 }}>
        <div className="card">
          <h1 className="page-title">Halaman Tidak Ditemukan</h1>
          <p className="page-subtitle" style={{ marginBottom: 16 }}>
            Tautan yang Anda buka tidak tersedia pada portal SIPARANG.
          </p>
          <Link to="/" className="btn btn-primary">
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    </section>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/" element={<LandingPage />} />
            <Route path="/apbdes" element={<ApbdesPage />} />
            <Route path="/pengaduan/baru" element={<ComplaintFormPage />} />
            <Route path="/lacak" element={<TrackTicketPage />} />
            <Route path="/login" element={<LoginPage />} />
          </Route>

          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboardPage />} />
            <Route path="pengaduan" element={<AdminComplaintsPage />} />
            <Route path="verifikasi" element={<AdminComplaintsPage verificationOnly />} />
            <Route path="proyek" element={<AdminProjectsPage />} />
            <Route path="apbdes" element={<AdminBudgetPage />} />
            <Route path="dokumen" element={<AdminDocumentsPage />} />
            <Route path="laporan" element={<AdminReportPage />} />
            <Route path="pengaturan" element={<AdminSettingsPage />} />
          </Route>

          <Route path="/pengawas" element={<OversightLayout />}>
            <Route index element={<OversightDashboardPage />} />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
        <ToastContainer />
      </BrowserRouter>
    </AppProvider>
  );
}
