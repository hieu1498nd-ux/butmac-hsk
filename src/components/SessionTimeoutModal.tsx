import { useI18n } from '../i18n/I18nContext';

interface SessionTimeoutModalProps {
  secondsLeft: number;
  onContinue: () => void;
  onLogoutNow: () => void;
}

export function SessionTimeoutModal({
  secondsLeft,
  onContinue,
  onLogoutNow,
}: SessionTimeoutModalProps) {
  const { t } = useI18n();

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="session-timeout-title">
      <div className="modal-card stack-md">
        <div className="row-between">
          <h2 id="session-timeout-title" style={{ margin: 0, fontSize: '1.15rem', color: 'var(--seal)' }}>
            {t.session.warningTitle}
          </h2>
          <span className="tag tag-seal">{secondsLeft}s</span>
        </div>

        <p style={{ margin: 0 }}>{t.session.warningDesc}</p>

        <div className="session-countdown">{secondsLeft} giây</div>

        <div className="row" style={{ justifyContent: 'flex-end' }}>
          <button type="button" className="btn" onClick={onLogoutNow}>
            {t.session.logoutNowBtn}
          </button>
          <button type="button" className="btn btn-primary" onClick={onContinue}>
            {t.session.continueBtn}
          </button>
        </div>
      </div>
    </div>
  );
}
