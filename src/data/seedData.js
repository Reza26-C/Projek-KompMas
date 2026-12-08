import {
  DEMO_PHOTO_DRAINAGE,
  DEMO_PHOTO_ROAD_DAMAGED,
  DEMO_PHOTO_ROAD_FIXED,
  DEMO_PHOTO_SERVICE,
} from '../assets/demoPhotos.js';
import { addWorkingDays, subtractWorkingDays } from '../utils/workingDays.js';

export const VILLAGE_INFO = {
  nama: 'Desa Parangjoro',
  kecamatan: 'Kecamatan Grogol',
  kabupaten: 'Kabupaten Sukoharjo',
  provinsi: 'Jawa Tengah',
  alamatKantor: 'Jl. Raya Telukan-Cuplik Km 2.5, Dukuh Singkil RT 003/RW 008, Desa Parangjoro',
  luasWilayah: '499,91 hektare',
  situsResmiKonsep: 'parangjoro-sukoharjo.desa.id',
};

// shortcut: static demo accounts in client code; replace with server-verified accounts + hashed passwords in production
export const DEMO_ACCOUNTS = [
  {
    username: 'admin.operator',
    password: 'siparang2026',
    role: 'admin',
    name: 'Budi Santoso',
    jabatan: 'Kaur Perencanaan & Operator Desa',
    requires2FA: true,
    demoOtp: '123456',
  },
  {
    username: 'sekdes.parangjoro',
    password: 'sekdes2026',
    role: 'admin',
    name: 'Siti Rahayu',
    jabatan: 'Sekretaris Desa (Penanggung Jawab)',
    requires2FA: true,
    demoOtp: '123456',
  },
  {
    username: 'bpd.pengawas',
    password: 'bpd2026',
    role: 'bpd',
    name: 'H. Slamet Widodo',
    jabatan: 'Pengawas Independen BPD Parangjoro',
    requires2FA: false,
    demoOtp: '',
  },
];

function shiftMonthDate(baseDate, monthOffset, dayOfMonth = 10) {
  const d = new Date(baseDate.getFullYear(), baseDate.getMonth() + monthOffset, dayOfMonth, 9, 30, 0);
  if (d > baseDate) {
    return new Date(baseDate.getTime() - 24 * 60 * 60 * 1000);
  }
  return d;
}

/**
 * Create a connected, self-consistent demo dataset tagged DATA DEMO.
 * Uses dates relative to `now` so escalation (>7 working days) and monthly reports work anytime.
 */
