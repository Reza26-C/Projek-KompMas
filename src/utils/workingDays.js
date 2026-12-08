// shortcut: static 2026 national holiday list; load from backend or official calendar API in production
export const INDONESIA_HOLIDAYS_2026 = [
  '2026-01-01', // Tahun Baru Masehi
  '2026-01-16', // Isra Mikraj
  '2026-02-17', // Tahun Baru Imlek
  '2026-03-19', // Hari Suci Nyepi
  '2026-03-20', // Idul Fitri (perkiraan)
  '2026-03-21', // Idul Fitri (perkiraan)
  '2026-04-03', // Wafat Isa Al Masih
  '2026-05-01', // Hari Buruh
  '2026-05-14', // Kenaikan Isa Al Masih
  '2026-05-27', // Idul Adha (perkiraan)
  '2026-05-31', // Hari Raya Waisak
  '2026-06-01', // Hari Lahir Pancasila
  '2026-06-16', // Tahun Baru Islam
  '2026-08-17', // Hari Kemerdekaan RI
  '2026-08-25', // Maulid Nabi Muhammad SAW
  '2026-12-25', // Hari Raya Natal
];

export const ESCALATION_THRESHOLD_DAYS = 7;

/**
 * Format Date or ISO string to local YYYY-MM-DD key.
 */
export function toDateKey(input) {
  const d = input instanceof Date ? input : new Date(input);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/**
 * Determine whether a given date falls on Monday-Friday outside national holidays.
 */
export function isWorkingDay(date, holidays = INDONESIA_HOLIDAYS_2026) {
  const d = date instanceof Date ? date : new Date(date);
  const dow = d.getDay();
  if (dow === 0 || dow === 6) return false;
  const holidaySet = holidays instanceof Set ? holidays : new Set(holidays);
  return !holidaySet.has(toDateKey(d));
}

/**
 * Count full working days strictly after startDate up to and including endDate.
 */
export function countWorkingDays(startDate, endDate, holidays = INDONESIA_HOLIDAYS_2026) {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const startDay = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  const endDay = new Date(end.getFullYear(), end.getMonth(), end.getDate());
  if (Number.isNaN(startDay.getTime()) || Number.isNaN(endDay.getTime()) || endDay <= startDay) {
    return 0;
  }

  const holidaySet = holidays instanceof Set ? holidays : new Set(holidays);
  let count = 0;
  const cursor = new Date(startDay);
  cursor.setDate(cursor.getDate() + 1);
  while (cursor <= endDay) {
    if (isWorkingDay(cursor, holidaySet)) {
      count += 1;
    }
    cursor.setDate(cursor.getDate() + 1);
  }
  return count;
}

/**
 * Shift backward by a given number of working days for deterministic demo seeding.
 */
export function subtractWorkingDays(baseDate, workingDays, holidays = INDONESIA_HOLIDAYS_2026) {
  const holidaySet = holidays instanceof Set ? holidays : new Set(holidays);
  const cursor = new Date(baseDate);
  let remaining = workingDays;
  while (remaining > 0) {
    cursor.setDate(cursor.getDate() - 1);
    if (isWorkingDay(cursor, holidaySet)) {
      remaining -= 1;
    }
  }
  return cursor;
}

/**
 * Add working days forward from baseDate.
 */
export function addWorkingDays(baseDate, workingDays, holidays = INDONESIA_HOLIDAYS_2026) {
  const holidaySet = holidays instanceof Set ? holidays : new Set(holidays);
  const cursor = new Date(baseDate);
  let remaining = workingDays;
  while (remaining > 0) {
    cursor.setDate(cursor.getDate() + 1);
    if (isWorkingDay(cursor, holidaySet)) {
      remaining -= 1;
    }
  }
  return cursor;
}

/**
 * Compute working-day response duration and escalation state (> 7 working days without response).
 */
export function getEscalationInfo(complaint, now = new Date(), holidays = INDONESIA_HOLIDAYS_2026) {
  const referenceEnd = complaint.firstResponseAt ? new Date(complaint.firstResponseAt) : now;
  const workingDaysToResponse = countWorkingDays(complaint.createdAt, referenceEnd, holidays);
  const isEscalatedNow =
    !complaint.firstResponseAt && workingDaysToResponse > ESCALATION_THRESHOLD_DAYS;
  const wasEscalated = workingDaysToResponse > ESCALATION_THRESHOLD_DAYS;
  const remainingWorkingDays = Math.max(0, ESCALATION_THRESHOLD_DAYS - workingDaysToResponse);

  return {
    workingDaysToResponse,
    isEscalatedNow,
    wasEscalated,
    remainingWorkingDays,
  };
}
