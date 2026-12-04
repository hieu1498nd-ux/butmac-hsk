import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { HSK_LEVELS } from './data/levels';
import { VOCAB_BANK } from './data/vocab';
import { getCachedVocabAll, HSK2_TOTAL_WORDS, useLevelVocab } from './data/vocabLoader';
import { GRAMMAR_BANK } from './data/grammar';
import { READING_PASSAGES } from './data/reading';
import { WRITING_PROMPTS } from './data/writing';
import type {
  ActivityEvent,
  AppTab,
  HskLevel,
  MasteryState,
  ModuleGoal,
  SavedMockAttempt,
  SavedPracticeSession,
  SavedWriting,
  StudyModuleId,
  StudyStore,
  UserAccount,
  VisitEvent,
} from './types';
import { foldText, todayIso } from './utils/chinese';
import { defaultStore, isValidLevel, loadStoreForUid, saveStoreForUid } from './utils/storage';
import { stopSpeaking } from './utils/speech';
import {
  ensureAdminAccountSeeded,
  getActiveAccount,
  isAdminAccount,
  loadAccounts,
  loadCookieConsent,
  PRIVACY_POLICY_VERSION,
  saveCookieConsent,
  toggleAccountStatus,
  type CookieConsentChoice,
} from './services/auth';
import { loadActivities, loadVisits, recordActivity, recordVisit } from './services/analytics';
import { SearchIcon, SunMoonIcon } from './components/Icons';
import { StudyGoalGate } from './components/StudyGoalGate';
import { ModalDialog } from './components/ConfirmDialog';
import { OverviewView } from './views/OverviewView';

const VocabView = lazy(() => import('./views/VocabView').then((m) => ({ default: m.VocabView })));
const GrammarView = lazy(() =>
  import('./views/GrammarView').then((m) => ({ default: m.GrammarView }))
);
const ReadingView = lazy(() =>
  import('./views/ReadingView').then((m) => ({ default: m.ReadingView }))
);
const WritingView = lazy(() =>
  import('./views/WritingView').then((m) => ({ default: m.WritingView }))
);
const SpeakingView = lazy(() =>
  import('./views/SpeakingView').then((m) => ({ default: m.SpeakingView }))
);
const MockExamView = lazy(() =>
  import('./views/MockExamView').then((m) => ({ default: m.MockExamView }))
);
const ProgressView = lazy(() =>
  import('./views/ProgressView').then((m) => ({ default: m.ProgressView }))
);
const RankingView = lazy(() =>
  import('./views/RankingView').then((m) => ({ default: m.RankingView }))
);
const AnalyticsView = lazy(() =>
  import('./views/AnalyticsView').then((m) => ({ default: m.AnalyticsView }))
);
const AdminView = lazy(() => import('./views/AdminView').then((m) => ({ default: m.AdminView })));
const AuthView = lazy(() => import('./views/AuthView').then((m) => ({ default: m.AuthView })));
const PrivacyView = lazy(() =>
  import('./views/PrivacyView').then((m) => ({ default: m.PrivacyView }))
);

const GUEST_NAV_TABS: { id: AppTab; label: string }[] = [
  { id: 'overview', label: 'Tổng quan' },
  { id: 'vocab', label: 'Từ vựng' },
  { id: 'grammar', label: 'Ngữ pháp' },
  { id: 'reading', label: 'Đọc hiểu' },
  { id: 'writing', label: 'Luyện viết' },
  { id: 'speaking', label: 'Nghe & Nói' },
  { id: 'mock', label: 'Thi thử' },
];

const STUDENT_ONLY_TABS: { id: AppTab; label: string }[] = [
  { id: 'ranking', label: 'Xếp hạng' },
  { id: 'analytics', label: 'Nhật ký học' },
  { id: 'progress', label: 'Tiến độ' },
];

const SKILL_PRACTICE_TABS = new Set<Exclude<StudyModuleId, 'mock'>>([
  'vocab',
  'grammar',
  'reading',
  'writing',
  'speaking',
]);

const VALID_TABS = new Set<AppTab>([
  'overview',
  'vocab',
  'grammar',
  'reading',
  'writing',
  'speaking',
  'mock',
  'ranking',
  'analytics',
  'progress',
  'admin',
  'auth',
  'privacy',
]);

function readRouteFromUrl(): { level: HskLevel; tab: AppTab } {
  const params = new URLSearchParams(window.location.search);
  const rawLv = Number(params.get('lv'));
  const rawTab = params.get('tab') as AppTab | null;
  return {
    level: isValidLevel(rawLv) ? rawLv : 1,
    tab: rawTab && VALID_TABS.has(rawTab) ? rawTab : 'overview',
  };
}

function routeUrl(level: HskLevel, tab: AppTab): string {
  return `?lv=${level}&tab=${tab}`;
}

interface SearchHit {
  id: string;
  level: HskLevel;
  tab: AppTab;
  primary: string;
  secondary: string;
  kind: string;
  resumeItemId?: string;
}

