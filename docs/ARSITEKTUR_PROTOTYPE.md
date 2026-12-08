# Arsitektur Prototype SIPARANG

Dokumen ini merangkum pemetaan kebutuhan dari `Proposal KompMas.docx` ke modul kode pada prototype SIPARANG Desa Parangjoro.

## Struktur Folder

- `src/assets/` — Logo SVG SIPARANG (`SiparangLogo.jsx`) dan ilustrasi gambar demo (`demoPhotos.js`).
- `src/components/` — Komponen UI bersama: badge status, label `DATA DEMO`, grafik batang, modal konfirmasi, linimasa aduan, detail proyek, laporan bulanan, dan toast.
- `src/context/` — `AppContext.jsx` sebagai pusat state reaktif aplikasi yang tersinkron ke `localStorage`.
- `src/data/` — `seedData.js` berisi data simulasi APBDes (2024–2026), proyek 5 dukuh, dokumen PDF, tiket pengaduan multi-bulan, serta akun demo.
- `src/layouts/` — `PublicLayout.jsx`, `AdminLayout.jsx` (guard RBAC admin), dan `OversightLayout.jsx` (guard RBAC BPD read-only).
- `src/pages/` — Halaman publik (`LandingPage`, `ApbdesPage`, `ComplaintFormPage`, `TrackTicketPage`, `LoginPage`), panel admin (`src/pages/admin/*`), dan dasbor pengawas (`src/pages/oversight/*`).
- `src/services/` — Layer data dan autentikasi terpisah (`storage.js`, `authService.js`, `dataService.js`) agar mudah diganti dengan REST/GraphQL API backend di tahap production.
- `src/utils/` — Perhitungan hari kerja & eskalasi (`workingDays.js`), formatter & kompresi media (`formatters.js`), serta generator PDF lokal (`pdfGenerator.js`).
- `tests/` — Pengujian unit logika bisnis inti menggunakan `node --test`.

## Matriks Keamanan & Simulasi Prototype

| Prinsip di Proposal | Implementasi di Prototype | Status di Production Nanti |
|---|---|---|
| Privasi Pelapor (UU PDP) | `sanitizeComplaintForPublic` menghapus HP/NIK dan menyamarkan nama bila opsi anonim dipilih | Penegakan proyeksi field dilakukan di API server |
| Role-Based Access Control | Route layout guard + `assertAdminRole` pada setiap mutasi di `dataService.js` | Verifikasi JWT / sesi terenkripsi di backend |
| Autentikasi Dua Langkah (2FA) | Langkah OTP simulasi (`123456`) setelah login kredensial akun Admin | TOTP / OTP gateway resmi di backend |
| Penyimpanan & Backup | `localStorage` browser (`siparang_prototype_db_v1`) | Basis data relasional (PostgreSQL) + backup otomatis terjadwal + HTTPS/SSL |
