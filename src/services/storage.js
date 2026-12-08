import { createInitialSeedData } from '../data/seedData.js';

export const STORAGE_KEY = 'siparang_prototype_db_v1';
export const SESSION_KEY = 'siparang_prototype_session_v1';

// In-memory fallback so Node tests and restricted environments still function cleanly.
let memoryDb = null;
let memorySession = null;

function getSafeStorage() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

export function loadDb() {
  const ls = getSafeStorage();
  if (!ls) {
    if (!memoryDb) memoryDb = createInitialSeedData();
    return memoryDb;
  }
  try {
    const raw = ls.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = createInitialSeedData();
      ls.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.complaints) || !Array.isArray(parsed.budgets)) {
      const seed = createInitialSeedData();
      ls.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    return parsed;
  } catch {
    return createInitialSeedData();
  }
}

export function saveDb(nextDb) {
  const payload = { ...nextDb, lastUpdatedAt: new Date().toISOString() };
  memoryDb = payload;
  const ls = getSafeStorage();
  if (!ls) return payload;
  try {
    ls.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch (err) {
    throw new Error(
      'Penyimpanan browser penuh. Perkecil ukuran foto/PDF atau gunakan Reset Data Demo.'
    );
  }
  return payload;
}

export function resetDb() {
  const fresh = createInitialSeedData();
  return saveDb(fresh);
}

export function loadSession() {
  const ls = getSafeStorage();
  if (!ls) return memorySession;
  try {
    const raw = ls.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveSession(session) {
  memorySession = session;
  const ls = getSafeStorage();
  if (!ls) return session;
  try {
    ls.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage error on session cache
  }
  return session;
}

export function clearSession() {
  memorySession = null;
  const ls = getSafeStorage();
  if (!ls) return;
  try {
    ls.removeItem(SESSION_KEY);
  } catch {
    // Ignore
  }
}
