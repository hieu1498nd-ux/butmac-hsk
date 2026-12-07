import { useEffect, useRef, useState } from 'react';
import type { UserAccount } from '../types';
import { extendActiveSession, loadSystemSettings } from '../services/auth';

const WARNING_WINDOW_SECONDS = 60;

export function useSessionTimeout(
  activeAccount: UserAccount | null,
  onAutoLogout: () => void
) {
  const [warningSecondsLeft, setWarningSecondsLeft] = useState<number | null>(null);
  const lastActivityRef = useRef<number>(Date.now());
  const onAutoLogoutRef = useRef(onAutoLogout);
  onAutoLogoutRef.current = onAutoLogout;

  const getTimeoutSeconds = () => {
    const settings = loadSystemSettings();
    const mins = activeAccount?.role === 'admin' ? settings.adminIdleMinutes : settings.learnerIdleMinutes;
    return Math.max(60, mins * 60);
  };

  const resetTimer = () => {
    lastActivityRef.current = Date.now();
    setWarningSecondsLeft(null);
    if (activeAccount) {
      const settings = loadSystemSettings();
      const mins = activeAccount.role === 'admin' ? settings.adminIdleMinutes : settings.learnerIdleMinutes;
      extendActiveSession(mins);
    }
  };

  useEffect(() => {
    if (!activeAccount) {
      setWarningSecondsLeft(null);
      return;
    }

    lastActivityRef.current = Date.now();
    let throttleAt = 0;

    const handleActivity = () => {
      const now = Date.now();
      if (now - throttleAt < 2000) return;
      throttleAt = now;
      // Do not auto-dismiss the 60s warning on accidental mouse move; require explicit Continue click
      if (warningSecondsLeft === null) {
        lastActivityRef.current = now;
      }
    };

    const events = ['pointerdown', 'keydown', 'scroll', 'mousemove'] as const;
    events.forEach((ev) => window.addEventListener(ev, handleActivity, { passive: true }));

    const intervalId = window.setInterval(() => {
      const timeoutSec = getTimeoutSeconds();
      const idleSec = Math.floor((Date.now() - lastActivityRef.current) / 1000);
      const remaining = timeoutSec - idleSec;

      if (remaining <= 0) {
        setWarningSecondsLeft(null);
        onAutoLogoutRef.current();
      } else if (remaining <= WARNING_WINDOW_SECONDS) {
        setWarningSecondsLeft(remaining);
      } else {
        setWarningSecondsLeft(null);
      }
    }, 1000);

    return () => {
      events.forEach((ev) => window.removeEventListener(ev, handleActivity));
      window.clearInterval(intervalId);
    };
  }, [activeAccount?.uid, activeAccount?.role]);

  return {
    warningSecondsLeft,
    continueSession: resetTimer,
  };
}
