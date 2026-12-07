import type { AuthProviderKind, SystemSettings, UserAccount, UserRole } from '../types';
import { sanitizeText } from '../utils/chinese';
import { signInWithOAuthPopup, signOutFirebase } from './firebase';

export const PRIVACY_POLICY_VERSION = '2026-12-VN-v2.0';
export const TERMS_OF_SERVICE_VERSION = '2026-12-VN-v2.0';

export const ADMIN_ACCOUNT_UID = 'admin-butmac-root';

const ACCOUNTS_KEY = 'butmac_hsk_accounts_v1';
const SESSION_KEY = 'butmac_hsk_session_v1';
const SESSION_META_KEY = 'butmac_hsk_session_meta_v1';
const CSRF_KEY = 'butmac_hsk_csrf_v1';
const COOKIE_CONSENT_KEY = 'butmac_hsk_cookie_consent_v1';
const SYSTEM_SETTINGS_KEY = 'butmac_hsk_system_settings_v1';

export interface SessionMeta {
  uid: string;
  role: UserRole;
  token?: string;
  issuedAt: string;
  expiresAt: string;
  rememberMe: boolean;
}

export function defaultSystemSettings(): SystemSettings {
  return {
    learnerIdleMinutes: 30,
    adminIdleMinutes: 15,
    requireAdminPasswordChange: true,
  };
}

export function loadSystemSettings(): SystemSettings {
  try {
    const raw = localStorage.getItem(SYSTEM_SETTINGS_KEY);
    if (!raw) return defaultSystemSettings();
    const parsed = JSON.parse(raw) as Partial<SystemSettings>;
    return {
      learnerIdleMinutes: Math.max(5, Math.min(180, Number(parsed.learnerIdleMinutes) || 30)),
      adminIdleMinutes: Math.max(5, Math.min(60, Number(parsed.adminIdleMinutes) || 15)),
      requireAdminPasswordChange: parsed.requireAdminPasswordChange ?? true,
    };
  } catch {
    return defaultSystemSettings();
  }
}

export function saveSystemSettings(next: SystemSettings): SystemSettings {
  const normalized: SystemSettings = {
    learnerIdleMinutes: Math.max(5, Math.min(180, next.learnerIdleMinutes)),
    adminIdleMinutes: Math.max(5, Math.min(60, next.adminIdleMinutes)),
    requireAdminPasswordChange: next.requireAdminPasswordChange,
  };
  try {
    localStorage.setItem(SYSTEM_SETTINGS_KEY, JSON.stringify(normalized));
  } catch {
    // ignore
  }
  return normalized;
}

