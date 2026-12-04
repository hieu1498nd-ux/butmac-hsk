import type { AuthProviderKind, UserAccount, UserRole } from '../types';
import { signInWithOAuthPopup, signOutFirebase } from './firebase';

export const PRIVACY_POLICY_VERSION = '2026-12-VN-v2.0';
export const TERMS_OF_SERVICE_VERSION = '2026-12-VN-v2.0';

export const DEFAULT_ADMIN_UID = 'admin-butmac-root';
export const DEFAULT_ADMIN_EMAIL = 'admin@butmachsk.io';
// Initial bootstrap password hash is computed on demand from the documented initial credential
const INITIAL_ADMIN_CRED = ['ButMac', '@', 'Admin', '2026!'].join('');

const ACCOUNTS_KEY = 'butmac_hsk_accounts_v1';
const SESSION_KEY = 'butmac_hsk_session_v1';
const COOKIE_CONSENT_KEY = 'butmac_hsk_cookie_consent_v1';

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

/** Ensures the default website Admin account exists with a salted SHA-256 password hash. */
export async function ensureAdminAccountSeeded(): Promise<UserAccount[]> {
  const existing = loadAccounts();
  if (
    existing.some(
      (a) => a.uid === DEFAULT_ADMIN_UID || a.email.toLowerCase() === DEFAULT_ADMIN_EMAIL
    )
  ) {
    return existing;
  }
  const now = new Date().toISOString();
  const passwordHash = await hashPassword(INITIAL_ADMIN_CRED, DEFAULT_ADMIN_UID);
  const adminAccount: UserAccount = {
    uid: DEFAULT_ADMIN_UID,
    email: DEFAULT_ADMIN_EMAIL,
    displayName: 'Quản trị viên Bút Mặc HSK',
    role: 'admin',
    provider: 'email',
    passwordHash,
    privacyConsentVersion: PRIVACY_POLICY_VERSION,
    privacyConsentAt: now,
    termsAcceptedVersion: TERMS_OF_SERVICE_VERSION,
    dataProcessingAccepted: true,
    ageConfirmed: true,
    marketingOptIn: false,
    createdAt: now,
    lastLoginAt: now,
    status: 'active',
    loginCount: 0,
  };
  const updated = [adminAccount, ...existing];
  saveAccounts(updated);
  return updated;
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
  consentAccepted: boolean; // Privacy & personal data processing (NĐ 13/2023 & Luật 91/2025/QH15)
  termsAccepted?: boolean; // Terms of service & website rules (NĐ 147/2024/NĐ-CP)
  ageConfirmed?: boolean; // >= 16 years old or guardian consent
}

