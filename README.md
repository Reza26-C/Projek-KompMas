# SIPARANG — Sistem Informasi Pengaduan Warga dan Transparansi Anggaran Desa Parangjoro

Prototype aplikasi web responsif **SIPARANG** untuk **Desa Parangjoro, Kecamatan Grogol, Kabupaten Sukoharjo, Jawa Tengah**, disusun berdasarkan dokumen `Proposal KompMas.docx`.

> **Peringatan Penting:** Aplikasi ini adalah **prototype interaktif berbasis frontend + `localStorage`**. Seluruh angka APBDes, rincian RAB, dokumen PDF contoh, foto ilustrasi, dan tiket aduan awal diberi label **`DATA DEMO` / `DATA DUMMY`** dan **bukan** data keuangan resmi Pemerintah Desa Parangjoro.

---

## Tujuan Aplikasi (Sesuai Proposal)

1. Mempermudah warga menyampaikan pengaduan infrastruktur (jalan, drainase) dan layanan desa dengan foto serta nomor tiket unik.
2. Memberikan kepastian pelacakan status (`Diterima`, `Diverifikasi`, `Dikerjakan/Diteruskan`, `Selesai`) beserta **eskalasi otomatis** ke BPD & Kecamatan jika tidak ditanggapi dalam **7 hari kerja**.
3. Membuka informasi APBDes (pendapatan, belanja, pembiayaan), rincian RAB proyek per dukuh, laporan realisasi, jadwal masa pemeliharaan, dan arsip dokumen PDF yang sebelumnya hanya tersedia fisik di kantor desa.
4. Membantu Admin/Operator Desa memverifikasi aduan, menulis tanggapan resmi & rencana tindak lanjut, mengunggah bukti foto penyelesaian, serta mempublikasikan anggaran dan proyek.
5. Memberikan akses **read-only** kepada Pengawas Independen (**BPD**) untuk mengaudit ketepatan waktu respons, daftar tiket eskalasi, transparansi anggaran, dan laporan kinerja layanan bulanan (indikator PPID & Desa Anti Korupsi).

---

## Teknologi yang Digunakan & Alasan Pemilihan

- **React 19 + Vite 6**: Ringan, cepat dijalankan lokal, modular (`components`, `pages`, `layouts`, `services`, `data`), lisensi MIT (open-source tanpa biaya).
- **React Router DOM 7**: Routing penuh untuk area publik, panel admin (8 menu sidebar), dan panel pengawas BPD.
- **Lucide React**: Ikon sederhana dan konsisten.
- **CSS Murni (`src/styles/global.css`)**: Tanpa ketergantungan framework eksternal berat; responsif untuk desktop, tablet, dan smartphone.
- **Pure JS PDF Generator (`src/utils/pdfGenerator.js`) & `localStorage`**: Menghemat dependensi sambil tetap menghasilkan berkas `.pdf` valid yang bisa diunduh dan menyinkronkan data antarperan secara lokal.

---

## Cara Instalasi & Menjalankan Secara Lokal

Prasyarat: **Node.js** (disarankan v18+) dan `npm`.

```bash
cd siparang
npm install
npm run dev
```

Buka URL lokal yang tampil di terminal (umumnya `http://localhost:5173`).

> **Catatan Windows PowerShell:** Jika eksekusi `npm.ps1` diblokir oleh kebijakan ExecutionPolicy Windows, jalankan perintah menggunakan `npm.cmd`:
> - `npm.cmd install`
> - `npm.cmd run dev`
> - `npm.cmd run build`
> - `npm.cmd test`

---

## Akun Demo untuk Pengujian Tiap Peran

Warga umum **tidak perlu login** untuk melihat APBDes, proyek, dokumen PDF, mengirim pengaduan, maupun melacak tiket. Untuk peran pengelola dan pengawas, gunakan halaman **Login Admin / BPD** (`/login`):

| Peran | Nama Pengguna | Kata Sandi | Verifikasi 2FA Simulasi | Hak Akses |
|---|---|---|---|---|
| **Admin / Operator Desa** | `admin.operator` | `siparang2026` | Wajib OTP simulasi: `123456` | Penuh (Verifikasi aduan, edit APBDes/proyek, arsip PDF) |
| **Sekretaris Desa (Admin)** | `sekdes.parangjoro` | `sekdes2026` | Wajib OTP simulasi: `123456` | Penuh (Penanggung jawab operasional) |
| **Pengawas Desa / BPD** | `bpd.pengawas` | `bpd2026` | Tidak diperlukan | **Read-Only** (Pantau aduan, eskalasi, anggaran, laporan bulanan) |