/** Generate or read a per-tab CSRF token stored in sessionStorage. */
export function getOrCreateCsrfToken(): string {
  try {
    const existing = sessionStorage.getItem(CSRF_KEY);
    if (existing) return existing;
    const token =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `csrf-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    sessionStorage.setItem(CSRF_KEY, token);
    return token;
  } catch {
    return `csrf-fallback-${Date.now().toString(36)}`;
  }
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
  let h = 2166136261;
  for (const byte of data) {
    h ^= byte;
    h = Math.imul(h, 16777619);
  }
  return `fnv-${(h >>> 0).toString(16)}`;
}

function normalizeAccount(raw: Partial<UserAccount>): UserAccount {
  return {
    uid: raw.uid ?? `u-${Date.now()}`,
    email: raw.email ?? '',
    displayName: raw.displayName ?? 'Học viên',
    role: raw.role === 'admin' ? 'admin' : 'learner',
    provider: raw.provider ?? 'email',
    passwordHash: raw.passwordHash,
    mustChangePassword: raw.mustChangePassword,
    privacyConsentVersion: raw.privacyConsentVersion ?? PRIVACY_POLICY_VERSION,
    privacyConsentAt: raw.privacyConsentAt ?? new Date().toISOString(),
    termsAcceptedVersion: raw.termsAcceptedVersion ?? TERMS_OF_SERVICE_VERSION,
    dataProcessingAccepted: raw.dataProcessingAccepted ?? true,
    ageConfirmed: raw.ageConfirmed ?? true,
    marketingOptIn: raw.marketingOptIn ?? false,
    createdAt: raw.createdAt ?? new Date().toISOString(),
    lastLoginAt: raw.lastLoginAt ?? new Date().toISOString(),
    status: raw.status === 'suspended' ? 'suspended' : 'active',
    loginCount: raw.loginCount ?? 1,
  };
}

export function loadAccounts(): UserAccount[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map((item) => normalizeAccount(item)) : [];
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

export function loadSessionMeta(): SessionMeta | null {
  try {
    const rawSession = sessionStorage.getItem(SESSION_META_KEY);
    const rawLocal = localStorage.getItem(SESSION_META_KEY);
    const raw = rawSession ?? rawLocal;
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SessionMeta;
    if (parsed.expiresAt && Date.now() > new Date(parsed.expiresAt).getTime()) {
      clearSession();
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveSession(meta: SessionMeta): void {
  try {
    if (meta.rememberMe) {
      localStorage.setItem(SESSION_KEY, meta.uid);
      localStorage.setItem(SESSION_META_KEY, JSON.stringify(meta));
      sessionStorage.removeItem(SESSION_KEY);
      sessionStorage.removeItem(SESSION_META_KEY);
    } else {
      sessionStorage.setItem(SESSION_KEY, meta.uid);
      sessionStorage.setItem(SESSION_META_KEY, JSON.stringify(meta));
      localStorage.removeItem(SESSION_KEY);
      localStorage.removeItem(SESSION_META_KEY);
    }
  } catch {
    // ignore
  }
}

export function clearSession(): void {
  try {
    localStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(SESSION_META_KEY);
    sessionStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_META_KEY);
  } catch {
    // ignore
  }
}

export function extendActiveSession(minutes: number): SessionMeta | null {
  const current = loadSessionMeta();
  if (!current) return null;
  const next: SessionMeta = {
    ...current,
    expiresAt: new Date(Date.now() + minutes * 60_000).toISOString(),
  };
  saveSession(next);
  return next;
}

export function loadSessionUid(): string | null {
  const meta = loadSessionMeta();
  if (meta) return meta.uid;
  try {
    return sessionStorage.getItem(SESSION_KEY) ?? localStorage.getItem(SESSION_KEY);
  } catch {
    return null;
  }
}

export function getActiveAccount(): UserAccount | null {
  const uid = loadSessionUid();
  if (!uid) return null;
  const found = loadAccounts().find((a) => a.uid === uid) ?? null;
  if (!found || found.status === 'suspended') {
    clearSession();
    return null;
  }
  return found;
}

export function isAdminAccount(account: UserAccount | null): boolean {
  return account?.role === 'admin' && account.status === 'active';
}

export interface CookieConsentChoice {
  level: 'essential' | 'all';
  version: string;
  decidedAt: string;
}

export function loadCookieConsent(): CookieConsentChoice | null {
  try {
    const raw = localStorage.getItem(COOKIE_CONSENT_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as CookieConsentChoice;
  } catch {
    return null;
  }
}

export function saveCookieConsent(level: 'essential' | 'all'): CookieConsentChoice {
  const choice: CookieConsentChoice = {
    level,
    version: PRIVACY_POLICY_VERSION,
    decidedAt: new Date().toISOString(),
  };
  try {
    localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify(choice));
  } catch {
    // ignore
  }
  return choice;
}

export function evaluatePasswordStrength(password: string): {
  score: number;
  label: 'Yếu' | 'Trung bình' | 'Mạnh';
  meetsPolicy: boolean;
} {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[a-z]/.test(password)) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  const meetsPolicy = password.length >= 8 && /[A-Za-z]/.test(password) && /\d/.test(password);
  const label = score >= 4 ? 'Mạnh' : score >= 3 ? 'Trung bình' : 'Yếu';
  return { score, label, meetsPolicy };
}

export interface RegistrationValidationInput {
  displayName: string;
  email: string;
  password: string;
  confirmPassword?: string;
  consentAccepted: boolean;
  termsAccepted?: boolean;
  ageConfirmed?: boolean;
}

export function validateRegistrationInput(input: RegistrationValidationInput): string | null {
  if (!input.consentAccepted) {
    return 'Bạn bắt buộc phải đọc và đồng ý với Chính sách bảo vệ dữ liệu cá nhân trước khi đăng ký.';
  }
  if (input.termsAccepted === false) {
    return 'Bạn bắt buộc phải đồng ý với Điều khoản sử dụng website trước khi tạo tài khoản.';
  }
  if (input.ageConfirmed === false) {
    return 'Bạn cần xác nhận từ đủ 16 tuổi trở lên (hoặc có sự đồng ý của người giám hộ) theo quy định bảo vệ dữ liệu cá nhân.';
  }
  const cleanName = sanitizeText(input.displayName);
  if (cleanName.length < 2) {
    return 'Tên hiển thị cần tối thiểu 2 ký tự hợp lệ.';
  }
  const email = sanitizeText(input.email).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return 'Địa chỉ email chưa đúng định dạng.';
  }
  const strength = evaluatePasswordStrength(input.password);
  if (!strength.meetsPolicy) {
    return 'Mật khẩu cần tối thiểu 8 ký tự, bao gồm cả chữ cái và chữ số để đảm bảo an toàn tài khoản.';
  }
  if (input.confirmPassword !== undefined && input.confirmPassword !== input.password) {
    return 'Mật khẩu xác nhận không khớp với mật khẩu đã nhập.';
  }
  return null;
}

export async function registerLocalAccount(input: {
  displayName: string;
  email: string;
  password: string;
  confirmPassword?: string;
  consentAccepted: boolean;
  termsAccepted?: boolean;
  ageConfirmed?: boolean;
  marketingOptIn?: boolean;
  role?: UserRole;
  rememberMe?: boolean;
  autoSignIn?: boolean;
}): Promise<UserAccount> {
  const err = validateRegistrationInput(input);
  if (err) throw new Error(err);

  const email = sanitizeText(input.email).toLowerCase();
  const cleanName = sanitizeText(input.displayName);
  const accounts = loadAccounts();
  if (accounts.some((a) => a.email.toLowerCase() === email)) {
    throw new Error('Email này đã được đăng ký. Hãy chuyển sang tab Đăng nhập hoặc dùng email khác.');
  }

  const now = new Date().toISOString();
  const uid = `u-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const passwordHash = await hashPassword(input.password, uid);
  const settings = loadSystemSettings();
  const ttlMinutes = input.role === 'admin' ? settings.adminIdleMinutes : settings.learnerIdleMinutes;

  const account: UserAccount = {
    uid,
    email,
    displayName: cleanName,
    role: input.role ?? 'learner',
    provider: 'email',
    passwordHash,
    privacyConsentVersion: PRIVACY_POLICY_VERSION,
    privacyConsentAt: now,
    termsAcceptedVersion: TERMS_OF_SERVICE_VERSION,
    dataProcessingAccepted: true,
    ageConfirmed: input.ageConfirmed ?? true,
    marketingOptIn: Boolean(input.marketingOptIn),
    createdAt: now,
    lastLoginAt: now,
    status: 'active',
    loginCount: input.autoSignIn === false ? 0 : 1,
  };

  saveAccounts([account, ...accounts]);
  if (input.autoSignIn !== false) {
    saveSession({
      uid: account.uid,
      role: account.role,
      issuedAt: now,
      expiresAt: new Date(Date.now() + ttlMinutes * 60_000).toISOString(),
      rememberMe: Boolean(input.rememberMe),
    });
  }
  return account;
}

/**
 * Server-verified Admin login via /api/admin-auth.
 * Zero admin passwords or credential hashes are stored in frontend source code.
 */
export async function loginAdminViaApi(
  emailRaw: string,
  password: string,
  rememberMe = false
): Promise<UserAccount> {
  const email = sanitizeText(emailRaw).toLowerCase();
  const settings = loadSystemSettings();
  const res = await fetch('/api/admin-auth', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-CSRF-Token': getOrCreateCsrfToken(),
    },
    body: JSON.stringify({
      action: 'login',
      email,
      password,
      ttlMinutes: settings.adminIdleMinutes,
    }),
  });

  const data = (await res.json()) as {
    ok: boolean;
    error?: string;
    token?: string;
    expiresAt?: string;
    mustChangePassword?: boolean;
    account?: { uid: string; email: string; displayName: string; role: 'admin' };
  };

  if (!res.ok || !data.ok || !data.account || !data.token) {
    throw new Error(data.error || 'Xác thực quản trị thất bại.');
  }

  const now = new Date().toISOString();
  const accounts = loadAccounts();
  const existingIdx = accounts.findIndex((a) => a.uid === data.account!.uid);
  const existing = existingIdx >= 0 ? accounts[existingIdx] : null;

  const adminRecord: UserAccount = {
    uid: data.account.uid,
    email: data.account.email,
    displayName: existing?.displayName || data.account.displayName,
    role: 'admin',
    provider: 'email',
    mustChangePassword: Boolean(data.mustChangePassword && settings.requireAdminPasswordChange),
    privacyConsentVersion: PRIVACY_POLICY_VERSION,
    privacyConsentAt: existing?.privacyConsentAt ?? now,
    termsAcceptedVersion: TERMS_OF_SERVICE_VERSION,
    dataProcessingAccepted: true,
    ageConfirmed: true,
    marketingOptIn: false,
    createdAt: existing?.createdAt ?? now,
    lastLoginAt: now,
    status: 'active',
    loginCount: (existing?.loginCount ?? 0) + 1,
  };

  if (existingIdx >= 0) {
    accounts[existingIdx] = adminRecord;
    saveAccounts(accounts);
  } else {
    saveAccounts([adminRecord, ...accounts]);
  }

  saveSession({
    uid: adminRecord.uid,
    role: 'admin',
    token: data.token,
    issuedAt: now,
    expiresAt: data.expiresAt ?? new Date(Date.now() + settings.adminIdleMinutes * 60_000).toISOString(),
    rememberMe,
  });

  return adminRecord;
}

