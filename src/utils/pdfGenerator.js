import { formatDate, formatRupiah } from './formatters.js';

function toAsciiSafe(text) {
  return String(text || '')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function wrapLine(text, maxLen = 84) {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  if (words.length === 0) return [''];
  const lines = [];
  let current = '';
  for (const word of words) {
    if ((current + ' ' + word).trim().length > maxLen) {
      if (current) lines.push(current);
      current = word;
    } else {
      current = (current + ' ' + word).trim();
    }
  }
  if (current) lines.push(current);
  return lines;
}

/**
 * Build a minimal valid PDF-1.4 byte array with Helvetica text using zero external dependencies.
 * shortcut: single-page ASCII PDF generator; replace with server-generated signed PDFs in production
 */
export function buildSimplePdfBytes(title, bodyLines = []) {
  const wrapped = [
    'DATA DEMO - SIMULASI PROTOTYPE SIPARANG DESA PARANGJORO',
    'Dokumen ini dihasilkan secara lokal untuk demonstrasi prototype, bukan arsip resmi.',
    '====================================================================================',
    '',
    ...wrapLine(title, 78),
    '------------------------------------------------------------------------------------',
  ];

  for (const line of bodyLines) {
    for (const part of wrapLine(line, 84)) {
      wrapped.push(part);
    }
  }

  const maxVisibleLines = wrapped.slice(0, 46);
  const contentOps = ['BT', '/F1 10 Tf', '50 780 Td', '15 TL'];
  maxVisibleLines.forEach((line, idx) => {
    const safe = toAsciiSafe(line);
    if (idx === 0) {
      contentOps.push(`(${safe}) Tj`);
    } else {
      contentOps.push(`T* (${safe}) Tj`);
    }
  });
  contentOps.push('ET');
  const streamText = contentOps.join('\n');

  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>\nendobj\n',
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    `5 0 obj\n<< /Length ${streamText.length} >>\nstream\n${streamText}\nendstream\nendobj\n`,
  ];

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }
  const xrefStart = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i <= objects.length; i += 1) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;

  return new TextEncoder().encode(pdf);
}

function triggerDownloadUrl(href, fileName) {
  const link = document.createElement('a');
  link.href = href;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Trigger browser download for a public document PDF (uploaded file or generated demo PDF).
 */
export function downloadDocumentPdf(doc) {
  const safeName = `${(doc.judul || 'dokumen-siparang')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')}.pdf`;

  if (doc.fileDataUrl) {
    triggerDownloadUrl(doc.fileDataUrl, doc.fileName || safeName);
    return;
  }

  const bytes = buildSimplePdfBytes(doc.judul, [
    `Kategori Dokumen : ${doc.kategori}`,
    `Tahun Anggaran   : ${doc.tahun}`,
    `Tanggal Publikasi: ${formatDate(doc.tanggalPublikasi)}`,
    `Status Data      : DATA DEMO / SIMULASI PROTOTYPE`,
    '',
    'Ringkasan Isi:',
    doc.ringkasan || 'Ringkasan dokumen simulasi transparansi APBDes Desa Parangjoro.',
  ]);
  const blob = new Blob([bytes], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  triggerDownloadUrl(url, safeName);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Trigger browser download for a project's RAB and realization summary PDF.
 */
export function downloadProjectRabPdf(project) {
  const rabLines = (project.rabItems || []).map(
    (item, idx) =>
      `${idx + 1}. ${item.uraian} | Vol: ${item.volume} | Biaya: ${formatRupiah(item.jumlah)}`
  );

  const bytes = buildSimplePdfBytes(`RINGKASAN RAB PROYEK - ${project.nama}`, [
    `Kode Proyek       : ${project.id}`,
    `Lokasi            : Dukuh ${project.dukuh}, ${project.lokasi}`,
    `Tahun Anggaran    : ${project.tahun}`,
    `Status Pekerjaan  : ${project.status} (Fisik ${project.progresFisik}%)`,
    `Total Anggaran    : ${formatRupiah(project.anggaran)}`,
    `Realisasi Dana    : ${formatRupiah(project.realisasiKeuangan)}`,
    `Masa Pemeliharaan : ${formatDate(project.pemeliharaan?.mulai)} s.d. ${formatDate(
      project.pemeliharaan?.selesai
    )}`,
    `Penanggung Jawab  : ${project.pemeliharaan?.penanggungJawab || 'TPK Desa Parangjoro'}`,
    '',
    'Rincian Anggaran Biaya (DATA DEMO):',
    ...(rabLines.length ? rabLines : ['- Belum ada rincian item RAB.']),
    '',
    `Laporan Realisasi: ${project.laporanRealisasi || '-'}`,
  ]);
  const blob = new Blob([bytes], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  triggerDownloadUrl(url, `rab-${project.id.toLowerCase()}-data-demo.pdf`);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