interface PendingNavigation {
  kind: 'mock-exit' | 'practice-save';
  targetTab: AppTab;
  targetLevel: HskLevel;
  resumeItemId?: string;
}

export function App() {
  const initial = useMemo(() => readRouteFromUrl(), []);
  const [level, setLevel] = useState<HskLevel>(initial.level);
  const [tab, setTab] = useState<AppTab>(initial.tab);
  const [activeAccount, setActiveAccount] = useState<UserAccount | null>(() => getActiveAccount());
  const [accounts, setAccounts] = useState<UserAccount[]>(() => loadAccounts());
  const [store, setStore] = useState<StudyStore>(() =>
    loadStoreForUid(getActiveAccount()?.uid ?? null)
  );
  const [visits, setVisits] = useState<VisitEvent[]>(() => loadVisits());
  const [activities, setActivities] = useState<ActivityEvent[]>(() => loadActivities());
  const [cookieConsent, setCookieConsent] = useState<CookieConsentChoice | null>(() =>
    loadCookieConsent()
  );
  const [showPinyin, setShowPinyin] = useState(true);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem('butmac_theme');
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {
      // ignore storage errors
    }
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  // Navigation guards & practice resume state (Points 1 & 2)
  const [mockExamRunning, setMockExamRunning] = useState(false);
  const [pendingNav, setPendingNav] = useState<PendingNavigation | null>(null);
  const practiceContextRef = useRef<{ label: string; itemId?: string }>({ label: '' });
  const practiceEnteredRef = useRef(false);
  const [resumeTarget, setResumeTarget] = useState<{
    tab: AppTab;
    itemId?: string;
    nonce: number;
  } | null>(null);

  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const visitLoggedRef = useRef(false);
  const { items: activeLevelVocab } = useLevelVocab(level);

  const isAdmin = isAdminAccount(activeAccount);
  const isLoggedIn = activeAccount !== null;

  // Point 6: Guest only sees learning tabs + Mock (locked); Student sees ranking/log/progress; Admin sees Admin too
  const navTabs = useMemo(() => {
    if (!isLoggedIn) return GUEST_NAV_TABS;
    if (isAdmin) {
      return [
        ...GUEST_NAV_TABS,
        { id: 'ranking' as AppTab, label: 'Xếp hạng' },
        { id: 'analytics' as AppTab, label: 'Truy cập & Nhật ký' },
        { id: 'progress' as AppTab, label: 'Tiến độ' },
        { id: 'admin' as AppTab, label: 'Quản trị Admin' },
      ];
    }
    return [...GUEST_NAV_TABS, ...STUDENT_ONLY_TABS];
  }, [isLoggedIn, isAdmin]);

  const actor = useMemo(
    () => ({
      uid: activeAccount?.uid ?? 'guest',
      displayName: activeAccount?.displayName ?? 'Khách',
    }),
    [activeAccount]
  );

  useEffect(() => {
    void ensureAdminAccountSeeded().then((seeded) => {
      setAccounts(seeded);
    });
    if (visitLoggedRef.current) return;
    visitLoggedRef.current = true;
    recordVisit({
      uid: actor.uid,
      displayName: actor.displayName,
      tab: initial.tab,
      level: initial.level,
    });
    setVisits(loadVisits());
  }, []);

  // Warn before browser refresh/tab close during an active Mock Exam
  useEffect(() => {
    if (!mockExamRunning) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [mockExamRunning]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem('butmac_theme', theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    saveStoreForUid(activeAccount?.uid ?? null, store);
  }, [store, activeAccount]);

  useEffect(() => {
    const onPop = () => {
      stopSpeaking();
      setMockExamRunning(false);
      setPendingNav(null);
      practiceEnteredRef.current = false;
      const next = readRouteFromUrl();
      setLevel(next.level);
      setTab(next.tab);
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    const onShortcut = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (e.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onShortcut);
    return () => window.removeEventListener('keydown', onShortcut);
  }, []);

  const logEvent = (
    action: ActivityEvent['action'],
    detail: string,
    overrideActor?: { uid: string; displayName: string },
    lv?: HskLevel
  ) => {
    const who = overrideActor ?? actor;
    recordActivity({
      uid: who.uid,
      displayName: who.displayName,
      action,
      detail,
      level: lv,
    });
    setActivities(loadActivities());
  };

  const commitNavigation = (
    nextTab: AppTab,
    nextLevel: HskLevel = level,
    resumeItemId?: string
  ) => {
    // Always stop audio immediately whenever changing pages or levels
    stopSpeaking();
    setMockExamRunning(false);
    practiceEnteredRef.current = false;
    if (nextLevel !== level) {
      logEvent('level_switch', `Chuyển sang lộ trình HSK ${nextLevel}`, undefined, nextLevel);
    }
    setLevel(nextLevel);
    setTab(nextTab);
    if (resumeItemId !== undefined) {
      setResumeTarget({ tab: nextTab, itemId: resumeItemId, nonce: Date.now() });
    } else if (nextTab !== tab) {
      setResumeTarget(null);
    }
    const url = routeUrl(nextLevel, nextTab);
    if (window.location.search !== url) {
      window.history.pushState(null, '', url);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  /** Guarded navigation: intercepts active mock exams (Point 1) & student skill practice (Point 2). */
  const navigate = (nextTab: AppTab, nextLevel: HskLevel = level, resumeItemId?: string) => {
    if (nextTab === tab && nextLevel === level && resumeItemId === undefined) return;

    // Point 1: Active Mock Exam warning popup
    if (mockExamRunning && tab === 'mock') {
      setPendingNav({
        kind: 'mock-exit',
        targetTab: nextTab,
        targetLevel: nextLevel,
        resumeItemId,
      });
      return;
    }

    // Point 2: Logged-in Student/Admin leaving an actively entered Skill Practice screen -> ask to save progress
    if (
      activeAccount !== null &&
      practiceEnteredRef.current &&
      SKILL_PRACTICE_TABS.has(tab as Exclude<StudyModuleId, 'mock'>)
    ) {
      setPendingNav({
        kind: 'practice-save',
        targetTab: nextTab,
        targetLevel: nextLevel,
        resumeItemId,
      });
      return;
    }

    commitNavigation(nextTab, nextLevel, resumeItemId);
  };

  const handleSaveCurrentPracticeAndLeave = () => {
    if (!pendingNav) return;
    const practiceTab = tab as Exclude<StudyModuleId, 'mock'>;
    const ctx = practiceContextRef.current;
    const session: SavedPracticeSession = {
      id: `${level}:${practiceTab}`,
      tab: practiceTab,
      level,
      label: ctx.label || `Luyện tập ${practiceTab.toUpperCase()} HSK ${level}`,
      itemId: ctx.itemId,
      savedAt: new Date().toISOString(),
    };
    setStore((prev) => {
      const others = (prev.savedPracticeSessions ?? []).filter((s) => s.id !== session.id);
      return {
        ...prev,
        savedPracticeSessions: [session, ...others].slice(0, 8),
      };
    });
    const dest = pendingNav;
    setPendingNav(null);
    commitNavigation(dest.targetTab, dest.targetLevel, dest.resumeItemId);
  };

  const handleDiscardAndLeave = () => {
    if (!pendingNav) return;
    const dest = pendingNav;
    setPendingNav(null);
    commitNavigation(dest.targetTab, dest.targetLevel, dest.resumeItemId);
  };

  const handleResumePractice = (session: SavedPracticeSession) => {
    commitNavigation(session.tab, session.level, session.itemId);
  };

  const handleRemoveSavedPractice = (sessionId: string) => {
    setStore((prev) => ({
      ...prev,
      savedPracticeSessions: (prev.savedPracticeSessions ?? []).filter((s) => s.id !== sessionId),
    }));
  };

  const searchHits = useMemo<SearchHit[]>(() => {
    const q = foldText(query);
    if (!q) return [];
    const rawQ = query.trim();
    const hits: SearchHit[] = [];
    const seenHanzi = new Set<string>();

    const dynamicPool = getCachedVocabAll();
    const pool = dynamicPool.length > 0 ? dynamicPool : activeLevelVocab;
    for (const v of pool) {
      if (
        v.hanzi.includes(rawQ) ||
        (v.traditional?.includes(rawQ) ?? false) ||
        foldText(v.pinyin).includes(q) ||
        foldText(v.hanViet).includes(q) ||
        foldText(v.meaningVi).includes(q) ||
        foldText(v.meaningEn).includes(q)
      ) {
        seenHanzi.add(`${v.level}|${v.hanzi}`);
        hits.push({
          id: v.id,
          level: v.level,
          tab: 'vocab',
          primary: `${v.hanzi} (${v.pinyin})`,
          secondary: v.meaningVi || (v.hanViet ? `${v.hanViet} · ${v.meaningEn}` : v.meaningEn),
          kind: `HSK ${v.level} · Bài ${v.lesson}`,
          resumeItemId: String(v.lesson),
        });
        if (hits.length >= 10) break;
      }
    }

    for (const v of VOCAB_BANK) {
      if (seenHanzi.has(`${v.level}|${v.hanzi}`)) continue;
      if (
        v.hanzi.includes(rawQ) ||
        foldText(v.pinyin).includes(q) ||
        foldText(v.meaning).includes(q)
      ) {
        hits.push({
          id: v.id,
          level: v.level,
          tab: 'vocab',
          primary: `${v.hanzi} (${v.pinyin})`,
          secondary: v.meaning,
          kind: `HSK ${v.level} · Từ vựng`,
        });
      }
    }

    for (const g of GRAMMAR_BANK) {
      if (
        g.pattern.includes(rawQ) ||
        foldText(g.title).includes(q) ||
        foldText(g.explanation).includes(q)
      ) {
        hits.push({
          id: g.id,
          level: g.level,
          tab: 'grammar',
          primary: g.title,
          secondary: g.pattern,
          kind: `HSK ${g.level} · Ngữ pháp`,
        });
      }
    }

    for (const r of READING_PASSAGES) {
      if (r.titleZh.includes(rawQ) || foldText(r.titleVi).includes(q)) {
        hits.push({
          id: r.id,
          level: r.level,
          tab: 'reading',
          primary: r.titleZh,
          secondary: r.titleVi,
          kind: `HSK ${r.level} · Đọc hiểu`,
          resumeItemId: r.id,
        });
      }
    }

    for (const w of WRITING_PROMPTS) {
      if (
        foldText(w.title).includes(q) ||
        (w.keywords ?? []).some((k) => k.includes(rawQ))
      ) {
        hits.push({
          id: w.id,
          level: w.level,
          tab: 'writing',
          primary: w.title,
          secondary: w.keywords?.join(' · ') ?? '',
          kind: `HSK ${w.level} · Luyện viết`,
          resumeItemId: w.id,
        });
      }
    }

    return hits.slice(0, 14);
  }, [query, activeLevelVocab]);

  const handleAuthChange = (
    nextAccount: UserAccount | null,
    kind: 'register' | 'login' | 'logout'
  ) => {
    const prevActor = actor;
    setActiveAccount(nextAccount);
    setAccounts(loadAccounts());
    setStore(loadStoreForUid(nextAccount?.uid ?? null));

    if (kind === 'register' && nextAccount) {
      logEvent(
        'consent_accepted',
        `Đồng ý Chính sách bảo mật & Điều khoản ${PRIVACY_POLICY_VERSION}`,
        { uid: nextAccount.uid, displayName: nextAccount.displayName }
      );
      logEvent(
        'register',
        `Đăng ký mới qua ${nextAccount.provider.toUpperCase()} (${nextAccount.email})`,
        { uid: nextAccount.uid, displayName: nextAccount.displayName }
      );
      recordVisit({ uid: nextAccount.uid, displayName: nextAccount.displayName, tab: 'auth', level });
      setVisits(loadVisits());
    } else if (kind === 'login' && nextAccount) {
      logEvent(
        'login',
        `Đăng nhập (${nextAccount.role.toUpperCase()}) qua ${nextAccount.provider.toUpperCase()} (${nextAccount.email})`,
        { uid: nextAccount.uid, displayName: nextAccount.displayName }
      );
      recordVisit({ uid: nextAccount.uid, displayName: nextAccount.displayName, tab: 'auth', level });
      setVisits(loadVisits());
    } else if (kind === 'logout') {
      logEvent('logout', 'Đăng xuất tài khoản', prevActor);
      // If guest logs out from a student/admin-only tab, return to overview
      if (['ranking', 'analytics', 'progress', 'admin'].includes(tab)) {
        commitNavigation('overview', level);
      }
    }
  };

  const handleToggleAccountStatus = (uid: string) => {
    const updated = toggleAccountStatus(uid);
    const target = updated.find((a) => a.uid === uid);
    setAccounts(updated);
    if (activeAccount?.uid === uid && target?.status === 'suspended') {
      setActiveAccount(null);
      setStore(loadStoreForUid(null));
    }
    if (target) {
      logEvent(
        'status_changed',
        `Chuyển trạng thái tài khoản ${target.displayName} → ${
          target.status === 'active' ? 'Đang hoạt động' : 'Tạm khóa'
        }`
      );
    }
  };

  const handleRefreshAdminAccounts = (
    nextAccounts: UserAccount[],
    auditDetail: string,
    action: ActivityEvent['action'] = 'admin_action'
  ) => {
    setAccounts(nextAccounts);
    logEvent(action, auditDetail);
  };

  const handleSelfAccountDeleted = (uid: string) => {
    logEvent('account_deleted', `Người dùng tự xóa vĩnh viễn tài khoản (${uid})`);
    setActiveAccount(null);
    setAccounts(loadAccounts());
    setStore(loadStoreForUid(null));
  };

  const handleExportPersonalData = () => {
    const payload = {
      domain: 'https://butmachsk.vercel.app',
      exportedAt: new Date().toISOString(),
      account: activeAccount ? { ...activeAccount, passwordHash: '[REDACTED]' } : null,
      studyStore: store,
      activities: activities.filter((a) => a.uid === actor.uid),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `butmachsk-personal-data-${todayIso()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    logEvent('data_exported', 'Người dùng tải bản sao dữ liệu cá nhân (JSON)');
  };

  const handleConfirmModuleGoal = (moduleId: StudyModuleId, goal: ModuleGoal) => {
    const key = `${level}:${moduleId}`;
    setStore((prev) => ({
      ...prev,
      moduleGoals: { ...(prev.moduleGoals ?? {}), [key]: goal },
    }));
    logEvent(
      'goal_set',
      `Đặt mục tiêu ${moduleId.toUpperCase()} HSK ${level}: ${goal.targetScore}/${goal.totalScore} điểm · ${goal.durationDays} ngày (${goal.dailyMinutes} phút/ngày)`,
      undefined,
      level
    );
  };

  const handleSetExamDate = (date: string, lv: HskLevel) => {
    setStore((prev) => ({ ...prev, examDate: date, examLevel: lv }));
  };

  const handleToggleDailyTask = (taskId: string) => {
    const key = `${todayIso()}:${level}`;
    setStore((prev) => {
      const existing = prev.dailyChecks[key] ?? [];
      const next = existing.includes(taskId)
        ? existing.filter((id) => id !== taskId)
        : [...existing, taskId];
      return { ...prev, dailyChecks: { ...prev.dailyChecks, [key]: next } };
    });
  };

  const handleSetMastery = (vocabId: string, state: MasteryState) => {
    setStore((prev) => ({
      ...prev,
      vocabMastery: { ...prev.vocabMastery, [vocabId]: state },
    }));
  };

  const handleMarkGrammarDone = (id: string) => {
    setStore((prev) => {
      if (prev.grammarDone[id]) return prev;
      logEvent('grammar_done', `Hoàn thành điểm ngữ pháp ${id}`, undefined, level);
      return { ...prev, grammarDone: { ...prev.grammarDone, [id]: true } };
    });
  };

  const handleMarkReadingDone = (id: string) => {
    setStore((prev) => {
      if (prev.readingDone[id]) return prev;
      logEvent('reading_done', `Hoàn thành bài đọc hiểu ${id}`, undefined, level);
      return { ...prev, readingDone: { ...prev.readingDone, [id]: true } };
    });
  };

  const handleSaveDraft = (promptId: string, content: string) => {
    setStore((prev) => ({
      ...prev,
      writingDrafts: { ...prev.writingDrafts, [promptId]: content },
    }));
  };

  const handleSaveSubmission = (entry: SavedWriting) => {
    setStore((prev) => ({
      ...prev,
      savedWritings: [entry, ...prev.savedWritings].slice(0, 60),
    }));
    logEvent(
      'writing_saved',
      `Lưu bài viết "${entry.title}" (${entry.charCount} chữ Hán)`,
      undefined,
      entry.level
    );
  };

  const handleRecordSpeaking = (promptId: string, accuracy: number) => {
    setStore((prev) => ({
      ...prev,
      speakingDone: {
        ...prev.speakingDone,
        [promptId]: Math.max(prev.speakingDone[promptId] ?? 0, accuracy),
      },
    }));
  };

  const handleSaveMockAttempt = (attempt: SavedMockAttempt) => {
    setStore((prev) => ({
      ...prev,
      mockAttempts: [attempt, ...prev.mockAttempts].slice(0, 40),
    }));
    logEvent(
      'mock_completed',
      `Hoàn thành ${attempt.title}: Trắc nghiệm ${attempt.scorePercent}% (${attempt.objectiveCorrect}/${attempt.objectiveTotal})${
        attempt.writingScore !== undefined ? ` · Viết Hanban ${attempt.writingScore}/100` : ''
      }`,
      undefined,
      attempt.level
    );
  };

  const handleCookieChoice = (choiceLevel: 'essential' | 'all') => {
    setCookieConsent(saveCookieConsent(choiceLevel));
    logEvent(
      'consent_accepted',
      `Xác nhận tùy chọn Cookie/Lưu trữ: ${choiceLevel === 'all' ? 'Tất cả' : 'Chỉ thiết yếu'}`
    );
  };

  const handlePracticeContext = useCallback((label: string, itemId?: string) => {
    practiceContextRef.current = { label, itemId };
  }, []);

  const handlePracticeGateActive = useCallback((entered: boolean) => {
    practiceEnteredRef.current = entered;
  }, []);

  const renderStudentGate = (title: string, description: string) => (
    <section className="band stack-md">
      <h1 style={{ margin: 0, fontSize: '1.3rem' }}>{title}</h1>
      <div className="notice notice-warn">{description}</div>
      <div className="row">
        <button type="button" className="btn btn-primary" onClick={() => navigate('auth', level)}>
          Đăng nhập / Đăng ký tài khoản học viên
        </button>
        <button type="button" className="btn" onClick={() => navigate('overview', level)}>
          Về trang Tổng quan
        </button>
      </div>
    </section>
  );

  return (
    <>
      <a href="#main-content" className="skip-link">
        Chuyển đến nội dung chính
      </a>
      <header className="app-header">
        <div className="header-inner">
          <a
            href={routeUrl(level, 'overview')}
            className="brand-link"
            onClick={(e) => {
              e.preventDefault();
              navigate('overview', level);
            }}
          >
            <span className="brand-seal" aria-hidden="true">
              笔墨
            </span>
            <div>
              <div className="brand-title">Bút Mặc HSK</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--ink-muted)', fontWeight: 500 }}>
                butmachsk.vercel.app
              </div>
            </div>
          </a>

          <div className="level-strip" role="group" aria-label="Chọn cấp độ HSK từ 1 đến 6">
            {HSK_LEVELS.map((lv) => (
              <button
                key={lv}
                type="button"
                className="level-btn"
                aria-pressed={level === lv}
                onClick={() => navigate(tab, lv)}
              >
                HSK {lv}
              </button>
            ))}
          </div>

          <div className="header-tools">
            <div className="search-wrap">
              <label htmlFor="global-search" className="sr-only">
                Tìm từ vựng, ngữ pháp, bài đọc hoặc đề viết HSK 1–6
              </label>
              <span className="search-icon">
                <SearchIcon size={15} />
              </span>
              <input
                ref={searchInputRef}
                id="global-search"
                type="search"
                className="search-input"
                value={query}
                placeholder="Tìm chữ Hán, pinyin, nghĩa (phím /)..."
                onFocus={() => setSearchOpen(true)}
                onBlur={() => window.setTimeout(() => setSearchOpen(false), 180)}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSearchOpen(true);
                }}
              />
              {searchOpen && query.trim().length > 0 && (
                <div className="search-results" role="listbox" aria-label="Kết quả tìm kiếm">
                  {searchHits.length === 0 ? (
                    <div style={{ padding: '10px 12px' }} className="page-meta">
                      Không tìm thấy mục nào khớp “{query}”.
                    </div>
                  ) : (
                    searchHits.map((hit) => (
                      <button
                        key={`${hit.tab}-${hit.id}`}
                        type="button"
                        className="search-item"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          navigate(hit.tab, hit.level, hit.resumeItemId ?? '');
                          setQuery('');
                          setSearchOpen(false);
                        }}
                      >
                        <div>
                          <div className="zh" style={{ fontWeight: 600 }}>
                            {hit.primary}
                          </div>
                          <div className="page-meta" style={{ margin: 0 }}>
                            {hit.secondary}
                          </div>
                        </div>
                        <span className="tag">{hit.kind}</span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>

            <button
              type="button"
              className="icon-btn"
              aria-pressed={showPinyin}
              onClick={() => setShowPinyin((v) => !v)}
            >
              Phiên âm: {showPinyin ? 'Bật' : 'Tắt'}
            </button>

            <button
              type="button"
              className="icon-btn"
              aria-label={theme === 'dark' ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
            >
              <SunMoonIcon size={15} dark={theme === 'dark'} />
              <span>{theme === 'dark' ? 'Sáng' : 'Tối'}</span>
            </button>

            <button
              type="button"
              className={`icon-btn ${tab === 'auth' ? 'btn-primary' : ''}`}
              aria-pressed={tab === 'auth'}
              onClick={() => navigate('auth', level)}
            >
              {activeAccount
                ? `${activeAccount.displayName}${activeAccount.role === 'admin' ? ' (Admin)' : ''}`
                : 'Đăng nhập / Đăng ký'}
            </button>
          </div>
        </div>

        <nav className="tab-bar" aria-label="Các khu vực học tập">
          <div className="tab-list">
            {navTabs.map((item) => (
              <a
                key={item.id}
                href={routeUrl(level, item.id)}
                className="tab-link"
                aria-current={tab === item.id ? 'page' : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(item.id, level);
                }}
              >
                {item.label}
              </a>
            ))}
          </div>
        </nav>
      </header>

      <main id="main-content" className="app-main">
        <Suspense
          fallback={
            <div className="band suspense-fallback" role="status" aria-live="polite">
              Đang tải khu vực học tập…
            </div>
          }
        >
        {tab === 'overview' && (
          <OverviewView
            level={level}
            activeAccount={activeAccount}
            store={store}
            onNavigate={navigate}
            onResumePractice={handleResumePractice}
            onRemoveSavedPractice={handleRemoveSavedPractice}
            onSetExamDate={handleSetExamDate}
            onToggleDailyTask={handleToggleDailyTask}
          />
        )}
        {tab === 'vocab' && (
          <StudyGoalGate
            level={level}
            moduleId="vocab"
            savedGoal={store.moduleGoals?.[`${level}:vocab`]}
            forceEnter={resumeTarget?.tab === 'vocab'}
            onActiveChange={handlePracticeGateActive}
            onConfirmGoal={(goal) => handleConfirmModuleGoal('vocab', goal)}
          >
            <VocabView
              level={level}
              store={store}
              showPinyin={showPinyin}
              initialLesson={
                resumeTarget?.tab === 'vocab' && resumeTarget.itemId
                  ? Number(resumeTarget.itemId)
                  : undefined
              }
              onContextChange={handlePracticeContext}
              onSetMastery={handleSetMastery}
            />
          </StudyGoalGate>
        )}
        {tab === 'grammar' && (
          <StudyGoalGate
            level={level}
            moduleId="grammar"
            savedGoal={store.moduleGoals?.[`${level}:grammar`]}
            forceEnter={resumeTarget?.tab === 'grammar'}
            onActiveChange={handlePracticeGateActive}
            onConfirmGoal={(goal) => handleConfirmModuleGoal('grammar', goal)}
          >
            <GrammarView
              level={level}
              store={store}
              showPinyin={showPinyin}
              onContextChange={handlePracticeContext}
              onMarkGrammarDone={handleMarkGrammarDone}
            />
          </StudyGoalGate>
        )}
        {tab === 'reading' && (
          <StudyGoalGate
            level={level}
            moduleId="reading"
            savedGoal={store.moduleGoals?.[`${level}:reading`]}
            forceEnter={resumeTarget?.tab === 'reading'}
            onActiveChange={handlePracticeGateActive}
            onConfirmGoal={(goal) => handleConfirmModuleGoal('reading', goal)}
          >
            <ReadingView
              level={level}
              store={store}
              showPinyin={showPinyin}
              initialPassageId={
                resumeTarget?.tab === 'reading' ? resumeTarget.itemId : undefined
              }
              onContextChange={handlePracticeContext}
              onMarkReadingDone={handleMarkReadingDone}
            />
          </StudyGoalGate>
        )}
        {tab === 'writing' && (
          <StudyGoalGate
            level={level}
            moduleId="writing"
            savedGoal={store.moduleGoals?.[`${level}:writing`]}
            forceEnter={resumeTarget?.tab === 'writing'}
            onActiveChange={handlePracticeGateActive}
            onConfirmGoal={(goal) => handleConfirmModuleGoal('writing', goal)}
          >
            <WritingView
              level={level}
              store={store}
              initialPromptId={
                resumeTarget?.tab === 'writing' ? resumeTarget.itemId : undefined
              }
              onContextChange={handlePracticeContext}
              onSaveDraft={handleSaveDraft}
              onSaveSubmission={handleSaveSubmission}
            />
          </StudyGoalGate>
        )}
        {tab === 'speaking' && (
          <StudyGoalGate
            level={level}
            moduleId="speaking"
            savedGoal={store.moduleGoals?.[`${level}:speaking`]}
            forceEnter={resumeTarget?.tab === 'speaking'}
            onActiveChange={handlePracticeGateActive}
            onConfirmGoal={(goal) => handleConfirmModuleGoal('speaking', goal)}
          >
            <SpeakingView
              level={level}
              store={store}
              showPinyin={showPinyin}
              initialPromptId={
                resumeTarget?.tab === 'speaking' ? resumeTarget.itemId : undefined
              }
              onContextChange={handlePracticeContext}
              onRecordSpeakingScore={handleRecordSpeaking}
            />
          </StudyGoalGate>
        )}
        {/* Point 3 & 5: Mock Exam has NO StudyGoalGate and is student/admin only */}
        {tab === 'mock' && (
          <MockExamView
            level={level}
            activeAccount={activeAccount}
            previousAttempts={store.mockAttempts}
            onSaveAttempt={handleSaveMockAttempt}
            onExamRunningChange={setMockExamRunning}
            onNavigate={navigate}
          />
        )}
        {/* Point 6: Ranking, Analytics/Logs, Progress, and Admin are restricted from Guests */}
        {tab === 'ranking' &&
          (isLoggedIn ? (
            <RankingView
              accounts={accounts}
              activeAccount={activeAccount}
              activeStore={store}
              onNavigate={navigate}
            />
          ) : (
            renderStudentGate(
              'Xếp hạng học tập dành cho tài khoản học viên',
              'Tài khoản khách không hiển thị bảng xếp hạng và thống kê tiến trình. Hãy đăng nhập hoặc đăng ký tài khoản học viên.'
            )
          ))}
        {tab === 'analytics' &&
          (isLoggedIn ? (
            <AnalyticsView
              visits={visits}
              activities={activities}
              accounts={accounts}
              activeUid={actor.uid}
              isAdmin={isAdmin}
              onToggleAccountStatus={handleToggleAccountStatus}
              onNavigateAdmin={() => navigate('admin', level)}
            />
          ) : (
            renderStudentGate(
              'Nhật ký học & truy cập chỉ dành cho tài khoản học viên và Admin',
              'Tài khoản khách chỉ có quyền luyện tập kỹ năng, không xem được nhật ký truy cập và bảng quản lý.'
            )
          ))}
        {tab === 'admin' && (
          <AdminView
            activeAccount={activeAccount}
            accounts={accounts}
            visits={visits}
            activities={activities}
            onRefreshAccounts={handleRefreshAdminAccounts}
            onToggleAccountStatus={handleToggleAccountStatus}
            onNavigate={navigate}
          />
        )}
        {tab === 'progress' &&
          (isLoggedIn ? (
            <ProgressView
              store={store}
              onSelectLevel={(lv) => navigate('overview', lv)}
              onImportStore={(next) => setStore(next)}
              onResetStore={() => setStore(defaultStore())}
            />
          ) : (
            renderStudentGate(
              'Quản lý tiến độ chỉ dành cho tài khoản học viên và Admin',
              'Đăng nhập tài khoản học viên để theo dõi chi tiết tiến độ 6 cấp HSK, lịch sử bài viết và sao lưu JSON.'
            )
          ))}
        {tab === 'auth' && (
          <AuthView
            activeAccount={activeAccount}
            activeStore={store}
            onAuthChange={handleAuthChange}
            onAccountDeleted={handleSelfAccountDeleted}
            onExportPersonalData={handleExportPersonalData}
            onNavigate={navigate}
          />
        )}
        {tab === 'privacy' && <PrivacyView onNavigate={navigate} />}
        </Suspense>
      </main>

      {/* Point 1: Mock Exam navigation warning dialog */}
      <ModalDialog
        open={pendingNav?.kind === 'mock-exit'}
        title="Cảnh báo chuyển mục khi đang thi thử"
        onClose={() => setPendingNav(null)}
      >
        <div className="notice notice-err">
          Bạn đang làm dở bài thi thử HSK {level}. Nếu rời sang mục khác ngay lúc này,{' '}
          <strong>toàn bộ quy trình thi thử sẽ bị mất</strong> và file nghe sẽ dừng phát ngay lập tức.
        </div>
        <div className="row" style={{ justifyContent: 'flex-end' }}>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setPendingNav(null)}
          >
            Hủy — Ở lại tiếp tục thi
          </button>
          <button type="button" className="btn" onClick={handleDiscardAndLeave}>
            Xác nhận thoát &amp; hủy bài thi
          </button>
        </div>
      </ModalDialog>

      {/* Point 2: Skill practice save progress dialog (logged-in student/admin only) */}
      <ModalDialog
        open={pendingNav?.kind === 'practice-save'}
        title="Lưu tiến trình luyện tập trước khi chuyển mục?"
        onClose={() => setPendingNav(null)}
      >
        <p style={{ margin: 0 }}>
          Bạn đang luyện tập: <strong>{practiceContextRef.current.label || `HSK ${level}`}</strong>.
        </p>
        <p className="page-meta" style={{ margin: 0 }}>
          Nếu chọn <strong>Lưu tiến trình</strong>, hệ thống sẽ tạo mục gợi ý ngay trên trang Tổng quan để lần sau bạn bấm tiếp tục đúng vị trí này.
        </p>
        <div className="row" style={{ justifyContent: 'flex-end' }}>
          <button type="button" className="btn" onClick={() => setPendingNav(null)}>
            Ở lại tiếp tục học
          </button>
          <button type="button" className="btn" onClick={handleDiscardAndLeave}>
            Không lưu &amp; chuyển mục
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleSaveCurrentPracticeAndLeave}
          >
            Lưu tiến trình &amp; chuyển mục
          </button>
        </div>
      </ModalDialog>

      {!cookieConsent && (
        <aside className="cookie-banner" role="dialog" aria-label="Thông báo Cookie và lưu trữ dữ liệu">
          <div className="cookie-banner-inner">
            <div style={{ flex: '1 1 380px' }}>
              <strong>Thông báo Lưu trữ &amp; Bảo vệ Dữ liệu Cá nhân (butmachsk.vercel.app)</strong>
              <p className="page-meta" style={{ margin: '3px 0 0' }}>
                Tuân thủ Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15 &amp; NĐ 13/2023/NĐ-CP: Website dùng lưu trữ trình duyệt để lưu tiến độ học và thống kê phiên. Xem{' '}
                <a
                  href={routeUrl(level, 'privacy')}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('privacy', level);
                  }}
                >
                  Chính sách bảo mật ({PRIVACY_POLICY_VERSION})
                </a>
                .
              </p>
            </div>
            <div className="row">
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => handleCookieChoice('essential')}
              >
                Chỉ dùng thiết yếu
              </button>
              <button
                type="button"
                className="btn btn-sm btn-primary"
                onClick={() => handleCookieChoice('all')}
              >
                Đồng ý tất cả
              </button>
            </div>
          </div>
        </aside>
      )}

      <footer className="app-footer">
        <div className="footer-inner">
          <span>
            <strong>butmachsk.vercel.app</strong> (Bút Mặc HSK · 笔墨 HSK) — HSK 3.0 Cấp 1–4 (《新HSK教程》) &amp; HSK 2.0 Cấp 5–6 ({HSK2_TOTAL_WORDS.toLocaleString('vi-VN')} từ · 100% nghĩa Việt · 24 đề thi chuẩn Hanban).
          </span>
          <div className="row" style={{ gap: 14 }}>
            <a
              href={routeUrl(level, 'privacy')}
              onClick={(e) => {
                e.preventDefault();
                navigate('privacy', level);
              }}
            >
              Chính sách bảo mật &amp; Điều khoản ({PRIVACY_POLICY_VERSION})
            </a>
            <span>Liên hệ DPO: privacy@butmachsk.io</span>
          </div>
        </div>
      </footer>
    </>
  );
}
