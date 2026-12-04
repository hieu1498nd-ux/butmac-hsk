import { useState } from 'react';
import type { AppTab, StudyStore, UserAccount } from '../types';
import {
  DEFAULT_ADMIN_UID,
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

  // Explicit un-ticked legal consent checkboxes (Luật BVDLCN 91/2025/QH15 & NĐ 13/2023/NĐ-CP)
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [dataConsentAccepted, setDataConsentAccepted] = useState(false);
  const [ageConfirmed, setAgeConfirmed] = useState(false);
  const [marketingOptIn, setMarketingOptIn] = useState(false);
  const [loginPolicyConfirmed, setLoginPolicyConfirmed] = useState(false);

  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [confirmDeleteSelf, setConfirmDeleteSelf] = useState(false);

  const firebaseReady = isFirebaseConfigured();
  const pwStrength = evaluatePasswordStrength(password);
  const allMandatoryRegisterConsents = termsAccepted && dataConsentAccepted && ageConfirmed;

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
          confirmPassword,
          consentAccepted: dataConsentAccepted,
          termsAccepted,
          ageConfirmed,
          marketingOptIn,
        });
        onAuthChange(created, 'register');
        setInfoMsg('Đăng ký tài khoản thành công. Hệ thống đã ghi nhận đầy đủ dấu vết đồng ý bảo mật theo quy định pháp luật Việt Nam.');
        setPassword('');
        setConfirmPassword('');
      } else {
        const signed = await loginLocalAccount(email, password, loginPolicyConfirmed);
        onAuthChange(signed, 'login');
        setInfoMsg(
          signed.role === 'admin'
            ? 'Đăng nhập tài khoản Quản trị viên thành công. Bạn có thể mở bảng Quản trị Admin trên thanh điều hướng.'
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

  const handleOAuth = async (provider: 'google' | 'apple') => {
    setErrorMsg('');
    setInfoMsg('');
    if (mode === 'register' && !allMandatoryRegisterConsents) {
      setErrorMsg(
        'Bạn bắt buộc phải tích chọn cả 3 thỏa thuận bắt buộc (Điều khoản sử dụng, Chính sách bảo vệ dữ liệu cá nhân và Xác nhận độ tuổi) trước khi đăng ký.'
      );
      return;
    }
    if (mode === 'login' && !loginPolicyConfirmed) {
      setErrorMsg('Vui lòng đánh dấu xác nhận tuân thủ Điều khoản sử dụng & Chính sách bảo mật trước khi đăng nhập.');
      return;
    }
    setBusy(true);
    try {
      const { account, isNew } = await loginWithOAuthProvider(
        provider,
        dataConsentAccepted,
        mode === 'register',
        termsAccepted,
        ageConfirmed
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
    setInfoMsg('Đã đăng xuất an toàn.');
  };

  const handleToggleMarketing = () => {
    if (!activeAccount) return;
    const nextVal = !activeAccount.marketingOptIn;
    const updatedList = updateAccountMarketingPreference(activeAccount.uid, nextVal);
    const updatedAcc = updatedList.find((a) => a.uid === activeAccount.uid) ?? null;
    if (updatedAcc) onAuthChange(updatedAcc, 'login');
    setInfoMsg(
      nextVal
        ? 'Đã bật nhận thông báo lịch ôn thi.'
        : 'Đã rút lại sự đồng ý nhận thông báo tiếp thị/nhắc học (theo quyền chủ thể dữ liệu).'
    );
  };

  const handleDeleteOwnAccount = () => {
    if (!activeAccount) return;
    try {
      deleteAccountAndData(activeAccount.uid);
      onAccountDeleted(activeAccount.uid);
      setConfirmDeleteSelf(false);
      setInfoMsg('Đã xóa vĩnh viễn tài khoản và toàn bộ dữ liệu cá nhân liên quan.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Không thể xóa tài khoản.');
    }
  };

  const masteredCount = Object.values(activeStore.vocabMastery).filter((s) => s === 'mastered').length;

  return (
    <div className="stack-lg">
      <div className="page-head">
        <div>
          <h1>Tài khoản &amp; Xác thực — butmachsk.vercel.app</h1>
          <p className="page-meta">
            Thiết kế tuân thủ Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15, Nghị định 13/2023/NĐ-CP và Nghị định 147/2024/NĐ-CP của Việt Nam.
          </p>
        </div>
        <button type="button" className="btn btn-sm" onClick={() => onNavigate('privacy')}>
          Đọc toàn văn Điều khoản &amp; Chính sách bảo mật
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
                <dt>Chính sách bảo mật đã ký</dt>
                <dd>{activeAccount.privacyConsentVersion}</dd>
              </div>
              <div>
                <dt>Điều khoản sử dụng đã ký</dt>
                <dd>{activeAccount.termsAcceptedVersion ?? TERMS_OF_SERVICE_VERSION}</dd>
              </div>
              <div>
                <dt>Thời điểm xác nhận đồng ý</dt>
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
              <button type="button" className="btn" onClick={() => onNavigate('ranking')}>
                Xem xếp hạng &amp; tiến bộ thi thử
              </button>
              <button type="button" className="btn" onClick={handleLogout}>
                Đăng xuất an toàn
              </button>
            </div>
          </section>

          <section className="band stack-md" aria-labelledby="data-rights-heading">
            <div>
              <h2 id="data-rights-heading" style={{ margin: 0, fontSize: '1.08rem' }}>
                Quyền chủ thể dữ liệu cá nhân (Luật 91/2025/QH15 &amp; NĐ 13/2023/NĐ-CP)
              </h2>
              <p className="page-meta" style={{ marginTop: 4 }}>
                Bạn toàn quyền kiểm soát dữ liệu đang lưu cho tài khoản này ({masteredCount} từ đã thuộc, {activeStore.savedWritings.length} bài viết, {activeStore.mockAttempts.length} lượt thi thử).
              </p>
            </div>

            <div className="check-row">
              <div>
                <strong>Quyền rút lại sự đồng ý nhận thông báo / cập nhật</strong>
                <div className="page-meta" style={{ margin: 0 }}>
                  Trạng thái hiện tại: {activeAccount.marketingOptIn ? 'Đang bật nhận thông báo' : 'Đã tắt (không nhận thông báo tiếp thị)'}
                </div>
              </div>
              <button type="button" className="btn btn-sm" onClick={handleToggleMarketing}>
                {activeAccount.marketingOptIn ? 'Rút lại sự đồng ý' : 'Bật thông báo ôn thi'}
              </button>
            </div>

            <div className="check-row">
              <div>
                <strong>Quyền được cung cấp &amp; sao lưu dữ liệu cá nhân</strong>
                <div className="page-meta" style={{ margin: 0 }}>
                  Tải về bản sao đầy đủ hồ sơ tài khoản, lịch sử đồng ý và tiến độ học tập (JSON).
                </div>
              </div>
              <button type="button" className="btn btn-sm" onClick={onExportPersonalData}>
                Xuất dữ liệu cá nhân (JSON)
              </button>
            </div>

            {activeAccount.uid !== DEFAULT_ADMIN_UID && (
              <div className="check-row">
                <div>
                  <strong style={{ color: 'var(--seal)' }}>Quyền yêu cầu xóa vĩnh viễn tài khoản &amp; dữ liệu</strong>
                  <div className="page-meta" style={{ margin: 0 }}>
                    Xóa lập tức thông tin định danh và toàn bộ lịch sử học trên thiết bị này. Không thể hoàn tác.
                  </div>
                </div>
                {!confirmDeleteSelf ? (
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => setConfirmDeleteSelf(true)}
                  >
                    Xóa tài khoản của tôi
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
        <div className="split-2">
          <section className="band stack-md">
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
                Đăng nhập tài khoản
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
                Đăng ký học viên mới
              </button>
            </div>

            <form className="stack-md" onSubmit={handleEmailSubmit} noValidate>
              {mode === 'register' && (
                <div className="field">
                  <label htmlFor="auth-name">Họ tên / Tên hiển thị *</label>
                  <input
                    id="auth-name"
                    type="text"
                    autoComplete="name"
                    className="input"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Ví dụ: Nguyễn Minh Hằng"
                  />
                </div>
              )}

              <div className="field">
                <label htmlFor="auth-email">Địa chỉ Email *</label>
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
                    Mật khẩu {mode === 'register' ? '(tối thiểu 8 ký tự, gồm chữ và số) *' : '*'}
                  </label>
                  <button
                    type="button"
                    className="btn btn-sm"
                    style={{ padding: '2px 8px', fontSize: '0.78rem' }}
                    onClick={() => setShowPassword((v) => !v)}
                  >
                    {showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                  </button>
                </div>
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                  className="input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'register' ? 'Ví dụ: HocHSK2026!' : 'Nhập mật khẩu của bạn'}
                />
                {mode === 'register' && password.length > 0 && (
                  <div className="row-between" style={{ marginTop: 2 }}>
                    <span className="page-meta" style={{ margin: 0 }}>
                      Độ mạnh mật khẩu: <strong>{pwStrength.label}</strong>
                    </span>
                    <span className={`tag ${pwStrength.meetsPolicy ? 'tag-jade' : 'tag-ochre'}`}>
                      {pwStrength.meetsPolicy ? 'Đạt chuẩn bảo mật' : 'Cần ≥8 ký tự gồm chữ & số'}
                    </span>
                  </div>
                )}
              </div>

              {mode === 'register' && (
                <div className="field">
                  <label htmlFor="auth-confirm-password">Xác nhận lại mật khẩu *</label>
                  <input
                    id="auth-confirm-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    className="input"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Nhập lại chính xác mật khẩu"
                  />
                </div>
              )}

              {/* Strict Vietnam Legal Opt-In Consent Block (Un-ticked by default) */}
              {mode === 'register' ? (
                <div className="consent-box stack-sm">
                  <strong style={{ fontSize: '0.92rem' }}>
                    Thỏa thuận pháp lý &amp; Bảo vệ dữ liệu cá nhân (Không đánh dấu sẵn theo Luật 91/2025/QH15)
                  </strong>

                  <label className="check-label" htmlFor="consent-terms">
                    <input
                      id="consent-terms"
                      type="checkbox"
                      checked={termsAccepted}
                      onChange={(e) => setTermsAccepted(e.target.checked)}
                    />
                    <span>
                      <strong>[Bắt buộc]</strong> Tôi đã đọc và đồng ý với{' '}
                      <a
                        href="?tab=privacy"
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate('privacy');
                        }}
                      >
                        Điều khoản sử dụng &amp; Quy chế hoạt động ({TERMS_OF_SERVICE_VERSION})
                      </a>
                      , cam kết tuân thủ quy định sử dụng dịch vụ mạng tại Việt Nam (NĐ 147/2024/NĐ-CP).
                    </span>
                  </label>

                  <label className="check-label" htmlFor="consent-privacy">
                    <input
                      id="consent-privacy"
                      type="checkbox"
                      checked={dataConsentAccepted}
                      onChange={(e) => setDataConsentAccepted(e.target.checked)}
                    />
                    <span>
                      <strong>[Bắt buộc]</strong> Tôi tự nguyện đồng ý để <strong>butmachsk.vercel.app</strong> thu thập và xử lý dữ liệu cá nhân cơ bản (tên hiển thị, email, tiến độ học, kết quả thi thử) đúng mục đích nêu tại{' '}
                      <a
                        href="?tab=privacy"
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate('privacy');
                        }}
                      >
                        Chính sách bảo vệ dữ liệu cá nhân ({PRIVACY_POLICY_VERSION})
                      </a>{' '}
                      theo Luật BVDLCN 91/2025/QH15 &amp; NĐ 13/2023/NĐ-CP.
                    </span>
                  </label>

                  <label className="check-label" htmlFor="consent-age">
                    <input
                      id="consent-age"
                      type="checkbox"
                      checked={ageConfirmed}
                      onChange={(e) => setAgeConfirmed(e.target.checked)}
                    />
                    <span>
                      <strong>[Bắt buộc]</strong> Tôi xác nhận từ đủ <strong>16 tuổi trở lên</strong> hoặc đã có sự đồng ý của cha mẹ/người giám hộ hợp pháp theo quy định bảo vệ dữ liệu cá nhân trẻ em tại Việt Nam.
                    </span>
                  </label>

                  <label className="check-label" htmlFor="consent-marketing">
                    <input
                      id="consent-marketing"
                      type="checkbox"
                      checked={marketingOptIn}
                      onChange={(e) => setMarketingOptIn(e.target.checked)}
                    />
                    <span>
                      <em>[Tùy chọn]</em> Đồng ý nhận nhắc nhở lịch ôn thi và thông báo cập nhật đề thi mới (có thể rút lại bất kỳ lúc nào).
                    </span>
                  </label>
                </div>
              ) : (
                <div className="consent-box stack-sm">
                  <label className="check-label" htmlFor="login-policy-confirm">
                    <input
                      id="login-policy-confirm"
                      type="checkbox"
                      checked={loginPolicyConfirmed}
                      onChange={(e) => setLoginPolicyConfirmed(e.target.checked)}
                    />
                    <span>
                      Tôi xác nhận tiếp tục tuân thủ{' '}
                      <a
                        href="?tab=privacy"
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate('privacy');
                        }}
                      >
                        Điều khoản sử dụng &amp; Chính sách bảo vệ dữ liệu cá nhân ({PRIVACY_POLICY_VERSION})
                      </a>{' '}
                      khi đăng nhập vào hệ thống <strong>butmachsk.vercel.app</strong>.
                    </span>
                  </label>
                </div>
              )}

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
                  style={{ width: '100%' }}
                  disabled={
                    busy ||
                    (mode === 'register' ? !allMandatoryRegisterConsents : !loginPolicyConfirmed)
                  }
                >
                  {mode === 'register'
                    ? 'Xác nhận thỏa thuận & Tạo tài khoản'
                    : 'Xác nhận & Đăng nhập bằng Email'}
                </button>
              </div>
            </form>

            <div className="stack-sm" style={{ paddingTop: 12, borderTop: '1px solid var(--rule)' }}>
              <span className="page-meta" style={{ margin: 0 }}>
                Hoặc xác thực nhanh qua OAuth (áp dụng cùng yêu cầu xác nhận thỏa thuận phía trên):
              </span>
              <div className="row">
                <button
                  type="button"
                  className="btn"
                  style={{ flex: '1 1 180px' }}
                  disabled={
                    busy ||
                    (mode === 'register' ? !allMandatoryRegisterConsents : !loginPolicyConfirmed)
                  }
                  onClick={() => handleOAuth('google')}
                >
                  <GoogleMark />
                  {mode === 'register' ? 'Đăng ký Google' : 'Đăng nhập Google'}
                </button>
                <button
                  type="button"
                  className="btn"
                  style={{ flex: '1 1 180px' }}
                  disabled={
                    busy ||
                    (mode === 'register' ? !allMandatoryRegisterConsents : !loginPolicyConfirmed)
                  }
                  onClick={() => handleOAuth('apple')}
                >
                  <AppleMark />
                  {mode === 'register' ? 'Đăng ký Apple' : 'Đăng nhập Apple'}
                </button>
              </div>
              {!firebaseReady && (
                <div className="notice notice-warn">
                  <strong>OAuth Google/Apple:</strong> Đang chờ gắn biến môi trường Firebase (<code>VITE_FIREBASE_*</code>) cho tên miền <code>butmachsk.vercel.app</code>. Đăng nhập/đăng ký bằng Email hoạt động đầy đủ ngay lập tức (bao gồm tài khoản Quản trị viên).
                </div>
              )}
            </div>
          </section>

          <aside className="stack-md">
            <section className="band stack-sm">
              <h2 style={{ margin: 0, fontSize: '1.08rem' }}>
                Cam kết tuân thủ pháp luật Việt Nam
              </h2>
              <ul style={{ margin: 0, paddingLeft: 20, fontSize: '0.9rem' }} className="stack-sm">
                <li>
                  <strong>Sự đồng ý rõ ràng (Opt-in):</strong> Không đánh dấu sẵn ô đồng ý; tách biệt hoàn toàn giữa điều khoản thiết yếu và thông báo tùy chọn theo <em>Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15</em> và <em>Nghị định 13/2023/NĐ-CP</em>.
                </li>
                <li>
                  <strong>Thu thập tối thiểu:</strong> Chỉ ghi nhận tên hiển thị, email, bằng chứng đồng ý và tiến độ học HSK — không thu thập CCCD, vị trí GPS hay dữ liệu sinh trắc học.
                </li>
                <li>
                  <strong>Bảo vệ mật khẩu:</strong> Băm mật khẩu bằng <code>SHA-256</code> kèm mã muối riêng theo từng tài khoản, không lưu mật khẩu dạng văn bản thuần.
                </li>
                <li>
                  <strong>Toàn quyền kiểm soát:</strong> Học viên có quyền xem, xuất JSON, rút lại đồng ý thông báo hoặc xóa vĩnh viễn tài khoản ngay trong hồ sơ.
                </li>
              </ul>
            </section>

            <section className="band stack-sm">
              <h2 style={{ margin: 0, fontSize: '1.08rem' }}>
                Cấu hình Firebase OAuth cho tên miền butmachsk.vercel.app
              </h2>
              <ol style={{ margin: 0, paddingLeft: 20, fontSize: '0.9rem' }} className="stack-sm">
                <li>Bật Google &amp; Apple trong Firebase Console → Authentication → Sign-in method.</li>
                <li>
                  Thêm tên miền <code>butmachsk.vercel.app</code> vào mục Authorized domains.
                </li>
                <li>
                  Cấu hình 4 biến Secrets (<code>VITE_FIREBASE_API_KEY</code>,{' '}
                  <code>VITE_FIREBASE_AUTH_DOMAIN</code>, <code>VITE_FIREBASE_PROJECT_ID</code>,{' '}
                  <code>VITE_FIREBASE_APP_ID</code>) trên hệ thống triển khai.
                </li>
              </ol>
            </section>
          </aside>
        </div>
      )}
    </div>
  );
}