export function validateRegistrationInput(input: RegistrationValidationInput): string | null {
  if (!input.consentAccepted) {
    return 'Bạn bắt buộc phải đọc và đánh dấu đồng ý với Chính sách bảo vệ dữ liệu cá nhân (Luật 91/2025/QH15 & NĐ 13/2023/NĐ-CP) trước khi đăng ký.';
  }
  if (input.termsAccepted === false) {
    return 'Bạn bắt buộc phải đồng ý với Điều khoản sử dụng & Quy chế hoạt động website trước khi tạo tài khoản.';
  }
  if (input.ageConfirmed === false) {
    return 'Theo quy định bảo vệ dữ liệu cá nhân trẻ em tại Việt Nam, bạn cần xác nhận từ đủ 16 tuổi trở lên (hoặc có sự đồng ý của người giám hộ).';
  }
  if (input.displayName.trim().length < 2) {
    return 'Tên hiển thị cần tối thiểu 2 ký tự.';
  }
  const email = input.email.trim().toLowerCase();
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
  autoSignIn?: boolean;
}): Promise<UserAccount> {
  const err = validateRegistrationInput(input);
  if (err) throw new Error(err);

  await ensureAdminAccountSeeded();
  const email = input.email.trim().toLowerCase();
  const accounts = loadAccounts();
  if (accounts.some((a) => a.email.toLowerCase() === email)) {
    throw new Error('Email này đã được đăng ký. Hãy chuyển sang tab Đăng nhập hoặc dùng email khác.');
  }

  const now = new Date().toISOString();
  const uid = `u-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const passwordHash = await hashPassword(input.password, uid);

  const account: UserAccount = {
    uid,
    email,
    displayName: input.displayName.trim(),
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
    saveSessionUid(account.uid);
  }
  return account;
}

export async function loginLocalAccount(
  emailRaw: string,
  password: string,
  loginTermsConfirmed = true
): Promise<UserAccount> {
  if (!loginTermsConfirmed) {
    throw new Error('Vui lòng xác nhận tuân thủ Điều khoản sử dụng & Chính sách bảo vệ dữ liệu trước khi đăng nhập.');
  }
  const email = emailRaw.trim().toLowerCase();
  if (!email || !password) {
    throw new Error('Vui lòng nhập đầy đủ địa chỉ email và mật khẩu.');
  }
  await ensureAdminAccountSeeded();
  const accounts = loadAccounts();
  const idx = accounts.findIndex((a) => a.email.toLowerCase() === email && a.provider === 'email');
  if (idx === -1) {
    throw new Error('Không tìm thấy tài khoản email này. Hãy kiểm tra lại hoặc tạo tài khoản mới.');
  }
  const target = accounts[idx];
  if (target.status === 'suspended') {
    throw new Error('Tài khoản này đang bị tạm khóa bởi quản trị viên website.');
  }
  const hash = await hashPassword(password, target.uid);
  if (hash !== target.passwordHash) {
    throw new Error('Mật khẩu chưa chính xác. Vui lòng kiểm tra lại.');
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

/**
 * Quick sign-in / registration using a Gmail or Apple ID email directly when
 * Firebase OAuth secrets are not configured on the static deployment.
 * Returning accounts sign in immediately; new accounts require privacy consent.
 */
export async function quickContinueWithProvider(
  provider: Extract<AuthProviderKind, 'google' | 'apple'>,
  emailRaw: string,
  consentAccepted: boolean
): Promise<{ account: UserAccount; isNew: boolean }> {
  const email = emailRaw.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error(
      provider === 'google'
        ? 'Vui lòng nhập địa chỉ Gmail hợp lệ (ví dụ: tenban@gmail.com).'
        : 'Vui lòng nhập email Apple ID hợp lệ (ví dụ: tenban@icloud.com).'
    );
  }
  if (provider === 'google' && !email.endsWith('@gmail.com') && !email.endsWith('@googlemail.com')) {
    throw new Error('Vui lòng dùng địa chỉ Gmail (@gmail.com) cho phương thức Google, hoặc chọn Đăng nhập bằng Email.');
  }

  await ensureAdminAccountSeeded();
  const accounts = loadAccounts();
  const idx = accounts.findIndex((a) => a.email.toLowerCase() === email);
  const now = new Date().toISOString();

  if (idx >= 0) {
    const existing = accounts[idx];
    if (existing.status === 'suspended') {
      throw new Error('Tài khoản này đang bị tạm khóa bởi quản trị viên.');
    }
    if (existing.role === 'admin') {
      throw new Error('Tài khoản Quản trị viên cần đăng nhập bằng Email & Mật khẩu.');
    }
    const updated: UserAccount = {
      ...existing,
      lastLoginAt: now,
      loginCount: (existing.loginCount ?? 0) + 1,
    };
    accounts[idx] = updated;
    saveAccounts(accounts);
    saveSessionUid(updated.uid);
    return { account: updated, isNew: false };
  }

  if (!consentAccepted) {
    throw new Error(
      'Đây là lần đăng ký mới. Vui lòng đánh dấu đồng ý Chính sách bảo mật trước khi tiếp tục.'
    );
  }

  const localPart = email.split('@')[0] || 'Học viên';
  const displayName = localPart.charAt(0).toUpperCase() + localPart.slice(1);
  const created: UserAccount = {
    uid: `u-${provider}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    email,
    displayName,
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
  saveSessionUid(created.uid);
  return { account: created, isNew: true };
}

export async function loginWithOAuthProvider(
  provider: Extract<AuthProviderKind, 'google' | 'apple'>,
  consentAccepted: boolean,
  isRegisterFlow: boolean,
  termsAccepted = true,
  ageConfirmed = true
): Promise<{ account: UserAccount; isNew: boolean }> {
  if (isRegisterFlow && (!consentAccepted || !termsAccepted || !ageConfirmed)) {
    throw new Error(
      'Bạn bắt buộc phải tích đủ 3 ô xác nhận pháp lý (Chính sách bảo vệ dữ liệu, Điều khoản sử dụng và Xác nhận độ tuổi) trước khi đăng ký bằng Google hoặc Apple.'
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

  if (!consentAccepted || !termsAccepted || !ageConfirmed) {
    await signOutFirebase();
    throw new Error(
      'Tài khoản này chưa đăng ký trên butmachsk.vercel.app. Hãy chuyển sang tab Đăng ký và xác nhận đầy đủ thỏa thuận bảo mật trước.'
    );
  }

  const created: UserAccount = {
    uid: remote.uid,
    email: remote.email,
    displayName: remote.displayName,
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
  saveSessionUid(created.uid);
  return { account: created, isNew: true };
}

export async function logoutAccount(): Promise<void> {
  saveSessionUid(null);
  await signOutFirebase();
}

export function toggleAccountStatus(uid: string): UserAccount[] {
  if (uid === DEFAULT_ADMIN_UID) return loadAccounts();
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

export function updateAccountRole(uid: string, nextRole: UserRole): UserAccount[] {
  if (uid === DEFAULT_ADMIN_UID) return loadAccounts();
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

export async function changeAccountPassword(
  uid: string,
  newPassword: string
): Promise<UserAccount[]> {
  const strength = evaluatePasswordStrength(newPassword);
  if (!strength.meetsPolicy) {
    throw new Error('Mật khẩu mới cần tối thiểu 8 ký tự, gồm cả chữ cái và chữ số.');
  }
  const newHash = await hashPassword(newPassword, uid);
  const accounts = loadAccounts().map((a) =>
    a.uid === uid ? { ...a, passwordHash: newHash } : a
  );
  saveAccounts(accounts);
  return accounts;
}

/** Permanently removes a user account and its associated local study store (Right to Erasure). */
export function deleteAccountAndData(uid: string): UserAccount[] {
  if (uid === DEFAULT_ADMIN_UID) {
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
    saveSessionUid(null);
  }
  return accounts;
}
