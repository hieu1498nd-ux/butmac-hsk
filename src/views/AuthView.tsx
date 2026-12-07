import { useState } from 'react';
import type { AppTab, StudyStore, UserAccount } from '../types';
import {
  ADMIN_ACCOUNT_UID,
  deleteAccountAndData,
  evaluatePasswordStrength,
  loginLocalAccount,
  loginWithOAuthProvider,
  logoutAccount,
  PRIVACY_POLICY_VERSION,
  registerLocalAccount,
  TERMS_OF_SERVICE_VERSION,
  updateAccountMarketingPreference,
} from '../services/auth';
import { isFirebaseConfigured } from '../services/firebase';
import { sanitizeText } from '../utils/chinese';

interface AuthViewProps {
  activeAccount: UserAccount | null;
  activeStore: StudyStore;
  onAuthChange: (account: UserAccount | null, eventKind: 'register' | 'login' | 'logout') => void;
  onAccountDeleted: (uid: string) => void;
  onExportPersonalData: () => void;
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

export function AuthView({
  activeAccount,
  activeStore,
  onAuthChange,
  onAccountDeleted,
  onExportPersonalData,
  onNavigate,
}: AuthViewProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  const [consentAccepted, setConsentAccepted] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [ageConfirmed, setAgeConfirmed] = useState(false);
  const [marketingOptIn, setMarketingOptIn] = useState(false);
  const [loginTermsConfirmed, setLoginTermsConfirmed] = useState(true);

  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const passwordMeter = evaluatePasswordStrength(password);
  const firebaseReady = isFirebaseConfigured();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    setBusy(true);
    try {
      const cleanEmail = sanitizeText(email).trim();
      const cleanName = sanitizeText(displayName).trim();

      if (mode === 'register') {
        const acc = await registerLocalAccount({
          displayName: cleanName,
          email: cleanEmail,
          password,
          confirmPassword,
          consentAccepted,
          termsAccepted,
          ageConfirmed,
          marketingOptIn,
          rememberMe,
        });
        onAuthChange(acc, 'register');
        setInfoMsg(`Đăng ký thành công! Chào mừng ${acc.displayName} đến với Bút Mặc HSK.`);
      } else {
        const acc = await loginLocalAccount(cleanEmail, password, loginTermsConfirmed, rememberMe);
        onAuthChange(acc, 'login');
        if (acc.role === 'admin') {
          setInfoMsg('Đã đăng nhập quyền Quản trị viên. Đang sẵn sàng truy cập trang /admin.');
        } else {
          setInfoMsg(`Chào mừng trở lại, ${acc.displayName}!`);
        }
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Có lỗi xảy ra, vui lòng thử lại.');
    } finally {
      setBusy(false);
    }
  };

  const handleOAuth = async (provider: 'google' | 'apple') => {
    setErrorMsg('');
    setInfoMsg('');
    if (mode === 'register' && (!consentAccepted || !termsAccepted || !ageConfirmed)) {
      setErrorMsg(
        'Vui lòng xác nhận đủ 3 mục đồng thuận bảo mật, điều khoản và độ tuổi trước khi tạo tài khoản.'
      );
      return;
    }
    if (mode === 'login' && !loginTermsConfirmed) {
      setErrorMsg('Vui lòng tích chọn xác nhận tuân thủ Điều khoản & Chính sách bảo mật.');
      return;
    }
    setBusy(true);
    try {
      const res = await loginWithOAuthProvider(
        provider,
        mode === 'register' ? consentAccepted : true,
        mode === 'register',
        mode === 'register' ? termsAccepted : true,
        mode === 'register' ? ageConfirmed : true,
        rememberMe
      );
      onAuthChange(res.account, res.isNew ? 'register' : 'login');
      setInfoMsg(`Đã đăng nhập thành công bằng ${provider === 'google' ? 'Google' : 'Apple'}.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Không thể đăng nhập bằng dịch vụ này.');
    } finally {
      setBusy(false);
    }
  };

  if (activeAccount) {
    const masteredCount = Object.values(activeStore.vocabMastery).filter(
      (s) => s === 'mastered'
    ).length;

    return (
      <div className="stack-lg">
        <div className="page-head">
          <div>
            <h1>Tài khoản &amp; Bảo mật</h1>
            <p className="page-meta">
              Quản lý thông tin cá nhân, sao lưu tiến độ và kiểm soát quyền riêng tư dữ liệu của bạn.
            </p>
          </div>
          <div className="row">
            <button type="button" className="btn" onClick={() => onNavigate('profile')}>
              Hồ sơ &amp; Thành tích
            </button>
            {activeAccount.role === 'admin' && (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onNavigate('admin')}
              >
                Mở trang Quản trị
              </button>
            )}
            <button
              type="button"
              className="btn"
              onClick={async () => {
                await logoutAccount();
                onAuthChange(null, 'logout');
              }}
            >
              Đăng xuất
            </button>
          </div>
        </div>

        <div className="split-2">
          <section className="band stack-md">
            <div className="row-between">
              <h2 style={{ margin: 0, fontSize: '1.1rem' }}>Thông tin tài khoản</h2>
              <span className={`tag ${activeAccount.role === 'admin' ? 'tag-warn' : 'tag-jade'}`}>
                {activeAccount.role === 'admin' ? 'Quản trị viên' : 'Học viên'}
              </span>
            </div>
            <dl className="spec-grid">
              <div>
                <dt>Tên hiển thị</dt>
                <dd>{activeAccount.displayName}</dd>
              </div>
              <div>
                <dt>Email</dt>
                <dd>{activeAccount.email}</dd>
              </div>
              <div>
                <dt>Số từ đã thuộc</dt>
                <dd>{masteredCount} từ</dd>
              </div>
              <div>
                <dt>Chuỗi hiện tại</dt>
                <dd>🔥 {activeStore.streak.current} ngày</dd>
              </div>
            </dl>
          </section>

          <section className="band stack-md">
            <h2 style={{ margin: 0, fontSize: '1.1rem' }}>Quyền riêng tư &amp; Dữ liệu cá nhân</h2>
            <p className="muted small" style={{ margin: 0 }}>
              Phiên bản chính sách bảo mật đang áp dụng: <strong>{PRIVACY_POLICY_VERSION}</strong>.
              Mật khẩu được mã hóa an toàn bằng hàm băm SHA-256 kèm salt riêng biệt và tự động đăng xuất khi không thao tác.
            </p>
            <label className="check-label">
              <input
                type="checkbox"
                checked={activeAccount.marketingOptIn}
                onChange={(e) => {
                  const updated = updateAccountMarketingPreference(
                    activeAccount.uid,
                    e.target.checked
                  );
                  const current = updated.find((a) => a.uid === activeAccount.uid) ?? null;
                  if (current) onAuthChange(current, 'login');
                }}
              />
              <span>Nhận nhắc nhở ôn tập và mẹo thi HSK qua email (tùy chọn)</span>
            </label>
            <div className="row-wrap">
              <button type="button" className="btn btn-sm" onClick={onExportPersonalData}>
                Tải về dữ liệu học tập (JSON)
              </button>
              <button type="button" className="btn btn-sm" onClick={() => onNavigate('privacy')}>
                Xem Chính sách bảo mật
              </button>
              {activeAccount.uid !== ADMIN_ACCOUNT_UID && (
                <button
                  type="button"
                  className="btn btn-sm"
                  style={{ color: 'var(--accent)' }}
                  onClick={() => setConfirmDelete(true)}
                >
                  Xóa tài khoản
                </button>
              )}
            </div>
            {confirmDelete && (
              <div className="notice notice-warn stack-sm">
                <strong>Xác nhận xóa vĩnh viễn tài khoản và dữ liệu học tập?</strong>
                <div className="row">
                  <button
                    type="button"
                    className="btn btn-sm btn-primary"
                    onClick={() => {
                      const uid = activeAccount.uid;
                      deleteAccountAndData(uid);
                      onAccountDeleted(uid);
                      onAuthChange(null, 'logout');
                    }}
                  >
                    Xác nhận xóa
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => setConfirmDelete(false)}
                  >
                    Hủy
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    );
  }

  return (
    <div className="stack-lg">
      <div className="page-head">
        <div>
          <h1>{mode === 'login' ? 'Đăng nhập Bút Mặc HSK' : 'Tạo tài khoản học viên'}</h1>
          <p className="page-meta">
            Lưu giữ tiến độ học tập, chuỗi ngày học (Streak) và lịch sử luyện đề của bạn một cách an toàn.
          </p>
        </div>
      </div>

      <div className="split-2">
        <section className="band stack-md">
          <div className="row" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              className={`btn ${mode === 'login' ? 'btn-primary' : ''}`}
              onClick={() => {
                setMode('login');
                setErrorMsg('');
              }}
            >
              Đăng nhập
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'register'}
              className={`btn ${mode === 'register' ? 'btn-primary' : ''}`}
              onClick={() => {
                setMode('register');
                setErrorMsg('');
              }}
            >
              Đăng ký mới
            </button>
          </div>

          {errorMsg && <div className="notice notice-err">{errorMsg}</div>}
          {infoMsg && <div className="notice notice-ok">{infoMsg}</div>}

          <form className="stack-md" onSubmit={handleSubmit}>
            {mode === 'register' && (
              <div className="field">
                <label htmlFor="auth-name">Họ tên hoặc biệt danh</label>
                <input
                  id="auth-name"
                  type="text"
                  className="input"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Ví dụ: Minh Anh"
                  required
                />
              </div>
            )}

            <div className="field">
              <label htmlFor="auth-email">Địa chỉ Email</label>
              <input
                id="auth-email"
                type="email"
                className="input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ban@example.com"
                autoComplete="email"
                required
              />
            </div>

            <div className="field">
              <label htmlFor="auth-password">Mật khẩu</label>
              <div className="row" style={{ gap: 6 }}>
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  className="input"
                  style={{ flex: 1 }}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'register' ? 'Tối thiểu 8 ký tự, gồm chữ hoa, thường và số' : 'Nhập mật khẩu'}
                  autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                  required
                />
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => setShowPassword((v) => !v)}
                >
                  {showPassword ? 'Ẩn' : 'Hiện'}
                </button>
              </div>
              {mode === 'register' && password.length > 0 && (
                <div className="small" style={{ marginTop: 4 }}>
                  Độ mạnh mật khẩu:{' '}
                  <strong className={passwordMeter.meetsPolicy ? 'text-ok' : 'text-warn'}>
                    {passwordMeter.label}
                  </strong>
                </div>
              )}
            </div>

            {mode === 'register' && (
              <div className="field">
                <label htmlFor="auth-confirm">Nhập lại mật khẩu</label>
                <input
                  id="auth-confirm"
                  type={showPassword ? 'text' : 'password'}
                  className="input"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Xác nhận mật khẩu"
                  required
                />
              </div>
            )}

            <label className="check-label">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              <span>
                Ghi nhớ đăng nhập (Nếu bỏ chọn, tài khoản sẽ tự đăng xuất ngay khi đóng trình duyệt để bảo vệ máy dùng chung)
              </span>
            </label>

            {mode === 'login' ? (
              <label className="check-label">
                <input
                  type="checkbox"
                  checked={loginTermsConfirmed}
                  onChange={(e) => setLoginTermsConfirmed(e.target.checked)}
                />
                <span>
                  Tôi đồng ý với Điều khoản sử dụng ({TERMS_OF_SERVICE_VERSION}) &amp; Chính sách bảo mật.
                </span>
              </label>
            ) : (
              <div className="stack-xs">
                <label className="check-label">
                  <input
                    type="checkbox"
                    checked={consentAccepted}
                    onChange={(e) => setConsentAccepted(e.target.checked)}
                  />
                  <span>
                    Tôi đồng ý cho phép lưu trữ tiến độ học tập và thông tin tài khoản theo Chính sách bảo mật ({PRIVACY_POLICY_VERSION}).
                  </span>
                </label>
                <label className="check-label">
                  <input
                    type="checkbox"
                    checked={termsAccepted}
                    onChange={(e) => setTermsAccepted(e.target.checked)}
                  />
                  <span>Tôi chấp thuận Điều khoản sử dụng dịch vụ học tập Bút Mặc HSK.</span>
                </label>
                <label className="check-label">
                  <input
                    type="checkbox"
                    checked={ageConfirmed}
                    onChange={(e) => setAgeConfirmed(e.target.checked)}
                  />
                  <span>Tôi xác nhận đủ 16 tuổi trở lên (hoặc có sự đồng ý của người giám hộ).</span>
                </label>
                <label className="check-label">
                  <input
                    type="checkbox"
                    checked={marketingOptIn}
                    onChange={(e) => setMarketingOptIn(e.target.checked)}
                  />
                  <span>Nhận gợi ý ôn tập HSK định kỳ (không bắt buộc).</span>
                </label>
              </div>
            )}

            <button type="submit" className="btn btn-primary" disabled={busy}>
              {busy
                ? 'Đang xử lý...'
                : mode === 'login'
                ? 'Đăng nhập ngay'
                : 'Hoàn tất đăng ký'}
            </button>
          </form>

          {firebaseReady && (
            <div className="stack-xs" style={{ paddingTop: 10, borderTop: '1px solid var(--rule)' }}>
              <span className="muted small">Hoặc tiếp tục nhanh với:</span>
              <div className="row">
                <button
                  type="button"
                  className="btn btn-sm"
                  disabled={busy}
                  onClick={() => handleOAuth('google')}
                >
                  <GoogleMark /> Google
                </button>
                <button
                  type="button"
                  className="btn btn-sm"
                  disabled={busy}
                  onClick={() => handleOAuth('apple')}
                >
                  <AppleMark /> Apple
                </button>
              </div>
            </div>
          )}
        </section>

        <aside className="band stack-md">
          <h2 style={{ margin: 0, fontSize: '1.1rem' }}>Cam kết bảo mật dữ liệu học viên</h2>
          <ul className="stack-sm muted small" style={{ paddingLeft: 18, margin: 0 }}>
            <li>Mật khẩu được băm một chiều (SHA-256 + salt) và không bao giờ lưu dưới dạng văn bản thuần.</li>
            <li>Mọi dữ liệu nhập vào được lọc chống mã độc XSS và bảo vệ phiên bằng mã CSRF riêng cho từng tab.</li>
            <li>Tự động đăng xuất sau 30 phút không thao tác (15 phút đối với tài khoản quản trị) kèm cảnh báo đếm ngược 60 giây.</li>
            <li>Bạn có toàn quyền xuất toàn bộ tiến độ học tập hoặc xóa tài khoản bất cứ lúc nào.</li>
          </ul>
          <button type="button" className="btn btn-sm" onClick={() => onNavigate('privacy')}>
            Đọc chi tiết Chính sách bảo mật &amp; Pháp lý VN →
          </button>
        </aside>
      </div>
    </div>
  );
}
