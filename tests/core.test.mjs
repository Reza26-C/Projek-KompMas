import assert from 'node:assert/strict';
import test from 'node:test';
import { createInitialSeedData } from '../src/data/seedData.js';
import { assertAdminRole } from '../src/services/authService.js';
import {
  computeMonthlyMetrics,
  createComplaint,
  generateNextTicketId,
  sanitizeComplaintForPublic,
  updateComplaintByAdmin,
} from '../src/services/dataService.js';
import { buildSimplePdfBytes } from '../src/utils/pdfGenerator.js';
import { countWorkingDays, getEscalationInfo } from '../src/utils/workingDays.js';

test('countWorkingDays skips weekends and national holidays', () => {
  // 2026-11-02 (Mon) -> 2026-11-11 (Wed): skips Sat 7 & Sun 8 = 7 working days
  const sevenWorking = countWorkingDays('2026-11-02T09:00:00', '2026-11-11T10:00:00', []);
  assert.equal(sevenWorking, 7);

  // Adding a Wednesday holiday inside range reduces count by 1
  const withHoliday = countWorkingDays('2026-11-02T09:00:00', '2026-11-11T10:00:00', ['2026-11-04']);
  assert.equal(withHoliday, 6);
});

test('getEscalationInfo escalates only after strictly more than 7 working days without response', () => {
  const base = '2026-11-02T09:00:00';
  const ticket = { createdAt: base, firstResponseAt: null };

  // Day 7 working day (2026-11-11): NOT escalated yet
  const at7 = getEscalationInfo(ticket, new Date('2026-11-11T17:00:00'), []);
  assert.equal(at7.workingDaysToResponse, 7);
  assert.equal(at7.isEscalatedNow, false);

  // Day 8 working day (2026-11-12): ESCALATED
  const at8 = getEscalationInfo(ticket, new Date('2026-11-12T08:00:00'), []);
  assert.equal(at8.workingDaysToResponse, 8);
  assert.equal(at8.isEscalatedNow, true);

  // Ticket responded within 3 working days never triggers escalation even 20 days later
  const respondedTicket = {
    createdAt: base,
    firstResponseAt: '2026-11-05T10:00:00',
  };
  const later = getEscalationInfo(respondedTicket, new Date('2026-11-30T10:00:00'), []);
  assert.equal(later.workingDaysToResponse, 3);
  assert.equal(later.isEscalatedNow, false);
  assert.equal(later.wasEscalated, false);
});

test('generateNextTicketId increments sequentially from existing complaints', () => {
  const seed = createInitialSeedData(new Date('2026-11-25T10:00:00'));
  const nextId = generateNextTicketId(seed.complaints, 2026);
  assert.equal(nextId, 'ADU-2026-009');
});

test('sanitizeComplaintForPublic strips private phone/NIK and masks anonymous reporter', () => {
  const raw = {
    id: 'ADU-2026-099',
    isAnonymous: true,
    reporterDisplayName: 'Budi',
    reporterPrivateName: 'Budi Rahasia',
    reporterPhone: '0812-0000-1111',
    reporterNik: '3311000000000001',
  };
  const pub = sanitizeComplaintForPublic(raw);
  assert.equal(pub.reporterPhone, undefined);
  assert.equal(pub.reporterNik, undefined);
  assert.equal(pub.reporterPrivateName, undefined);
  assert.match(pub.reporterDisplayName, /Anonim/i);
});

test('assertAdminRole permits admin and blocks bpd/null', () => {
  assert.doesNotThrow(() => assertAdminRole({ role: 'admin' }));
  assert.throws(() => assertAdminRole({ role: 'bpd' }), /Akses ditolak/);
  assert.throws(() => assertAdminRole(null), /Akses ditolak/);
});

test('createComplaint and updateComplaintByAdmin advance status, timeline, and monthly metrics', () => {
  const now = new Date('2026-11-25T10:00:00');
  const seed = createInitialSeedData(now);
  const { db: afterCreate, complaint } = createComplaint(
    seed,
    {
      dukuh: 'Singkil',
      rtRw: 'RT 03 / RW 08',
      kategori: 'Jalan',
      deskripsi: 'Jalan berlubang cukup lebar di depan pos ronda.',
      fotoBukti: 'data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=',
      isAnonymous: true,
      reporterName: 'Warga Singkil',
    },
    now
  );
  assert.equal(complaint.id, 'ADU-2026-009');
  assert.equal(complaint.status, 'Diterima');

  const adminSession = { role: 'admin', name: 'Budi Santoso', jabatan: 'Operator Desa' };
  const { db: afterUpdate, complaint: closed } = updateComplaintByAdmin(
    afterCreate,
    adminSession,
    complaint.id,
    {
      status: 'Selesai',
      kewenangan: 'Kewenangan Desa (TPK)',
      tanggapanResmi: 'Sudah ditambal oleh TPK Singkil.',
      rencanaTindakLanjut: 'Pemadatan agregat.',
    },
    new Date('2026-11-26T10:00:00')
  );
  assert.equal(closed.status, 'Selesai');
  assert.equal(closed.timeline.length, 2);

  const metrics = computeMonthlyMetrics(afterUpdate.complaints, 2026, 10, now);
  assert.ok(metrics.totalMasuk >= 1);
  assert.ok(metrics.selesai >= 1);
});

test('buildSimplePdfBytes emits valid PDF header and EOF marker', () => {
  const bytes = buildSimplePdfBytes('Judul Uji PDF', ['Baris 1', 'Baris 2']);
  const text = new TextDecoder().decode(bytes);
  assert.ok(text.startsWith('%PDF-1.4'));
  assert.ok(text.trimEnd().endsWith('%%EOF'));
});
