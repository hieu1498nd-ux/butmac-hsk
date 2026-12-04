import { useState } from 'react';
import type { AppTab, UserAccount } from '../types';
import {
  loginLocalAccount,
  loginWithOAuthProvider,
  logoutAccount,
  PRIVACY_POLICY_VERSION,
  registerLocalAccount,
} from '../services/auth';
import { isFirebaseConfigured } from '../services/firebase';

interface AuthViewProps {
  activeAccount: UserAccount | null;
  onAuthChange: (account: UserAccount | null, eventKind: 'register' | 'login' | 'logout') => void;
  onNavigate: (tab: AppTab) => void;
}

function GoogleMark() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M21 12.2c0-.7-.1-1.3-.2-2H12v3.8h5a4.4 4.4 0 01-1.9 2.9v2.4h3.1c1.8-1.7 2.8-4.1 2.8-7.1z" />
      <path d="M12 21.5c2.5 0 4.6-.8 6.2-2.2l-3.1-2.4c-.8.6-1.9.9-3.1.9-2.4 0-4.4-1.6-5.1-3.8H3.7v2.5A9.4 9.4 0 0012 21.5z" />
      <path d="M6.9 14a5.6 5.6 0 010-4V7.5H3.7a9.4 9.4 0 000 9l3.2-2.5z" />
      <path d="M12 6.2c1.4 0 2.6.5 3.6 1.4l2.7-2.7A9.3 9.3 0 0012 2.5a9.4 9.4 0 00-8.3 5l3.2 2.5c.7-2.2 2.7-3.8 5.1-3.8z" />
    </svg>
  );
}

function AppleMark() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M16.4 12.7c0-2.1 1.7-3.1 1.8-3.2-1-1.4-2.5-1.6-3-1.7-1.3-.1-2.5.8-3.1.8-.6 0-1.6-.7-2.7-.7-1.4 0-2.6.8-3.3 2-.1.2-1.4 2.5-.3 5.9.5 1.5 1.3 3.1 2.3 3.1.9 0 1.3-.6 2.5-.6 1.2 0 1.5.6 2.5.6 1 0 1.7-1.5 2.3-2.9.7-1.5 1-3 1-3.1-.1 0-2-.8-2-3.2zM14.3 6.3c.6-.7 1-1.7.9-2.7-.9 0-1.9.6-2.5 1.3-.5.6-1 1.6-.9 2.6 1 .1 2-.5 2.5-1.2z" />
    </svg>
  );
}

