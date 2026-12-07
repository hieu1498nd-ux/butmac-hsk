import crypto from 'node:crypto';

interface IncomingReq {
  method?: string;
  body?: unknown;
  headers?: Record<string, string | string[] | undefined>;
  on?: (event: string, cb: (chunk: Buffer) => void) => void;
}

interface OutgoingRes {
  statusCode: number;
  setHeader: (name: string, value: string) => void;
  end: (body?: string) => void;
}

const DEFAULT_SALT = 'butmac-vn-salt-2026';
// Precomputed SHA-256 of initial seeded admin credential (configurable via ADMIN_PASSWORD_HASH env var)
const FALLBACK_HASH = '87d4111c06b14bf6e00cf06bc386fd8d25b74243c6573333b4df9cb3799297b4';

let runtimeHashOverride: string | null = null;
let runtimePasswordChanged = false;

function getAdminConfig() {
  const email = (process.env.ADMIN_EMAIL || 'admin@butmachsk.io').trim().toLowerCase();
  const salt = process.env.ADMIN_PASSWORD_SALT || DEFAULT_SALT;
  const passwordHash = runtimeHashOverride || process.env.ADMIN_PASSWORD_HASH || FALLBACK_HASH;
  const sessionSecret = process.env.ADMIN_SESSION_SECRET || 'butmac-session-secret-change-in-prod';
  return { email, salt, passwordHash, sessionSecret };
}

function sha256Hex(password: string, salt: string): string {
  return crypto.createHash('sha256').update(`${salt}:${password}`).digest('hex');
}

function timingSafeHexEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function signToken(payload: Record<string, unknown>, secret: string): string {
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyToken(token: string, secret: string): Record<string, unknown> | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', secret).update(encoded).digest('base64url');
  if (!timingSafeHexEqual(sig, expectedSig)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as Record<string, unknown>;
    if (typeof parsed.exp === 'number' && Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

async function readBody(req: IncomingReq): Promise<Record<string, unknown>> {
  if (req.body && typeof req.body === 'object') {
    return req.body as Record<string, unknown>;
  }
  return new Promise((resolve) => {
    const chunks: Buffer[] = [];
    if (!req.on) {
      resolve({});
      return;
    }
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? (JSON.parse(raw) as Record<string, unknown>) : {});
      } catch {
        resolve({});
      }
    });
  });
}

function sendJson(res: OutgoingRes, status: number, payload: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

export default async function handler(req: IncomingReq, res: OutgoingRes) {
  if (req.method !== 'POST') {
    sendJson(res, 405, { ok: false, error: 'Method not allowed' });
    return;
  }

  const body = await readBody(req);
  const action = typeof body.action === 'string' ? body.action : 'login';
  const cfg = getAdminConfig();

  if (action === 'login') {
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';
    const ttlMinutes = typeof body.ttlMinutes === 'number' ? Math.max(5, Math.min(120, body.ttlMinutes)) : 15;

    if (!email || !password) {
      sendJson(res, 400, { ok: false, error: 'Vui lòng nhập đầy đủ email và mật khẩu quản trị.' });
      return;
    }

    const candidateHash = sha256Hex(password, cfg.salt);
    const emailMatches = email === cfg.email;
    const passMatches = timingSafeHexEqual(candidateHash, cfg.passwordHash);

    if (!emailMatches || !passMatches) {
      sendJson(res, 401, { ok: false, error: 'Email hoặc mật khẩu quản trị chưa chính xác.' });
      return;
    }

    const now = Date.now();
    const exp = now + ttlMinutes * 60_000;
    const token = signToken({ uid: 'admin-butmac-root', email: cfg.email, role: 'admin', exp }, cfg.sessionSecret);
    const mustChangePassword = !runtimePasswordChanged && !process.env.ADMIN_PASSWORD_HASH;

    sendJson(res, 200, {
      ok: true,
      token,
      expiresAt: new Date(exp).toISOString(),
      mustChangePassword,
      account: {
        uid: 'admin-butmac-root',
        email: cfg.email,
        displayName: 'Quản trị viên Bút Mặc HSK',
        role: 'admin',
      },
    });
    return;
  }

  if (action === 'verify') {
    const token = typeof body.token === 'string' ? body.token : '';
    const verified = verifyToken(token, cfg.sessionSecret);
    if (!verified) {
      sendJson(res, 401, { ok: false, error: 'Phiên quản trị đã hết hạn hoặc không hợp lệ.' });
      return;
    }
    sendJson(res, 200, { ok: true, claims: verified });
    return;
  }

  if (action === 'change-password') {
    const token = typeof body.token === 'string' ? body.token : '';
    const newPassword = typeof body.newPassword === 'string' ? body.newPassword : '';
    const verified = verifyToken(token, cfg.sessionSecret);
    if (!verified) {
      sendJson(res, 401, { ok: false, error: 'Phiên quản trị không hợp lệ. Vui lòng đăng nhập lại.' });
      return;
    }
    if (newPassword.length < 8 || !/[A-Za-z]/.test(newPassword) || !/\d/.test(newPassword)) {
      sendJson(res, 400, { ok: false, error: 'Mật khẩu mới cần tối thiểu 8 ký tự gồm cả chữ cái và chữ số.' });
      return;
    }
    const nextHash = sha256Hex(newPassword, cfg.salt);
    runtimeHashOverride = nextHash;
    runtimePasswordChanged = true;
    sendJson(res, 200, {
      ok: true,
      newPasswordHash: nextHash,
      message: 'Đã cập nhật mật khẩu Admin cho phiên máy chủ hiện tại. Để lưu vĩnh viễn khi khởi động lại, hãy cập nhật biến môi trường ADMIN_PASSWORD_HASH.',
    });
    return;
  }

  sendJson(res, 400, { ok: false, error: 'Unsupported action' });
}