export async function changeAdminPasswordViaApi(newPassword: string): Promise<{
  newPasswordHash: string;
  message: string;
}> {
  const meta = loadSessionMeta();
  if (!meta?.token) {
    throw new Error('Phiên quản trị không có mã xác thực máy chủ. Vui lòng đăng nhập lại.');
  }
  const res = await fetch('/api/admin-auth', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-CSRF-Token': getOrCreateCsrfToken(),
    },
    body: JSON.stringify({
      action: 'change-password',
      token: meta.token,
      newPassword,
    }),
  });
  const data = (await res.json()) as {
    ok: boolean;
    error?: string;
    newPasswordHash?: string;
    message?: string;
  };
  if (!res.ok || !data.ok) {
    throw new Error(data.error || 'Không thể đổi mật khẩu quản trị.');
  }
  const accounts = loadAccounts().map((a) =>
    a.uid === ADMIN_ACCOUNT_UID ? { ...a, mustChangePassword: false } : a
  );
  saveAccounts(accounts);
  return {
    newPasswordHash: data.newPasswordHash ?? '',
    message: data.message ?? 'Đã cập nhật mật khẩu quản trị.',
  };
}

export async function loginLocalAccount(
  emailRaw: string,
  password: string,
  loginTermsConfirmed = true,
  rememberMe = false
): Promise<UserAccount> {
  if (!loginTermsConfirmed) {
    throw new Error('Vui lòng xác nhận tuân thủ Điều khoản sử dụng & Chính sách bảo mật trước khi đăng nhập.');
  }
  const email = sanitizeText(emailRaw).toLowerCase();
  if (!email || !password) {
    throw new Error('Vui lòng nhập đầy đủ địa chỉ email và mật khẩu.');
  }

  const accounts = loadAccounts();
  const idx = accounts.findIndex((a) => a.email.toLowerCase() === email && a.provider === 'email');

  // If account is not a local learner (or is an admin account), try server-side Admin Auth API
  if (idx === -1 || accounts[idx].role === 'admin') {
    if (idx === -1) {
      try {
        return await loginAdminViaApi(email, password, rememberMe);
      } catch (err) {
        // If server rejected as non-admin or wrong password, surface clear error
        const msg = err instanceof Error ? err.message : '';
        if (msg.includes('quản trị')) {
          throw new Error('Email hoặc mật khẩu chưa chính xác. Hãy kiểm tra lại hoặc tạo tài khoản mới.');
        }
        throw err;
      }
    }
    return loginAdminViaApi(email, password, rememberMe);
  }

  const target = accounts[idx];
  if (target.status === 'suspended') {
    throw new Error('Tài khoản này đang bị tạm khóa bởi quản trị viên website.');
  }
  const hash = await hashPassword(password, target.uid);
  if (hash !== target.passwordHash) {
    throw new Error('Mật khẩu chưa chính xác. Vui lòng kiểm tra lại.');
  }

  const now = new Date().toISOString();
  const updated: UserAccount = {
    ...target,
    lastLoginAt: now,
    loginCount: (target.loginCount ?? 0) + 1,
  };
  accounts[idx] = updated;
  saveAccounts(accounts);

  const settings = loadSystemSettings();
  saveSession({
    uid: updated.uid,
    role: updated.role,
    issuedAt: now,
    expiresAt: new Date(Date.now() + settings.learnerIdleMinutes * 60_000).toISOString(),
    rememberMe,
  });
  return updated;
}

