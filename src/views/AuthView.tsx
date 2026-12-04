import { useEffect, useRef, useState } from 'react';
import type { AppTab, StudyStore, UserAccount } from '../types';
import {
  DEFAULT_ADMIN_UID,
  deleteAccountAndData,
  evaluatePasswordStrength,
  loginLocalAccount,
  loginWithOAuthProvider,
  logoutAccount,
  PRIVACY_POLICY_VERSION,
  quickContinueWithProvider,
  registerLocalAccount,
  TERMS_OF_SERVICE_VERSION,
  updateAccountMarketingPreference,
} from '../services/auth';
import { isFirebaseConfigured } from '../services/firebase';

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
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M21 12.2c0-.7-.1-1.3-.2-2H12v3.8h5a4.4 4.4 0 01-1.9 2.9v2.4h3.1c1.8-1.7 2.8-4.1 2.8-7.1z" />
      <path d="M12 21.5c2.5 0 4.6-.8 6.2-2.2l-3.1-2.4c-.8.6-1.9.9-3.1.9-2.4 0-4.4-1.6-5.1-3.8H3.7v2.5A9.4 9.4 0 0012 21.5z" />
      <path d="M6.9 14a5.6 5.6 0 010-4V7.5H3.7a9.4 9.4 0 000 9l3.2-2.5z" />
      <path d="M12 6.2c1.4 0 2.6.5 3.6 1.4l2.7-2.7A9.3 9.3 0 0012 2.5a9.4 9.4 0 00-8.3 5l3.2 2.5c.7-2.2 2.7-3.8 5.1-3.8z" />
    </svg>
  );
}