---

## Fitur yang Sudah Berjalan pada Prototype

- **Public Landing Page (`/`)**: Identitas Desa Parangjoro, ringkasan APBDes/proyek/aduan, cek tiket cepat, tombol aksi utama.
- **Dashboard Transparansi APBDes (`/apbdes`)**: Filter tahun anggaran (2024–2026 `DATA DUMMY`), grafik batang pendapatan/belanja/pembiayaan & belanja per bidang, filter proyek berdasarkan 5 dukuh (`Parangjoro`, `Singkil`, `Badran Menur`, `Badran Singkil`, `Banjarmlati`), modal detail RAB/realisasi/pemeliharaan, serta unduh PDF untuk 4 kategori dokumen.
- **Formulir Pengaduan Warga (`/pengaduan/baru`)**: Validasi field wajib, validasi tipe & kompresi file gambar dengan preview, opsi anonim di publik (sesuai UU PDP), penerbitan nomor tiket berurut (`ADU-2026-XXX`) dengan tombol salin.
- **Halaman Lacak Tiket (`/lacak`)**: Pencarian tiket, contoh tiket demo cepat, linimasa 4 tahap, tanggapan resmi, bukti foto penyelesaian, serta deteksi **ESKALASI** otomatis dengan perhitungan **hari kerja** (melewati Sabtu, Minggu, dan daftar hari libur nasional).
- **Panel Admin (`/admin`)**: Sidebar 8 menu lengkap (`Dashboard`, `Pengaduan Masuk`, `Verifikasi Pengaduan`, `Manajemen Proyek`, `Manajemen APBDes`, `Arsip Dokumen`, `Laporan Kinerja`, `Pengaturan Akun`), alur verifikasi hingga unggah bukti foto selesai, CRUD APBDes/Proyek/Dokumen dengan konfirmasi hapus, dan reset data demo.
- **Dashboard Pengawas BPD (`/pengawas`)**: Tampilan ketat read-only untuk memantau seluruh aduan, tiket eskalasi >7 hari kerja, waktu respons admin, publikasi APBDes/RAB, serta laporan kinerja bulanan.
- **Laporan Kinerja Bulanan**: Filter bulan & tahun, 6 metrik KPI, grafik statistik, tabel rekap, dan ekspor CSV.

---

## Batasan Prototype & Fitur Tanpa Backend

Prototype ini sengaja berfokus pada alur fungsional dan UI/UX di sisi klien. Hal berikut **belum** menggunakan server/backend production:

1. **Basis Data & Sinkronisasi Lintas Perangkat**: Data disimpan di `localStorage` per browser, sehingga pengaduan yang dibuat di satu perangkat belum tersinkronisasi ke perangkat lain sebelum ada API backend + database (mis. PostgreSQL).
2. **Keamanan & Autentikasi Production**:
   - Login, kata sandi demo, dan RBAC masih disimulasikan di browser (bukan server session/JWT).
   - Verifikasi 2 langkah (2FA) menggunakan kode statis `123456` (simulasi UI), belum terhubung ke aplikasi Authenticator (TOTP) atau gateway OTP.
   - Enkripsi SSL/HTTPS, hashing kata sandi (Argon2/bcrypt), proteksi upload file di server, dan backup database otomatis memerlukan backend dan hosting resmi `.desa.id`.
3. **Daftar Hari Libur Nasional**: Menggunakan daftar statis tahun 2026 di `src/utils/workingDays.js` (ditandai `shortcut:`).
4. **Dokumen PDF Bawaan**: Berkas PDF contoh dibangkitkan secara lokal oleh `src/utils/pdfGenerator.js` sebagai dokumen simulasi, bukan Perdes resmi bertanda tangan elektronik.

---

## Dokumentasi Tambahan

Lihat rincian pemetaan modul dan arsitektur pada [docs/ARSITEKTUR_PROTOTYPE.md](docs/ARSITEKTUR_PROTOTYPE.md).