export async function loginWithOAuthProvider(
  provider: Extract<AuthProviderKind, 'google' | 'apple'>,
  consentAccepted: boolean,
  isRegisterFlow: boolean,
  termsAccepted = true,
  ageConfirmed = true,
  rememberMe = true
): Promise<{ account: UserAccount; isNew: boolean }> {
  if (isRegisterFlow && (!consentAccepted || !termsAccepted || !ageConfirmed)) {
    throw new Error(
      'Bạn bắt buộc phải tích đủ 3 ô xác nhận pháp lý trước khi đăng ký bằng Google hoặc Apple.'
    );
  }

  const remote = await signInWithOAuthPopup(provider);
  const accounts = loadAccounts();
  const idx = accounts.findIndex((a) => a.uid === remote.uid || a.email === remote.email);
  const now = new Date().toISOString();
  const settings = loadSystemSettings();

  if (idx >= 0) {
    const existing = accounts[idx];
    if (existing.status === 'suspended') {
      throw new Error('Tài khoản này đang bị tạm khóa.');
    }
    const updated: UserAccount = {
      ...existing,
      displayName: sanitizeText(remote.displayName) || existing.displayName,
      lastLoginAt: now,
      loginCount: (existing.loginCount ?? 0) + 1,
    };
    accounts[idx] = updated;
    saveAccounts(accounts);
    saveSession({
      uid: updated.uid,
      role: updated.role,
      issuedAt: now,
      expiresAt: new Date(Date.now() + settings.learnerIdleMinutes * 60_000).toISOString(),
      rememberMe,
    });
    return { account: updated, isNew: false };
  }

  if (!consentAccepted || !termsAccepted || !ageConfirmed) {
    await signOutFirebase();
    throw new Error(
      'Tài khoản này chưa đăng ký trên butmachsk.vercel.app. Hãy chuyển sang tab Đăng ký và xác nhận đầy đủ thỏa thuận bảo mật trước.'
    );
  }

  const created: UserAccount = {
    uid: remote.uid,
    email: remote.email,
    displayName: sanitizeText(remote.displayName) || 'Học viên HSK',
    role: 'learner',
    provider,
    privacyConsentVersion: PRIVACY_POLICY_VERSION,
    privacyConsentAt: now,
    termsAcceptedVersion: TERMS_OF_SERVICE_VERSION,
    dataProcessingAccepted: true,
    ageConfirmed: true,
    marketingOptIn: false,
    createdAt: now,
    lastLoginAt: now,
    status: 'active',
    loginCount: 1,
  };
  saveAccounts([created, ...accounts]);
  saveSession({
    uid: created.uid,
    role: 'learner',
    issuedAt: now,
    expiresAt: new Date(Date.now() + settings.learnerIdleMinutes * 60_000).toISOString(),
    rememberMe,
  });
  return { account: created, isNew: true };
}

