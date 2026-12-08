export const DUKUH_LIST = [
  'Parangjoro',
  'Singkil',
  'Badran Menur',
  'Badran Singkil',
  'Banjarmlati',
];

export const COMPLAINT_CATEGORIES = ['Jalan', 'Drainase', 'Layanan'];

export const COMPLAINT_STATUSES = [
  'Diterima',
  'Diverifikasi',
  'Dikerjakan/Diteruskan',
  'Selesai',
];

export const AUTHORITY_CATEGORIES = [
  'Kewenangan Desa (TPK)',
  'Kewenangan Desa (Pelayanan)',
  'Koordinasi Kecamatan Grogol',
  'Koordinasi Dinas Kab. Sukoharjo',
];

export const DOCUMENT_CATEGORIES = [
  'Perdes APBDes',
  'RKPDes',
  'Ringkasan RAB per Proyek',
  'Laporan Realisasi dan Pertanggungjawaban APBDes',
];

export const MONTH_NAMES_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

/**
 * Format integer amount into Indonesian Rupiah currency string.
 */
export function formatRupiah(amount) {
  const safe = Number(amount) || 0;
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(safe);
}

/**
 * Format compact Rupiah label for chart ticks and summary cards.
 */
export function formatCompactRupiah(amount) {
  const num = Number(amount) || 0;
  if (Math.abs(num) >= 1_000_000_000) {
    return `Rp${(num / 1_000_000_000).toFixed(2).replace('.', ',')} M`;
  }
  if (Math.abs(num) >= 1_000_000) {
    return `Rp${(num / 1_000_000).toFixed(0)} Jt`;
  }
  return formatRupiah(num);
}

/**
 * Format ISO date string as DD MMM YYYY in Indonesian.
 */
export function formatDate(iso) {
  if (!iso) return '-';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '-';
  return d.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

/**
 * Format ISO timestamp with local date and WIB time.
 */
export function formatDateTime(iso) {
  if (!iso) return '-';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '-';
  const datePart = formatDate(d);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${datePart}, ${hh}.${mm} WIB`;
}

/**
 * Validate and compress an image file into a JPEG data URL within localStorage budget.
 */
export function resizeImageFile(file, maxWidth = 960) {
  return new Promise((resolve, reject) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!file || !allowed.includes(file.type)) {
      reject(new Error('Format gambar harus JPG, PNG, atau WEBP.'));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      reject(new Error('Ukuran file gambar maksimal 5 MB.'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('File gambar tidak valid atau rusak.'));
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Validate and read an uploaded PDF file into a base64 data URL (max 1.5 MB for localStorage).
 */
export function readPdfAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    if (!file || file.type !== 'application/pdf') {
      reject(new Error('Dokumen harus berformat PDF (.pdf).'));
      return;
    }
    if (file.size > 1.5 * 1024 * 1024) {
      reject(new Error('Ukuran PDF maksimal 1,5 MB untuk penyimpanan prototype lokal.'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca berkas PDF.'));
    reader.onload = () => resolve(String(reader.result));
    reader.readAsDataURL(file);
  });
}