export function AuthView({ activeAccount, onAuthChange, onNavigate }: AuthViewProps) {
  const [mode, setMode] = useState<'login' | 'register'>('register');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  const firebaseReady = isFirebaseConfigured();

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    setBusy(true);
    try {
      if (mode === 'register') {
        const created = await registerLocalAccount({
          displayName,
          email,
          password,
          consentAccepted,
        });
        onAuthChange(created, 'register');
        setInfoMsg('Đăng ký thành công. Dữ liệu học tập sẽ lưu riêng cho tài khoản của bạn.');
        setPassword('');
      } else {
        const signed = await loginLocalAccount(email, password);
        onAuthChange(signed, 'login');
        setInfoMsg('Đăng nhập thành công.');
        setPassword('');
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Không thể xác thực tài khoản.');
    } finally {
      setBusy(false);
    }
  };

  const handleOAuth = async (provider: 'google' | 'apple') => {
    setErrorMsg('');
    setInfoMsg('');
    if (mode === 'register' && !consentAccepted) {
      setErrorMsg(
        `Bạn bắt buộc phải đánh dấu đồng ý Chính sách bảo mật (${PRIVACY_POLICY_VERSION}) trước khi đăng ký bằng ${
          provider === 'google' ? 'Google' : 'Apple'
        }.`
      );
      return;
    }
    setBusy(true);
    try {
      const { account, isNew } = await loginWithOAuthProvider(
        provider,
        consentAccepted,
        mode === 'register'
      );
      onAuthChange(account, isNew ? 'register' : 'login');
      setInfoMsg(
        isNew
          ? `Đăng ký và đăng nhập bằng ${provider === 'google' ? 'Google' : 'Apple'} thành công.`
          : `Đăng nhập bằng ${provider === 'google' ? 'Google' : 'Apple'} thành công.`
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Đăng nhập OAuth thất bại.');
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    await logoutAccount();
    onAuthChange(null, 'logout');
    setInfoMsg('Đã đăng xuất. Bạn vẫn có thể học ở chế độ khách.');
  };

  return (
    <div className="stack-lg">
      <div className="page-head">
        <div>
          <h1>Tài khoản học viên — Đăng ký &amp; Đăng nhập</h1>
          <p className="page-meta">
            Hỗ trợ đăng nhập Google, Apple (khi gắn khóa Firebase OAuth) và tài khoản Email bảo mật cục bộ.
          </p>
        </div>
        <button type="button" className="btn btn-sm" onClick={() => onNavigate('privacy')}>
          Đọc toàn văn Chính sách bảo mật
        </button>
      </div>

      {activeAccount ? (
        <section className="band stack-md">
          <div className="row-between">
            <div>
              <h2 style={{ margin: 0, fontSize: '1.15rem' }}>{activeAccount.displayName}</h2>
              <p className="page-meta" style={{ margin: '2px 0 0' }}>
                {activeAccount.email} · Phương thức: <strong>{activeAccount.provider.toUpperCase()}</strong>
              </p>
            </div>
            <span className="tag tag-jade">Đang đăng nhập</span>
          </div>

          <dl className="spec-grid">
            <div>
              <dt>Thỏa thuận bảo mật đã ký</dt>
              <dd>{activeAccount.privacyConsentVersion}</dd>
            </div>
            <div>
              <dt>Thời điểm đồng ý</dt>
              <dd>{new Date(activeAccount.privacyConsentAt).toLocaleString('vi-VN')}</dd>
            </div>
            <div>
              <dt>Số phiên đăng nhập</dt>
              <dd>{activeAccount.loginCount} lượt</dd>
            </div>
            <div>
              <dt>Đăng nhập gần nhất</dt>
              <dd>{new Date(activeAccount.lastLoginAt).toLocaleString('vi-VN')}</dd>
            </div>
          </dl>

          <div className="row">
            <button type="button" className="btn btn-primary" onClick={() => onNavigate('ranking')}>
              Xem thứ hạng học tập của tôi
            </button>
            <button type="button" className="btn" onClick={() => onNavigate('analytics')}>
              Xem nhật ký hoạt động
            </button>
            <button type="button" className="btn" onClick={handleLogout}>
              Đăng xuất tài khoản
            </button>
          </div>
        </section>
      ) : (
        <div className="split-2">
          <section className="band stack-md">
            <div className="row" role="tablist" aria-label="Chọn đăng ký hoặc đăng nhập">
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'register'}
                className={`btn btn-sm ${mode === 'register' ? 'btn-primary' : ''}`}
                onClick={() => {
                  setMode('register');
                  setErrorMsg('');
                }}
              >
                Đăng ký tài khoản mới
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'login'}
                className={`btn btn-sm ${mode === 'login' ? 'btn-primary' : ''}`}
                onClick={() => {
                  setMode('login');
                  setErrorMsg('');
                }}
              >
                Đăng nhập
              </button>
            </div>

            {mode === 'register' && (
              <div className="consent-box stack-sm">
                <label className="check-label" htmlFor="privacy-consent-checkbox">
                  <input
                    id="privacy-consent-checkbox"
                    type="checkbox"
                    checked={consentAccepted}
                    onChange={(e) => setConsentAccepted(e.target.checked)}
                  />
                  <span>
                    Tôi đã đọc và đồng ý với{' '}
                    <a
                      href="?tab=privacy"
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate('privacy');
                      }}
                    >
                      Chính sách bảo mật &amp; Thỏa thuận người dùng ({PRIVACY_POLICY_VERSION})
                    </a>
                    . <strong style={{ color: 'var(--seal)' }}>(Bắt buộc trước khi đăng ký)</strong>
                  </span>
                </label>
                <details>
                  <summary style={{ cursor: 'pointer', fontSize: '0.88rem', color: 'var(--ink-muted)' }}>
                    Tóm tắt cam kết bảo mật dữ liệu
                  </summary>
                  <p className="page-meta" style={{ marginTop: 6 }}>
                    Chúng tôi chỉ lưu tên hiển thị, email, tiến độ học HSK 1–6, điểm thi thử và mốc thời gian truy cập để phục vụ thống kê và xếp hạng học tập. Không bán dữ liệu cho bên thứ ba; bạn có quyền xuất JSON hoặc xóa dữ liệu bất kỳ lúc nào.
                  </p>
                </details>
              </div>
            )}

            <div className="stack-sm">
              <div className="row">
                <button
                  type="button"
                  className="btn"
                  style={{ flex: '1 1 200px' }}
                  disabled={busy || (mode === 'register' && !consentAccepted)}
                  onClick={() => handleOAuth('google')}
                >
                  <GoogleMark />
                  {mode === 'register' ? 'Đăng ký bằng Google' : 'Đăng nhập bằng Google'}
                </button>
                <button
                  type="button"
                  className="btn"
                  style={{ flex: '1 1 200px' }}
                  disabled={busy || (mode === 'register' && !consentAccepted)}
                  onClick={() => handleOAuth('apple')}
                >
                  <AppleMark />
                  {mode === 'register' ? 'Đăng ký bằng Apple' : 'Đăng nhập bằng Apple'}
                </button>
              </div>

              {!firebaseReady && (
                <div className="notice notice-warn">
                  <strong>Trạng thái Google / Apple OAuth:</strong> Bản tĩnh GitHub Pages hiện chưa gắn khóa Firebase dự án của bạn, nên hai nút Google/Apple đang chờ cấu hình biến môi trường{' '}
                  <code>VITE_FIREBASE_API_KEY</code>, <code>VITE_FIREBASE_AUTH_DOMAIN</code>,{' '}
                  <code>VITE_FIREBASE_PROJECT_ID</code> trong GitHub Secrets. Bạn có thể đăng ký ngay bằng Email bên dưới để dùng đầy đủ tính năng xếp hạng và theo dõi hoạt động.
                </div>
              )}
            </div>

            <form className="stack-md" onSubmit={handleEmailSubmit} noValidate>
              {mode === 'register' && (
                <div className="field">
                  <label htmlFor="auth-name">Tên hiển thị</label>
                  <input
                    id="auth-name"
                    type="text"
                    autoComplete="name"
                    className="input"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Ví dụ: Minh Hằng"
                  />
                </div>
              )}

              <div className="field">
                <label htmlFor="auth-email">Địa chỉ Email</label>
                <input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  className="input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tenban@example.com"
                />
              </div>

              <div className="field">
                <label htmlFor="auth-password">Mật khẩu (tối thiểu 6 ký tự)</label>
                <input
                  id="auth-password"
                  type="password"
                  autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                  className="input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              {errorMsg && (
                <div className="notice notice-err" role="alert">
                  {errorMsg}
                </div>
              )}
              {infoMsg && <div className="notice notice-ok">{infoMsg}</div>}

              <div>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={busy || (mode === 'register' && !consentAccepted)}
                >
                  {mode === 'register' ? 'Tạo tài khoản học tập' : 'Đăng nhập bằng Email'}
                </button>
              </div>
            </form>
          </section>

          <aside className="band stack-md">
            <h2 style={{ margin: 0, fontSize: '1.08rem' }}>
              Hướng dẫn bật Google &amp; Apple thật (Firebase)
            </h2>
            <p className="page-meta" style={{ margin: 0 }}>
              Mã nguồn đã tích hợp sẵn Firebase Auth (`GoogleAuthProvider`, `OAuthProvider('apple.com')`) và Cloud Firestore. Để kích hoạt cho toàn bộ người học trên link GitHub Pages:
            </p>
            <ol style={{ margin: 0, paddingLeft: 20, fontSize: '0.92rem' }} className="stack-sm">
              <li>Tạo dự án miễn phí trên Firebase Console và bật Sign-in providers: Google và Apple.</li>
              <li>Thêm tên miền <code>hieu1498nd-ux.github.io</code> vào mục Authorized domains của Firebase Auth.</li>
              <li>
                Vào GitHub Repo → Settings → Secrets and variables → Actions, thêm 4 biến:{' '}
                <code>VITE_FIREBASE_API_KEY</code>, <code>VITE_FIREBASE_AUTH_DOMAIN</code>,{' '}
                <code>VITE_FIREBASE_PROJECT_ID</code>, <code>VITE_FIREBASE_APP_ID</code> rồi chạy lại workflow Deploy.
              </li>
            </ol>
          </aside>
        </div>
      )}
    </div>
  );
}