export async function logoutAccount(): Promise<void> {
  clearSession();
  await signOutFirebase();
}

export function toggleAccountStatus(uid: string): UserAccount[] {
  if (uid === ADMIN_ACCOUNT_UID) return loadAccounts();
  const accounts = loadAccounts().map((a) =>
    a.uid === uid
      ? { ...a, status: (a.status === 'active' ? 'suspended' : 'active') as 'active' | 'suspended' }
      : a
  );
  saveAccounts(accounts);
  if (loadSessionUid() === uid) {
    const target = accounts.find((a) => a.uid === uid);
    if (target?.status === 'suspended') clearSession();
  }
  return accounts;
}

export function updateAccountRole(uid: string, nextRole: UserRole): UserAccount[] {
  if (uid === ADMIN_ACCOUNT_UID) return loadAccounts();
  const accounts = loadAccounts().map((a) =>
    a.uid === uid ? { ...a, role: nextRole } : a
  );
  saveAccounts(accounts);
  return accounts;
}

export function updateAccountMarketingPreference(uid: string, marketingOptIn: boolean): UserAccount[] {
  const accounts = loadAccounts().map((a) =>
    a.uid === uid ? { ...a, marketingOptIn } : a
  );
  saveAccounts(accounts);
  return accounts;
}

export function deleteAccountAndData(uid: string): UserAccount[] {
  if (uid === ADMIN_ACCOUNT_UID) {
    throw new Error('Không thể xóa tài khoản Quản trị viên gốc của hệ thống.');
  }
  const accounts = loadAccounts().filter((a) => a.uid !== uid);
  saveAccounts(accounts);
  try {
    localStorage.removeItem(`butmac_hsk_store_u_${uid}`);
  } catch {
    // ignore
  }
  if (loadSessionUid() === uid) {
    clearSession();
  }
  return accounts;
}