export function createInitialSeedData(now = new Date()) {
  const escCreated = subtractWorkingDays(now, 10);
  const freshCreated = subtractWorkingDays(now, 2);
  const verCreated = subtractWorkingDays(now, 5);
  const verResponded = addWorkingDays(verCreated, 2);
  const progCreated = subtractWorkingDays(now, 6);
  const progResponded = addWorkingDays(progCreated, 3);
  const doneCreated = subtractWorkingDays(now, 9);
  const doneResponded = addWorkingDays(doneCreated, 1);
  const doneClosed = addWorkingDays(doneCreated, 4);

  const prevMonth1 = shiftMonthDate(now, -1, 8);
  const prevMonth1Late = shiftMonthDate(now, -1, 4);
  const prevMonth2 = shiftMonthDate(now, -2, 12);

  return {
    isDemoDataset: true,
    lastUpdatedAt: now.toISOString(),
    budgets: [
      {
        tahun: 2026,
        isDemo: true,
        keterangan: 'DATA DEMO - Simulasi Ringkasan APBDes Tahun Anggaran 2026',
        pendapatan: [
          { id: 'p26-1', uraian: 'Dana Desa (DD) - Simulasi', anggaran: 1120000000, realisasi: 960000000 },
          { id: 'p26-2', uraian: 'Alokasi Dana Desa (ADD) - Simulasi', anggaran: 540000000, realisasi: 495000000 },
          { id: 'p26-3', uraian: 'Pendapatan Asli Desa (PADes) - Simulasi', anggaran: 185000000, realisasi: 162000000 },
          { id: 'p26-4', uraian: 'Bagi Hasil Pajak & Retribusi - Simulasi', anggaran: 115000000, realisasi: 98000000 },
        ],
        belanja: [
          { id: 'b26-1', uraian: 'Penyelenggaraan Pemerintahan Desa (termasuk Tata Praja Digital)', anggaran: 580000000, realisasi: 505000000 },
          { id: 'b26-2', uraian: 'Pelaksanaan Pembangunan Desa (Jalan, Drainase, Sarpras)', anggaran: 960000000, realisasi: 810000000 },
          { id: 'b26-3', uraian: 'Pembinaan Kemasyarakatan Desa', anggaran: 195000000, realisasi: 165000000 },
          { id: 'b26-4', uraian: 'Pemberdayaan Masyarakat Desa', anggaran: 165000000, realisasi: 140000000 },
          { id: 'b26-5', uraian: 'Penanggulangan Bencana, Darurat & Mendesak', anggaran: 90000000, realisasi: 65000000 },
        ],
        pembiayaan: [
          { id: 'f26-1', uraian: 'Penerimaan Pembiayaan (SiLPA Tahun Sebelumnya) - Simulasi', anggaran: 75000000, realisasi: 75000000 },
          { id: 'f26-2', uraian: 'Pengeluaran Pembiayaan (Penyertaan Modal BUMDes) - Simulasi', anggaran: 45000000, realisasi: 45000000 },
        ],
      },
      {
        tahun: 2025,
        isDemo: true,
        keterangan: 'DATA DEMO - Simulasi Ringkasan APBDes Tahun Anggaran 2025',
        pendapatan: [
          { id: 'p25-1', uraian: 'Dana Desa (DD) - Simulasi', anggaran: 1080000000, realisasi: 1080000000 },
          { id: 'p25-2', uraian: 'Alokasi Dana Desa (ADD) - Simulasi', anggaran: 510000000, realisasi: 502000000 },
          { id: 'p25-3', uraian: 'Pendapatan Asli Desa (PADes) - Simulasi', anggaran: 165000000, realisasi: 158000000 },
        ],
        belanja: [
          { id: 'b25-1', uraian: 'Penyelenggaraan Pemerintahan Desa', anggaran: 540000000, realisasi: 528000000 },
          { id: 'b25-2', uraian: 'Pelaksanaan Pembangunan Desa', anggaran: 895000000, realisasi: 870000000 },
          { id: 'b25-3', uraian: 'Pembinaan & Pemberdayaan Masyarakat', anggaran: 320000000, realisasi: 302000000 },
        ],
        pembiayaan: [
          { id: 'f25-1', uraian: 'Penerimaan Pembiayaan (SiLPA) - Simulasi', anggaran: 60000000, realisasi: 60000000 },
          { id: 'f25-2', uraian: 'Pengeluaran Pembiayaan - Simulasi', anggaran: 40000000, realisasi: 40000000 },
        ],
      },
      {
        tahun: 2024,
        isDemo: true,
        keterangan: 'DATA DEMO - Simulasi Ringkasan APBDes Tahun Anggaran 2024',
        pendapatan: [
          { id: 'p24-1', uraian: 'Dana Desa & Transfer - Simulasi', anggaran: 1520000000, realisasi: 1505000000 },
          { id: 'p24-2', uraian: 'PADes & Lain-lain - Simulasi', anggaran: 145000000, realisasi: 140000000 },
        ],
        belanja: [
          { id: 'b24-1', uraian: 'Operasional Pemerintahan & Layanan', anggaran: 510000000, realisasi: 498000000 },
          { id: 'b24-2', uraian: 'Pembangunan Infrastruktur Desa', anggaran: 1120000000, realisasi: 1095000000 },
        ],
        pembiayaan: [
          { id: 'f24-1', uraian: 'SiLPA Tahun Sebelumnya - Simulasi', anggaran: 50000000, realisasi: 50000000 },
        ],
      },
    ],

    projects: [
      {
        id: 'PRJ-2026-01',
        nama: 'Peningkatan Jalan Cor Beton RT 02/RW 02 (Contoh Kasus Proposal)',
        dukuh: 'Parangjoro',
        lokasi: 'RT 02 / RW 02, Dukuh Parangjoro',
        tahun: 2026,
        kategori: 'Jalan',
        anggaran: 285000000,
        realisasiKeuangan: 278500000,
        progresFisik: 100,
        status: 'Masa Pemeliharaan',
        pelaksana: 'TPK Desa Parangjoro',
        pemeliharaan: {
          mulai: '2026-08-15',
          selesai: '2027-02-15',
          penanggungJawab: 'Tim Pelaksana Kegiatan (TPK) Desa Parangjoro',
          catatan: 'Masa pemeliharaan 6 bulan pasca peresmian; perbaikan permukaan berdebu dipantau melalui tiket warga.',
        },
        laporanRealisasi:
          'DATA DEMO: Pengecoran selesai 100% panjang 240m x lebar 3,5m. Saat ini berstatus masa pemeliharaan dan tindak lanjut evaluasi kualitas permukaan.',
        rabItems: [
          { uraian: 'Pekerjaan Persiapan & Pemadatan Sub-base', volume: '240 m', jumlah: 42000000 },
          { uraian: 'Beton Ready Mix Mutu K-250 + Plastik Cor', volume: '126 m3', jumlah: 189000000 },
          { uraian: 'Bekisting, Wiremesh & Tenaga Kerja', volume: '1 paket', jumlah: 46000000 },
          { uraian: 'Papan Proyek & Administrasi TPK', volume: '1 paket', jumlah: 8000000 },
        ],
        isDemo: true,
      },
      {
        id: 'PRJ-2026-02',
        nama: 'Normalisasi & Betonisasi Drainase Jl. Telukan-Cuplik',
        dukuh: 'Singkil',
        lokasi: 'RT 03 / RW 08, Dukuh Singkil',
        tahun: 2026,
        kategori: 'Drainase',
        anggaran: 175000000,
        realisasiKeuangan: 142000000,
        progresFisik: 80,
        status: 'Berjalan',
        pelaksana: 'TPK Wilayah Singkil',
        pemeliharaan: {
          mulai: '2026-12-01',
          selesai: '2027-06-01',
          penanggungJawab: 'Kaur Pembangunan & TPK Singkil',
          catatan: 'Masa pemeliharaan dimulai setelah serah terima 100%.',
        },
        laporanRealisasi:
          'DATA DEMO: Pemasangan U-Ditch tahap II sepanjang 180 meter dari target 225 meter.',
        rabItems: [
          { uraian: 'Galian Saluran & Pengangkutan Sedimen', volume: '225 m', jumlah: 34000000 },
          { uraian: 'Pengadaan & Pemasangan U-Ditch 50x60', volume: '188 unit', jumlah: 118000000 },
          { uraian: 'Penutup Bak Kontrol & Finishing', volume: '12 titik', jumlah: 23000000 },
        ],
        isDemo: true,
      },
      {
        id: 'PRJ-2026-03',
        nama: 'Pembangunan Talud Penahan Saluran Irigasi Lingkungan',
        dukuh: 'Badran Singkil',
        lokasi: 'RT 04 / RW 05, Dukuh Badran Singkil',
        tahun: 2026,
        kategori: 'Drainase',
        anggaran: 148000000,
        realisasiKeuangan: 95000000,
        progresFisik: 65,
        status: 'Berjalan',
        pelaksana: 'TPK Badran Singkil',
        pemeliharaan: {
          mulai: '2026-12-15',
          selesai: '2027-06-15',
          penanggungJawab: 'TPK Badran Singkil',
          catatan: 'Monitoring pasangan batu belah pada sisi utara.',
        },
        laporanRealisasi: 'DATA DEMO: Pondasi pasangan batu kali selesai 65%, lanjut plesteran siar.',
        rabItems: [
          { uraian: 'Batu Belah, Pasir & Semen', volume: '1 paket', jumlah: 96000000 },
          { uraian: 'Upah Pekerja & Tukang Batu', volume: '1 paket', jumlah: 45000000 },
          { uraian: 'Dokumentasi & Pelaporan TPK', volume: '1 paket', jumlah: 7000000 },
        ],
        isDemo: true,
      },
      {
        id: 'PRJ-2026-04',
        nama: 'Perbaikan Jalan Paving Akses Lahan Pertanian',
        dukuh: 'Badran Menur',
        lokasi: 'RT 01 / RW 04, Dukuh Badran Menur',
        tahun: 2026,
        kategori: 'Jalan',
        anggaran: 162000000,
        realisasiKeuangan: 160000000,
        progresFisik: 100,
        status: 'Selesai',
        pelaksana: 'TPK Badran Menur',
        pemeliharaan: {
          mulai: '2026-09-10',
          selesai: '2027-03-10',
          penanggungJawab: 'TPK & Ketua RT 01/RW 04',
          catatan: 'Evaluasi kepadatan kanstin setiap 2 bulan.',
        },
        laporanRealisasi: 'DATA DEMO: Pemasangan paving K-300 seluas 540 m2 telah selesai dan digunakan warga.',
        rabItems: [
          { uraian: 'Paving Block Mutu K-300 + Abu Batu', volume: '540 m2', jumlah: 112000000 },
          { uraian: 'Kanstin Pengunci Tepi Jalan', volume: '360 m', jumlah: 32000000 },
          { uraian: 'Upah Pemasangan & Pemadatan Stamper', volume: '1 paket', jumlah: 18000000 },
        ],
        isDemo: true,
      },
      {
        id: 'PRJ-2026-05',
        nama: 'Rehabilitasi Ruang Pelayanan Posyandu & Papan Informasi Warga',
        dukuh: 'Banjarmlati',
        lokasi: 'RT 02 / RW 06, Dukuh Banjarmlati',
        tahun: 2026,
        kategori: 'Layanan',
        anggaran: 88000000,
        realisasiKeuangan: 86500000,
        progresFisik: 100,
        status: 'Selesai',
        pelaksana: 'TPK & Kader Posyandu Banjarmlati',
        pemeliharaan: {
          mulai: '2026-10-01',
          selesai: '2027-04-01',
          penanggungJawab: 'Kasi Kesejahteraan Desa',
          catatan: 'Pemeliharaan atap, pengecatan ulang, dan papan informasi.',
        },
        laporanRealisasi: 'DATA DEMO: Renovasi atap baja ringan dan fasilitas ruang tunggu selesai 100%.',
        rabItems: [
          { uraian: 'Rangka Atap Baja Ringan & Genteng Metal', volume: '64 m2', jumlah: 46000000 },
          { uraian: 'Keramik Lantai, Cat & Papan Informasi', volume: '1 paket', jumlah: 27000000 },
          { uraian: 'Upah Tukang & Perlengkapan', volume: '1 paket', jumlah: 15000000 },
        ],
        isDemo: true,
      },
    ],

    documents: [
      {
        id: 'DOC-2026-01',
        judul: 'Perdes APBDes Desa Parangjoro TA 2026 (DATA DEMO)',
        kategori: 'Perdes APBDes',
        tahun: 2026,
        tanggalPublikasi: '2026-01-18',
        ukuranLabel: 'PDF Simulasi (14 KB)',
        ringkasan:
          'Dokumen contoh Peraturan Desa tentang APBDes Tahun Anggaran 2026 untuk simulasi keterbukaan informasi daring (menggantikan status sebelumnya yang hanya tersedia fisik di kantor desa).',
        projectId: '',
        fileDataUrl: null,
        isDemo: true,
      },
      {
        id: 'DOC-2026-02',
        judul: 'RKPDes Desa Parangjoro Tahun 2026 (DATA DEMO)',
        kategori: 'RKPDes',
        tahun: 2026,
        tanggalPublikasi: '2026-01-20',
        ukuranLabel: 'PDF Simulasi (12 KB)',
        ringkasan:
          'Dokumen contoh Rencana Kerja Pemerintah Desa Tahun 2026 yang memuat prioritas pembangunan jalan, drainase, dan digitalisasi tata kelola.',
        projectId: '',
        fileDataUrl: null,
        isDemo: true,
      },
      {
        id: 'DOC-2026-03',
        judul: 'Ringkasan RAB Proyek Jalan Cor Beton RT 02/RW 02 (DATA DEMO)',
        kategori: 'Ringkasan RAB per Proyek',
        tahun: 2026,
        tanggalPublikasi: '2026-07-02',
        ukuranLabel: 'PDF Simulasi (11 KB)',
        ringkasan:
          'Rincian contoh RAB peningkatan jalan cor beton di Dukuh Parangjoro RT 02/RW 02 lengkap dengan volume material dan komponen upah.',
        projectId: 'PRJ-2026-01',
        fileDataUrl: null,
        isDemo: true,
      },
      {
        id: 'DOC-2026-04',
        judul: 'Laporan Realisasi & Pertanggungjawaban APBDes Semester I 2026 (DATA DEMO)',
        kategori: 'Laporan Realisasi dan Pertanggungjawaban APBDes',
        tahun: 2026,
        tanggalPublikasi: '2026-07-25',
        ukuranLabel: 'PDF Simulasi (13 KB)',
        ringkasan:
          'Rekapitulasi simulasi realisasi pendapatan, belanja pembangunan, dan serapan anggaran semester I tahun 2026.',
        projectId: '',
        fileDataUrl: null,
        isDemo: true,
      },
      {
        id: 'DOC-2025-01',
        judul: 'Perdes APBDes Perubahan TA 2025 (DATA DEMO)',
        kategori: 'Perdes APBDes',
        tahun: 2025,
        tanggalPublikasi: '2025-09-12',
        ukuranLabel: 'PDF Simulasi (12 KB)',
        ringkasan: 'Arsip contoh Perdes APBDes Tahun Anggaran 2025 pada portal transparansi digital.',
        projectId: '',
        fileDataUrl: null,
        isDemo: true,
      },
      {
        id: 'DOC-2025-02',
        judul: 'Laporan Realisasi & Pertanggungjawaban APBDes TA 2025 (DATA DEMO)',
        kategori: 'Laporan Realisasi dan Pertanggungjawaban APBDes',
        tahun: 2025,
        tanggalPublikasi: '2026-01-10',
        ukuranLabel: 'PDF Simulasi (14 KB)',
        ringkasan: 'Laporan contoh realisasi anggaran penuh tahun 2025 beserta rincian SiLPA.',
        projectId: '',
        fileDataUrl: null,
        isDemo: true,
      },
    ],

    complaints: [
      {
        id: 'ADU-2026-001',
        createdAt: escCreated.toISOString(),
        dukuh: 'Parangjoro',
        rtRw: 'RT 02 / RW 02',
        kategori: 'Jalan',
        projectId: 'PRJ-2026-01',
        deskripsi:
          'Permukaan jalan cor beton baru mengelupas dan menimbulkan debu tebal saat dilalui kendaraan. Mohon pengecekan kualitas campuran dan perbaikan pada masa pemeliharaan.',
        fotoBukti: DEMO_PHOTO_ROAD_DAMAGED,
        isAnonymous: true,
        reporterDisplayName: 'Warga RT 02/RW 02 (Identitas Disembunyikan)',
        reporterPrivateName: 'Hendra Wijaya',
        reporterPhone: '0812-3456-7801',
        reporterNik: '3311092205880001',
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
            timestamp: escCreated.toISOString(),
            status: 'Diterima',
            actor: 'Sistem SIPARANG',
            note: 'Pengaduan diterima sistem. Batas waktu respons awal adalah 7 hari kerja.',
          },
        ],
        isDemo: true,
      },
      {
        id: 'ADU-2026-002',
        createdAt: freshCreated.toISOString(),
        dukuh: 'Singkil',
        rtRw: 'RT 03 / RW 08',
        kategori: 'Drainase',
        projectId: 'PRJ-2026-02',
        deskripsi:
          'Sisa galian proyek saluran drainase di depan gang menutup mulut gorong-gorong sehingga air hujan menggenang di tepi jalan.',
        fotoBukti: DEMO_PHOTO_DRAINAGE,
        isAnonymous: false,
        reporterDisplayName: 'Agus Setiawan',
        reporterPrivateName: 'Agus Setiawan',
        reporterPhone: '0856-2231-9910',
        reporterNik: '3311091103900004',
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
            timestamp: freshCreated.toISOString(),
            status: 'Diterima',
            actor: 'Sistem SIPARANG',
            note: 'Laporan warga masuk antrean verifikasi operator desa.',
          },
        ],
        isDemo: true,
      },
      {
        id: 'ADU-2026-003',
        createdAt: verCreated.toISOString(),
        dukuh: 'Badran Menur',
        rtRw: 'RT 01 / RW 04',
        kategori: 'Jalan',
        projectId: 'PRJ-2026-04',
        deskripsi:
          'Ada beberapa blok paving di tikungan utara yang amblas sekitar 5 cm setelah dilalui truk pengangkut gabah.',
        fotoBukti: DEMO_PHOTO_ROAD_DAMAGED,
        isAnonymous: false,
        reporterDisplayName: 'Sri Lestari',
        reporterPrivateName: 'Sri Lestari',
        reporterPhone: '0813-9012-4421',
        reporterNik: '3311094507850002',
        status: 'Diverifikasi',
        isVerified: true,
        kewenangan: 'Kewenangan Desa (TPK)',
        tanggapanResmi:
          'Laporan telah diverifikasi kelengkapan foto dan lokasi. Diteruskan ke TPK Badran Menur untuk penjadwalan perbaikan ulang.',
        rencanaTindakLanjut: 'Survei elevasi dan penambahan abu batu oleh TPK minggu ini.',
        fotoPenyelesaian: null,
        firstResponseAt: verResponded.toISOString(),
        closedAt: null,
        timeline: [
          {
            timestamp: verCreated.toISOString(),
            status: 'Diterima',
            actor: 'Sistem SIPARANG',
            note: 'Pengaduan diterima sistem.',
          },
          {
            timestamp: verResponded.toISOString(),
            status: 'Diverifikasi',
            actor: 'Budi Santoso (Operator Desa)',
            note: 'Bukti foto terverifikasi. Kewenangan: Kewenangan Desa (TPK).',
          },
        ],
        isDemo: true,
      },
      {
        id: 'ADU-2026-004',
        createdAt: progCreated.toISOString(),
        dukuh: 'Badran Singkil',
        rtRw: 'RT 04 / RW 05',
        kategori: 'Drainase',
        projectId: 'PRJ-2026-03',
        deskripsi:
          'Tanggul saluran di ujung selatan retak sepanjang 3 meter dan berpotensi longsor bila debit hujan tinggi.',
        fotoBukti: DEMO_PHOTO_DRAINAGE,
        isAnonymous: true,
        reporterDisplayName: 'Pelapor Anonim',
        reporterPrivateName: 'Karno',
        reporterPhone: '0819-7781-3002',
        reporterNik: '3311091401790003',
        status: 'Dikerjakan/Diteruskan',
        isVerified: true,
        kewenangan: 'Kewenangan Desa (TPK)',
        tanggapanResmi:
          'Tim TPK telah mengecek retakan di lapangan dan melakukan penguatan pasangan batu bertahap.',
        rencanaTindakLanjut:
          'Pemasangan cerucuk bambu dan pengisian spesi beton pada titik retak 3 meter.',
        fotoPenyelesaian: null,
        firstResponseAt: progResponded.toISOString(),
        closedAt: null,
        timeline: [
          {
            timestamp: progCreated.toISOString(),
            status: 'Diterima',
            actor: 'Sistem SIPARANG',
            note: 'Pengaduan masuk.',
          },
          {
            timestamp: addWorkingDays(progCreated, 1).toISOString(),
            status: 'Diverifikasi',
            actor: 'Budi Santoso (Operator Desa)',
            note: 'Terverifikasi sebagai prioritas pencegahan longsor saluran.',
          },
          {
            timestamp: progResponded.toISOString(),
            status: 'Dikerjakan/Diteruskan',
            actor: 'Budi Santoso (Operator Desa)',
            note: 'Pekerjaan perbaikan fisik dimulai bersama TPK Badran Singkil.',
          },
        ],
        isDemo: true,
      },
      {
        id: 'ADU-2026-005',
        createdAt: doneCreated.toISOString(),
        dukuh: 'Banjarmlati',
        rtRw: 'RT 02 / RW 06',
        kategori: 'Layanan',
        projectId: 'PRJ-2026-05',
        deskripsi:
          'Jadwal layanan surat keterangan domisili dan informasi arsip PPID di loket balai desa belum terpasang jelas di papan informasi.',
        fotoBukti: DEMO_PHOTO_SERVICE,
        isAnonymous: false,
        reporterDisplayName: 'Rina Marlina',
        reporterPrivateName: 'Rina Marlina',
        reporterPhone: '0877-3110-5509',
        reporterNik: '3311095209940001',
        status: 'Selesai',
        isVerified: true,
        kewenangan: 'Kewenangan Desa (Pelayanan)',
        tanggapanResmi:
          'Terima kasih atas masukannya. Papan informasi jadwal pelayanan PPID dan loket adminduk sudah dipasang kembali.',
        rencanaTindakLanjut: 'Pembaruan alur layanan dan publikasi di papan informasi desa.',
        fotoPenyelesaian: DEMO_PHOTO_ROAD_FIXED,
        firstResponseAt: doneResponded.toISOString(),
        closedAt: doneClosed.toISOString(),
        timeline: [
          {
            timestamp: doneCreated.toISOString(),
            status: 'Diterima',
            actor: 'Sistem SIPARANG',
            note: 'Pengaduan diterima sistem.',
          },
          {
            timestamp: doneResponded.toISOString(),
            status: 'Diverifikasi',
            actor: 'Siti Rahayu (Sekdes)',
            note: 'Diverifikasi untuk ditindaklanjuti Kasi Pelayanan.',
          },
          {
            timestamp: addWorkingDays(doneCreated, 2).toISOString(),
            status: 'Dikerjakan/Diteruskan',
            actor: 'Siti Rahayu (Sekdes)',
            note: 'Pencetakan papan jadwal layanan dan SOP PPID baru.',
          },
          {
            timestamp: doneClosed.toISOString(),
            status: 'Selesai',
            actor: 'Siti Rahayu (Sekdes)',
            note: 'Papan layanan selesai dipasang dan bukti dokumentasi telah diunggah.',
          },
        ],
        isDemo: true,
      },
      {
        id: 'ADU-2026-006',
        createdAt: prevMonth1.toISOString(),
        dukuh: 'Singkil',
        rtRw: 'RT 01 / RW 07',
        kategori: 'Jalan',
        projectId: '',
        deskripsi:
          'Bahu jalan di sebelah timur lapangan desa berlubang cukup dalam sehingga membahayakan pengendara sepeda motor pada malam hari.',
        fotoBukti: DEMO_PHOTO_ROAD_DAMAGED,
        isAnonymous: false,
        reporterDisplayName: 'Wahyu Prasetyo',
        reporterPrivateName: 'Wahyu Prasetyo',
        reporterPhone: '0812-8800-1122',
        reporterNik: '3311090304820005',
        status: 'Selesai',
        isVerified: true,
        kewenangan: 'Kewenangan Desa (TPK)',
        tanggapanResmi: 'Lubang bahu jalan telah ditambal padat dengan agregat dan aspal dingin.',
        rencanaTindakLanjut: 'Penambalan cepat bahu jalan oleh tim pemeliharaan.',
        fotoPenyelesaian: DEMO_PHOTO_ROAD_FIXED,
        firstResponseAt: addWorkingDays(prevMonth1, 2).toISOString(),
        closedAt: addWorkingDays(prevMonth1, 5).toISOString(),
        timeline: [
          {
            timestamp: prevMonth1.toISOString(),
            status: 'Diterima',
            actor: 'Sistem SIPARANG',
            note: 'Pengaduan diterima.',
          },
          {
            timestamp: addWorkingDays(prevMonth1, 2).toISOString(),
            status: 'Diverifikasi',
            actor: 'Budi Santoso (Operator Desa)',
            note: 'Diverifikasi untuk penanganan cepat.',
          },
          {
            timestamp: addWorkingDays(prevMonth1, 5).toISOString(),
            status: 'Selesai',
            actor: 'Budi Santoso (Operator Desa)',
            note: 'Penambalan selesai dan aman dilalui.',
          },
        ],
        isDemo: true,
      },
      {
        id: 'ADU-2026-007',
        createdAt: prevMonth1Late.toISOString(),
        dukuh: 'Banjarmlati',
        rtRw: 'RT 03 / RW 06',
        kategori: 'Drainase',
        projectId: '',
        deskripsi:
          'Penutup bak kontrol saluran di pertigaan gang pecah sehingga menimbulkan bau tidak sedap.',
        fotoBukti: DEMO_PHOTO_DRAINAGE,
        isAnonymous: true,
        reporterDisplayName: 'Warga Banjarmlati (Anonim)',
        reporterPrivateName: 'Dwi Susanto',
        reporterPhone: '0852-6611-2209',
        reporterNik: '3311090708870001',
        status: 'Selesai',
        isVerified: true,
        kewenangan: 'Kewenangan Desa (TPK)',
        tanggapanResmi:
          'Permohonan maaf atas keterlambatan respons melewati 7 hari kerja. Tutup beton pracetak baru telah terpasang.',
        rencanaTindakLanjut: 'Pengadaan pelat penutup beton pracetak setelah evaluasi eskalasi BPD.',
        fotoPenyelesaian: DEMO_PHOTO_ROAD_FIXED,
        firstResponseAt: addWorkingDays(prevMonth1Late, 9).toISOString(),
        closedAt: addWorkingDays(prevMonth1Late, 11).toISOString(),
        timeline: [
          {
            timestamp: prevMonth1Late.toISOString(),
            status: 'Diterima',
            actor: 'Sistem SIPARANG',
            note: 'Pengaduan diterima.',
          },
          {
            timestamp: addWorkingDays(prevMonth1Late, 9).toISOString(),
            status: 'Diverifikasi',
            actor: 'Budi Santoso (Operator Desa)',
            note: 'Ditindaklanjuti setelah melewati batas 7 hari kerja dan masuk catatan eskalasi.',
          },
          {
            timestamp: addWorkingDays(prevMonth1Late, 11).toISOString(),
            status: 'Selesai',
            actor: 'Budi Santoso (Operator Desa)',
            note: 'Pelat tutup bak kontrol selesai diganti.',
          },
        ],
        isDemo: true,
      },
      {
        id: 'ADU-2026-008',
        createdAt: prevMonth2.toISOString(),
        dukuh: 'Badran Menur',
        rtRw: 'RT 02 / RW 04',
        kategori: 'Layanan',
        projectId: '',
        deskripsi:
          'Dokumen RKPDes pada halaman info anggaran sebelumnya belum bisa diunduh oleh perangkat RT saat musyawarah dusun.',
        fotoBukti: DEMO_PHOTO_SERVICE,
        isAnonymous: false,
        reporterDisplayName: 'Suyatno (Ketua RT 02)',
        reporterPrivateName: 'Suyatno',
        reporterPhone: '0815-4433-8821',
        reporterNik: '3311091212750002',
        status: 'Selesai',
        isVerified: true,
        kewenangan: 'Kewenangan Desa (Pelayanan)',
        tanggapanResmi:
          'Dokumen simulasi arsip RKPDes telah ditautkan pada modul Transparansi APBDes SIPARANG.',
        rencanaTindakLanjut: 'Unggah berkas PDF ke arsip digital publik.',
        fotoPenyelesaian: DEMO_PHOTO_ROAD_FIXED,
        firstResponseAt: addWorkingDays(prevMonth2, 2).toISOString(),
        closedAt: addWorkingDays(prevMonth2, 3).toISOString(),
        timeline: [
          {
            timestamp: prevMonth2.toISOString(),
            status: 'Diterima',
            actor: 'Sistem SIPARANG',
            note: 'Pengaduan diterima.',
          },
          {
            timestamp: addWorkingDays(prevMonth2, 3).toISOString(),
            status: 'Selesai',
            actor: 'Siti Rahayu (Sekdes)',
            note: 'Dokumen tersedia untuk diunduh melalui Dasbor Transparansi APBDes.',
          },
        ],
        isDemo: true,
      },
    ],
  };
}
