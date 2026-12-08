function svgToDataUrl(svg) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}

export const DEMO_PHOTO_ROAD_DAMAGED = svgToDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
  <rect width="640" height="360" fill="#E2E8F0"/>
  <rect y="205" width="640" height="155" fill="#94A3B8"/>
  <polygon points="90,360 245,205 395,205 550,360" fill="#64748B"/>
  <path d="M225 270 L285 255 L320 282 L270 302 L215 292 Z" fill="#334155" stroke="#1E293B" stroke-width="3"/>
  <path d="M350 295 L415 288 L435 316 L360 326 Z" fill="#475569" stroke="#1E293B" stroke-width="2.5"/>
  <path d="M265 232 L292 248 L272 260" fill="none" stroke="#1E293B" stroke-width="3"/>
  <rect x="20" y="20" width="235" height="36" rx="8" fill="#B91C1C"/>
  <text x="34" y="43" fill="#FFFFFF" font-family="Arial, sans-serif" font-size="14" font-weight="bold">ILUSTRASI DATA DEMO - ADUAN</text>
  <text x="20" y="84" fill="#0F2C59" font-family="Arial, sans-serif" font-size="20" font-weight="bold">Permukaan Jalan Cor Mengelupas</text>
  <text x="20" y="110" fill="#475569" font-family="Arial, sans-serif" font-size="14">Contoh visual pelaporan warga (bukan foto lapangan resmi)</text>
</svg>
`);

export const DEMO_PHOTO_DRAINAGE = svgToDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
  <rect width="640" height="360" fill="#E0F2FE"/>
  <rect y="220" width="640" height="140" fill="#78716C"/>
  <rect x="70" y="245" width="500" height="75" rx="8" fill="#475569"/>
  <rect x="85" y="268" width="470" height="44" fill="#0369A1" opacity="0.75"/>
  <circle cx="195" cy="285" r="14" fill="#92400E"/>
  <circle cx="245" cy="292" r="18" fill="#78350F"/>
  <circle cx="315" cy="288" r="12" fill="#92400E"/>
  <rect x="20" y="20" width="235" height="36" rx="8" fill="#B45309"/>
  <text x="34" y="43" fill="#FFFFFF" font-family="Arial, sans-serif" font-size="14" font-weight="bold">ILUSTRASI DATA DEMO - DRAINASE</text>
  <text x="20" y="84" fill="#0F2C59" font-family="Arial, sans-serif" font-size="20" font-weight="bold">Saluran Drainase Tersumbat Sedimen</text>
  <text x="20" y="110" fill="#475569" font-family="Arial, sans-serif" font-size="14">Contoh visual pengaduan drainase lingkungan</text>
</svg>
`);

export const DEMO_PHOTO_SERVICE = svgToDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
  <rect width="640" height="360" fill="#F1F5F9"/>
  <rect x="60" y="120" width="520" height="200" rx="14" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="3"/>
  <rect x="95" y="160" width="210" height="24" rx="6" fill="#0F2C59" opacity="0.18"/>
  <rect x="95" y="200" width="440" height="18" rx="6" fill="#94A3B8" opacity="0.35"/>
  <rect x="95" y="232" width="380" height="18" rx="6" fill="#94A3B8" opacity="0.35"/>
  <rect x="95" y="268" width="160" height="28" rx="8" fill="#15803D" opacity="0.22"/>
  <rect x="20" y="20" width="235" height="36" rx="8" fill="#1D4ED8"/>
  <text x="34" y="43" fill="#FFFFFF" font-family="Arial, sans-serif" font-size="14" font-weight="bold">ILUSTRASI DATA DEMO - LAYANAN</text>
  <text x="20" y="84" fill="#0F2C59" font-family="Arial, sans-serif" font-size="20" font-weight="bold">Lampiran Aduan Layanan Administrasi</text>
</svg>
`);

export const DEMO_PHOTO_ROAD_FIXED = svgToDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
  <rect width="640" height="360" fill="#ECFDF5"/>
  <rect y="205" width="640" height="155" fill="#CBD5E1"/>
  <polygon points="85,360 245,205 395,205 555,360" fill="#64748B"/>
  <line x1="320" y1="220" x2="320" y2="345" stroke="#F8FAFC" stroke-width="6" stroke-dasharray="18 14"/>
  <circle cx="520" cy="95" r="36" fill="#15803D"/>
  <path d="M502 95l13 13 24-26" fill="none" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
  <rect x="20" y="20" width="265" height="36" rx="8" fill="#15803D"/>
  <text x="34" y="43" fill="#FFFFFF" font-family="Arial, sans-serif" font-size="14" font-weight="bold">ILUSTRASI DATA DEMO - SELESAI</text>
  <text x="20" y="84" fill="#0F2C59" font-family="Arial, sans-serif" font-size="20" font-weight="bold">Bukti Penanganan &amp; Perbaikan Lapangan</text>
  <text x="20" y="110" fill="#475569" font-family="Arial, sans-serif" font-size="14">Contoh foto penyelesaian oleh TPK / Operator Desa</text>
</svg>
`);
