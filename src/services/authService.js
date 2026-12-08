import { DEMO_ACCOUNTS } from '../data/seedData.js';

/**
 * Step 1: Verify username and password against prototype demo accounts.
 * shortcut: plain-text demo credentials in frontend; use server auth + password hashing in production
 */
export function verifyCredentials(username, password) {
  const cleanUser = String(username || '').trim().toLowerCase();
  const cleanPass = String(password || '');
  if (!cleanUser || !cleanPass) {
    return { ok: false, error: 'Nama pengguna dan kata sandi wajib diisi.' };
  }

  const account = DEMO_ACCOUNTS.find((acc) => acc.username.toLowerCase() === cleanUser);
  if (!account || account.password !== cleanPass) {
    return { ok: false, error: 'Nama pengguna atau kata sandi tidak cocok.' };
  }

  if (account.requires2FA) {
    return {
      ok: true,
      requires2FA: true,
      pendingUser: {
        username: account.username,
        name: account.name,
        role: account.role,
        jabatan: account.jabatan,
      },
    };
  }

  return {
    ok: true,
    requires2FA: false,
    session: {
      username: account.username,
      name: account.name,
      role: account.role,
      jabatan: account.jabatan,
      twoFactorVerified: false,
      loginAt: new Date().toISOString(),
    },
  };
}

/**
 * Step 2: Simulated 2FA OTP check for Admin accounts.
 * shortcut: static simulated OTP '123456'; replace with real TOTP/SMS gateway in production
 */
export function verifySimulatedOtp(username, otp) {
  const cleanUser = String(username || '').trim().toLowerCase();
  const account = DEMO_ACCOUNTS.find((acc) => acc.username.toLowerCase() === cleanUser);
  if (!account) {
    return { ok: false, error: 'Sesi pengguna tidak ditemukan. Silakan ulangi login.' };
  }
  if (String(otp || '').trim() !== account.demoOtp) {
    return {
      ok: false,
      error: `Kode OTP simulasi tidak valid. Gunakan kode demo: ${account.demoOtp}`,
    };
  }
  return {
    ok: true,
    session: {
      username: account.username,
      name: account.name,
      role: account.role,
      jabatan: account.jabatan,
      twoFactorVerified: true,
      loginAt: new Date().toISOString(),
    },
  };
}

/**
 * Enforce Admin-only write access in the service layer (RBAC guard).
 */
export function assertAdminRole(session) {
  if (!session || session.role !== 'admin') {
    throw new Error('Akses ditolak: hanya Admin/Operator Desa yang dapat mengubah data.');
  }
}
