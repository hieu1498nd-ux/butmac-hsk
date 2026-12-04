import type { AuthProviderKind, UserAccount } from '../types';
import { signInWithOAuthPopup, signOutFirebase } from './firebase';

export const PRIVACY_POLICY_VERSION = '2026-12-v1';

const ACCOUNTS_KEY = 'butmac_hsk_accounts_v1';
const SESSION_KEY = 'butmac_hsk_session_v1';

export function loadAccounts(): UserAccount[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as UserAccount[]) : [];
  } catch {
    return [];
  }
}

export function saveAccounts(accounts: UserAccount[]): void {
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // Storage quota or private browsing restriction.
  }
}

export function loadSessionUid(): string | null {
  try {
    return localStorage.getItem(SESSION_KEY);
  } catch {
    return null;
  }
}

export function saveSessionUid(uid: string | null): void {
  try {
    if (uid) localStorage.setItem(SESSION_KEY, uid);
    else localStorage.removeItem(SESSION_KEY);
  } catch {
    // ignore
  }
}

export function getActiveAccount(): UserAccount | null {
  const uid = loadSessionUid();
  if (!uid) return null;
  const found = loadAccounts().find((a) => a.uid === uid) ?? null;
  if (!found || found.status === 'suspended') {
    saveSessionUid(null);
    return null;
  }
  return found;
}

/** Deterministic salted SHA-256 hash using Web Crypto API (with safe fallback in test environments). */
export async function hashPassword(password: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${password}`);
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const digest = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // shortcut: fallback hash only when Web Crypto is unavailable (non-HTTPS test runtime)
  let h = 2166136261;
  for (const byte of data) {
    h ^= byte;
    h = Math.imul(h, 16777619);
  }
  return `fnv-${(h >>> 0).toString(16)}`;
}

export function validateRegistrationInput(input: {
  displayName: string;
  email: string;
  password: string;
  consentAccepted: boolean;
}): string | null {
  if (!input.consentAccepted) {
    return 'Bạn bắt buộc phải đọc và đánh dấu đồng ý với Chính sách bảo mật trước khi đăng ký.';
  }
  if (input.displayName.trim().length < 2) {
    return 'Tên hiển thị cần tối thiểu 2 ký tự.';
  }
  const email = input.email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return 'Địa chỉ email chưa đúng định dạng.';
  }
  if (input.password.length < 6) {
    return 'Mật khẩu cần tối thiểu 6 ký tự.';
  }
  return null;
}

export async function registerLocalAccount(input: {
  displayName: string;
  email: string;
  password: string;
  consentAccepted: boolean;
}): Promise<UserAccount> {
  const err = validateRegistrationInput(input);
  if (err) throw new Error(err);

  const email = input.email.trim().toLowerCase();
  const accounts = loadAccounts();
  if (accounts.some((a) => a.email.toLowerCase() === email)) {
    throw new Error('Email này đã được đăng ký trên trình duyệt. Hãy chuyển sang tab Đăng nhập.');
  }

  const now = new Date().toISOString();
  const uid = `u-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const passwordHash = await hashPassword(input.password, uid);

  const account: UserAccount = {
    uid,
    email,
    displayName: input.displayName.trim(),
    provider: 'email',
    passwordHash,
    privacyConsentVersion: PRIVACY_POLICY_VERSION,
    privacyConsentAt: now,
    createdAt: now,
    lastLoginAt: now,
    status: 'active',
    loginCount: 1,
  };

  saveAccounts([account, ...accounts]);
  saveSessionUid(account.uid);
  return account;
}

export async function loginLocalAccount(emailRaw: string, password: string): Promise<UserAccount> {
  const email = emailRaw.trim().toLowerCase();
  if (!email || !password) {
    throw new Error('Vui lòng nhập đầy đủ email và mật khẩu.');
  }
  const accounts = loadAccounts();
  const idx = accounts.findIndex((a) => a.email.toLowerCase() === email && a.provider === 'email');
  if (idx === -1) {
    throw new Error('Không tìm thấy tài khoản email này. Hãy kiểm tra lại hoặc tạo tài khoản mới.');
  }
  const target = accounts[idx];
  if (target.status === 'suspended') {
    throw new Error('Tài khoản này đang bị tạm khóa bởi quản trị viên cục bộ.');
  }
  const hash = await hashPassword(password, target.uid);
  if (hash !== target.passwordHash) {
    throw new Error('Mật khẩu chưa chính xác. Vui lòng thử lại.');
  }

  const updated: UserAccount = {
    ...target,
    lastLoginAt: new Date().toISOString(),
    loginCount: (target.loginCount ?? 0) + 1,
  };
  accounts[idx] = updated;
  saveAccounts(accounts);
  saveSessionUid(updated.uid);
  return updated;
}

/** Real Google / Apple OAuth login & registration with mandatory privacy consent for new signups. */
export async function loginWithOAuthProvider(
  provider: Extract<AuthProviderKind, 'google' | 'apple'>,
  consentAccepted: boolean,
  isRegisterFlow: boolean
): Promise<{ account: UserAccount; isNew: boolean }> {
  if (isRegisterFlow && !consentAccepted) {
    throw new Error(
      'Bạn bắt buộc phải đồng ý với Chính sách bảo mật trước khi đăng ký bằng tài khoản Google hoặc Apple.'
    );
  }

  const remote = await signInWithOAuthPopup(provider);
  const accounts = loadAccounts();
  const idx = accounts.findIndex((a) => a.uid === remote.uid || a.email === remote.email);
  const now = new Date().toISOString();

  if (idx >= 0) {
    const existing = accounts[idx];
    if (existing.status === 'suspended') {
      throw new Error('Tài khoản này đang bị tạm khóa.');
    }
    const updated: UserAccount = {
      ...existing,
      displayName: remote.displayName || existing.displayName,
      lastLoginAt: now,
      loginCount: (existing.loginCount ?? 0) + 1,
    };
    accounts[idx] = updated;
    saveAccounts(accounts);
    saveSessionUid(updated.uid);
    return { account: updated, isNew: false };
  }

  if (!consentAccepted) {
    await signOutFirebase();
    throw new Error(
      'Tài khoản này chưa đăng ký trên Bút Mặc HSK. Hãy chuyển sang mục Đăng ký và đồng ý Chính sách bảo mật trước.'
    );
  }

  const created: UserAccount = {
    uid: remote.uid,
    email: remote.email,
    displayName: remote.displayName,
    provider,
    privacyConsentVersion: PRIVACY_POLICY_VERSION,
    privacyConsentAt: now,
    createdAt: now,
    lastLoginAt: now,
    status: 'active',
    loginCount: 1,
  };
  saveAccounts([created, ...accounts]);
  saveSessionUid(created.uid);
  return { account: created, isNew: true };
}

export async function logoutAccount(): Promise<void> {
  saveSessionUid(null);
  await signOutFirebase();
}

export function toggleAccountStatus(uid: string): UserAccount[] {
  const accounts = loadAccounts().map((a) =>
    a.uid === uid
      ? { ...a, status: (a.status === 'active' ? 'suspended' : 'active') as 'active' | 'suspended' }
      : a
  );
  saveAccounts(accounts);
  if (loadSessionUid() === uid) {
    const target = accounts.find((a) => a.uid === uid);
    if (target?.status === 'suspended') saveSessionUid(null);
  }
  return accounts;
}