function AppleMark() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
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
  const [quickProvider, setQuickProvider] = useState<'google' | 'apple' | null>(null);
  const [quickEmail, setQuickEmail] = useState('');
  const quickInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (quickProvider) {
      quickInputRef.current?.focus();
    }
  }, [quickProvider]);

  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Single concise mandatory consent checkbox for new account registration only
  const [privacyAgreed, setPrivacyAgreed] = useState(false);

  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [confirmDeleteSelf, setConfirmDeleteSelf] = useState(false);

  const firebaseReady = isFirebaseConfigured();
  const pwStrength = evaluatePasswordStrength(password);

  const handleProviderButton = async (provider: 'google' | 'apple') => {
    setErrorMsg('');
    setInfoMsg('');

    if (mode === 'register' && !privacyAgreed) {
      setErrorMsg('Vui lòng đánh dấu đồng ý Chính sách bảo mật trước khi đăng ký.');
      return;
    }

    if (firebaseReady) {
      setBusy(true);
      try {
        const { account, isNew } = await loginWithOAuthProvider(
          provider,
          mode === 'register' ? privacyAgreed : true,
          mode === 'register',
          true,
          true
        );
        onAuthChange(account, isNew ? 'register' : 'login');
        setInfoMsg(
          isNew
            ? `Đăng ký bằng ${provider === 'google' ? 'Google' : 'Apple'} thành công.`
            : `Đăng nhập bằng ${provider === 'google' ? 'Google' : 'Apple'} thành công.`
        );
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Không thể xác thực tài khoản.');
      } finally {
        setBusy(false);
      }
      return;
    }

    // Streamlined Gmail / Apple ID direct entry (zero developer setup screens!)
    setQuickProvider(provider);
  };

  const handleQuickProviderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickProvider) return;
    setErrorMsg('');
    setInfoMsg('');
    setBusy(true);
    try {
      const { account, isNew } = await quickContinueWithProvider(
        quickProvider,
        quickEmail,
        privacyAgreed
      );
      onAuthChange(account, isNew ? 'register' : 'login');
      setQuickEmail('');
      setQuickProvider(null);
      setInfoMsg(
        isNew
          ? `Tạo tài khoản bằng ${quickProvider === 'google' ? 'Gmail' : 'Apple ID'} thành công.`
          : `Đăng nhập bằng ${quickProvider === 'google' ? 'Gmail' : 'Apple ID'} thành công.`
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Không thể tiếp tục với tài khoản này.');
    } finally {
      setBusy(false);
    }
  };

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
          confirmPassword: password,
          consentAccepted: privacyAgreed,
          termsAccepted: privacyAgreed,
          ageConfirmed: privacyAgreed,
          marketingOptIn: false,
        });
        onAuthChange(created, 'register');
        setInfoMsg('Đăng ký tài khoản thành công.');
        setPassword('');
      } else {
        const signed = await loginLocalAccount(email, password, true);
        onAuthChange(signed, 'login');
        setInfoMsg(
          signed.role === 'admin'
            ? 'Đăng nhập Quản trị viên thành công.'
            : 'Đăng nhập thành công.'
        );
        setPassword('');
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Không thể xác thực tài khoản.');
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    await logoutAccount();
    onAuthChange(null, 'logout');
    setInfoMsg('Đã đăng xuất an toàn.');
  };

  const handleToggleMarketing = () => {
    if (!activeAccount) return;
    const nextVal = !activeAccount.marketingOptIn;
    const updatedList = updateAccountMarketingPreference(activeAccount.uid, nextVal);
    const updatedAcc = updatedList.find((a) => a.uid === activeAccount.uid) ?? null;
    if (updatedAcc) onAuthChange(updatedAcc, 'login');
    setInfoMsg(
      nextVal ? 'Đã bật nhận nhắc lịch ôn thi.' : 'Đã tắt nhận thông báo ôn thi.'
    );
  };

  const handleDeleteOwnAccount = () => {
    if (!activeAccount) return;
    try {
      deleteAccountAndData(activeAccount.uid);
      onAccountDeleted(activeAccount.uid);
      setConfirmDeleteSelf(false);
      setInfoMsg('Đã xóa vĩnh viễn tài khoản và dữ liệu cá nhân.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Không thể xóa tài khoản.');
    }
  };

  const masteredCount = Object.values(activeStore.vocabMastery).filter((s) => s === 'mastered').length;

  return (
    <div className="stack-lg">
      <div className="page-head">
        <div>
          <h1>{activeAccount ? 'Hồ sơ tài khoản học viên' : 'Đăng nhập / Đăng ký'}</h1>
          <p className="page-meta">
            {activeAccount
              ? 'Quản lý tài khoản học tập và quyền dữ liệu cá nhân của bạn.'
              : 'Dùng ngay Gmail hoặc Apple ID để bắt đầu thi thử, lưu tiến trình luyện tập và theo dõi xếp hạng.'}
          </p>
        </div>
        <button type="button" className="btn btn-sm" onClick={() => onNavigate('privacy')}>
          Chính sách bảo mật
        </button>
      </div>

      {activeAccount ? (
        <div className="stack-lg">
          <section className="band stack-md">
            <div className="row-between">
              <div>
                <div className="row" style={{ marginBottom: 4 }}>
                  <h2 style={{ margin: 0, fontSize: '1.2rem' }}>{activeAccount.displayName}</h2>
                  <span className={`tag ${activeAccount.role === 'admin' ? 'tag-seal' : 'tag-jade'}`}>
                    {activeAccount.role === 'admin' ? 'Quản trị viên (ADMIN)' : 'Học viên'}
                  </span>
                </div>
                <p className="page-meta" style={{ margin: 0 }}>
                  {activeAccount.email} · Phương thức: <strong>{activeAccount.provider.toUpperCase()}</strong>
                </p>
              </div>
              <span className="tag tag-jade">Đang hoạt động</span>
            </div>

            <dl className="spec-grid">
              <div>
                <dt>Chính sách bảo mật đã đồng ý</dt>
                <dd>{activeAccount.privacyConsentVersion}</dd>
              </div>
              <div>
                <dt>Điều khoản sử dụng</dt>
                <dd>{activeAccount.termsAcceptedVersion ?? TERMS_OF_SERVICE_VERSION}</dd>
              </div>
              <div>
                <dt>Thời điểm xác nhận</dt>
                <dd>{new Date(activeAccount.privacyConsentAt).toLocaleString('vi-VN')}</dd>
              </div>
              <div>
                <dt>Số phiên đăng nhập</dt>
                <dd>{activeAccount.loginCount} lượt</dd>
              </div>
            </dl>

            <div className="row">
              {activeAccount.role === 'admin' && (
                <button type="button" className="btn btn-primary" onClick={() => onNavigate('admin')}>
                  Mở Bảng Quản trị Admin
                </button>
              )}
              <button type="button" className="btn" onClick={() => onNavigate('mock')}>
                Vào phòng thi thử
              </button>
              <button type="button" className="btn" onClick={() => onNavigate('ranking')}>
                Xem xếp hạng
              </button>
              <button type="button" className="btn" onClick={handleLogout}>
                Đăng xuất
              </button>
            </div>
          </section>

          <section className="band stack-md" aria-labelledby="data-rights-heading">
            <div>
              <h2 id="data-rights-heading" style={{ margin: 0, fontSize: '1.08rem' }}>
                Quyền dữ liệu cá nhân
              </h2>
              <p className="page-meta" style={{ marginTop: 4 }}>
                Tài khoản đang lưu {masteredCount} từ đã thuộc, {activeStore.savedWritings.length} bài viết và {activeStore.mockAttempts.length} lượt thi thử.
              </p>
            </div>

            <div className="check-row">
              <div>
                <strong>Thông báo nhắc lịch ôn thi</strong>
                <div className="page-meta" style={{ margin: 0 }}>
                  {activeAccount.marketingOptIn ? 'Đang bật' : 'Đang tắt'}
                </div>
              </div>
              <button type="button" className="btn btn-sm" onClick={handleToggleMarketing}>
                {activeAccount.marketingOptIn ? 'Tắt thông báo' : 'Bật thông báo'}
              </button>
            </div>

            <div className="check-row">
              <div>
                <strong>Sao lưu dữ liệu học tập (JSON)</strong>
                <div className="page-meta" style={{ margin: 0 }}>
                  Tải bản sao hồ sơ và toàn bộ tiến độ học tập.
                </div>
              </div>
              <button type="button" className="btn btn-sm" onClick={onExportPersonalData}>
                Xuất JSON
              </button>
            </div>

            {activeAccount.uid !== DEFAULT_ADMIN_UID && (
              <div className="check-row">
                <div>
                  <strong style={{ color: 'var(--seal)' }}>Xóa vĩnh viễn tài khoản</strong>
                  <div className="page-meta" style={{ margin: 0 }}>
                    Xóa toàn bộ thông tin định danh và lịch sử học của tài khoản này.
                  </div>
                </div>
                {!confirmDeleteSelf ? (
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => setConfirmDeleteSelf(true)}
                  >
                    Xóa tài khoản
                  </button>
                ) : (
                  <div className="row">
                    <button
                      type="button"
                      className="btn btn-sm btn-primary"
                      onClick={handleDeleteOwnAccount}
                    >
                      Xác nhận xóa vĩnh viễn
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => setConfirmDeleteSelf(false)}
                    >
                      Hủy
                    </button>
                  </div>
                )}
              </div>
            )}

            {errorMsg && <div className="notice notice-err">{errorMsg}</div>}
            {infoMsg && <div className="notice notice-ok">{infoMsg}</div>}
          </section>
        </div>
      ) : (
        <section className="band stack-md" style={{ maxWidth: 540, margin: '0 auto' }}>
          <div className="row" role="tablist" aria-label="Chọn đăng nhập hoặc đăng ký">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              className={`btn btn-sm ${mode === 'login' ? 'btn-primary' : ''}`}
              onClick={() => {
                setMode('login');
                setErrorMsg('');
                setInfoMsg('');
              }}
            >
              Đăng nhập
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'register'}
              className={`btn btn-sm ${mode === 'register' ? 'btn-primary' : ''}`}
              onClick={() => {
                setMode('register');
                setErrorMsg('');
                setInfoMsg('');
              }}
            >
              Đăng ký mới
            </button>
          </div>

          {mode === 'register' && (
            <div className="consent-box">
              <label className="check-label" htmlFor="single-privacy-consent">
                <input
                  id="single-privacy-consent"
                  type="checkbox"
                  checked={privacyAgreed}
                  onChange={(e) => setPrivacyAgreed(e.target.checked)}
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
                    Chính sách bảo mật &amp; Điều khoản sử dụng ({PRIVACY_POLICY_VERSION})
                  </a>{' '}
                  <strong>(bắt buộc khi đăng ký mới)</strong>.
                </span>
              </label>
            </div>
          )}

          {/* Primary 1-step Google / Apple entry */}
          <div className="stack-sm">
            <button
              type="button"
              className="btn btn-primary"
              style={{ width: '100%' }}
              disabled={busy || (mode === 'register' && !privacyAgreed)}
              onClick={() => handleProviderButton('google')}
            >
              <GoogleMark />
              {mode === 'register' ? 'Đăng ký nhanh bằng Google (Gmail)' : 'Tiếp tục với Google (Gmail)'}
            </button>
            <button
              type="button"
              className="btn"
              style={{ width: '100%' }}
              disabled={busy || (mode === 'register' && !privacyAgreed)}
              onClick={() => handleProviderButton('apple')}
            >
              <AppleMark />
              {mode === 'register' ? 'Đăng ký nhanh bằng Apple ID' : 'Tiếp tục với Apple ID'}
            </button>
          </div>

          {/* Inline 1-field Gmail / Apple ID quick entry when OAuth popup is not attached */}
          {quickProvider && !firebaseReady && (
            <form
              className="stack-sm"
              style={{ paddingTop: 12, borderTop: '1px solid var(--rule)' }}
              onSubmit={handleQuickProviderSubmit}
              noValidate
            >
              <div className="field">
                <label htmlFor="quick-provider-email">
                  {quickProvider === 'google'
                    ? 'Nhập địa chỉ Gmail của bạn'
                    : 'Nhập địa chỉ email Apple ID của bạn'}
                </label>
                <input
                  ref={quickInputRef}
                  id="quick-provider-email"
                  type="email"
                  autoComplete="email"
                  className="input"
                  value={quickEmail}
                  onChange={(e) => setQuickEmail(e.target.value)}
                  placeholder={
                    quickProvider === 'google' ? 'tenban@gmail.com' : 'tenban@icloud.com'
                  }
                />
              </div>

              {mode === 'login' && (
                <label className="check-label" htmlFor="quick-new-consent">
                  <input
                    id="quick-new-consent"
                    type="checkbox"
                    checked={privacyAgreed}
                    onChange={(e) => setPrivacyAgreed(e.target.checked)}
                  />
                  <span style={{ fontSize: '0.88rem' }}>
                    Nếu đây là lần đầu dùng email này, tôi đồng ý{' '}
                    <a
                      href="?tab=privacy"
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate('privacy');
                      }}
                    >
                      Chính sách bảo mật
                    </a>
                    .
                  </span>
                </label>
              )}

              <div className="row">
                <button type="submit" className="btn btn-primary" disabled={busy}>
                  {quickProvider === 'google' ? 'Vào học bằng Gmail' : 'Vào học bằng Apple ID'}
                </button>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => {
                    setQuickProvider(null);
                    setErrorMsg('');
                  }}
                >
                  Đóng
                </button>
              </div>
            </form>
          )}

          {errorMsg && (
            <div className="notice notice-err" role="alert">
              {errorMsg}
            </div>
          )}
          {infoMsg && <div className="notice notice-ok">{infoMsg}</div>}

          {/* Secondary Email + Password option (for custom email & Admin login) */}
          <details style={{ paddingTop: 10, borderTop: '1px solid var(--rule)' }}>
            <summary style={{ cursor: 'pointer', fontSize: '0.9rem', fontWeight: 500 }}>
              Hoặc dùng Email &amp; Mật khẩu riêng (Học viên / Quản trị viên)
            </summary>
            <form className="stack-md" style={{ marginTop: 12 }} onSubmit={handleEmailSubmit} noValidate>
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
                <label htmlFor="auth-email">Email</label>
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
                <div className="row-between">
                  <label htmlFor="auth-password">
                    Mật khẩu {mode === 'register' ? '(≥8 ký tự gồm chữ & số)' : ''}
                  </label>
                  <button
                    type="button"
                    className="btn btn-sm"
                    style={{ padding: '2px 8px', fontSize: '0.78rem' }}
                    onClick={() => setShowPassword((v) => !v)}
                  >
                    {showPassword ? 'Ẩn' : 'Hiện'}
                  </button>
                </div>
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                  className="input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                {mode === 'register' && password.length > 0 && (
                  <span className="page-meta" style={{ margin: 0 }}>
                    Độ mạnh: <strong>{pwStrength.label}</strong>
                  </span>
                )}
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={busy || (mode === 'register' && !privacyAgreed)}
              >
                {mode === 'register' ? 'Tạo tài khoản bằng Email' : 'Đăng nhập bằng Email'}
              </button>
            </form>
          </details>
        </section>
      )}
    </div>
  );
}
