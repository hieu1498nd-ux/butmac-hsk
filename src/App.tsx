import { useEffect, useMemo, useRef, useState } from 'react';
import { getLevelMeta, HSK_LEVELS } from './data/levels';
import { VOCAB_BANK } from './data/vocab';
import { getCachedVocabAll, HSK2_TOTAL_WORDS, useLevelVocab } from './data/vocabLoader';
import { GRAMMAR_BANK } from './data/grammar';
import { READING_PASSAGES } from './data/reading';
import { WRITING_PROMPTS } from './data/writing';
import { useI18n } from './i18n/I18nContext';
import { LANGUAGE_LABELS } from './i18n/translations';
import type {
  ActivityEvent,
  AppTab,
  CurriculumStandard,
  HskLevel,
  MasteryState,
  ModuleGoal,
  OnboardingProfile,
  QuestAttempt,
  SavedMockAttempt,
  SavedWriting,
  StudyModuleId,
  StudyStore,
  UiLanguage,
  UserAccount,
  VisitEvent,
} from './types';
import { foldText, todayIso } from './utils/chinese';
import { defaultStore, isValidLevel, loadStoreForUid, saveStoreForUid } from './utils/storage';
import {
  evaluateStreakOnLoad,
  recordDailyCompletion,
  recordStudyActivity,
} from './utils/streak';
import {
  getActiveAccount,
  isAdminAccount,
  loadAccounts,
  loadCookieConsent,
  logoutAccount,
  PRIVACY_POLICY_VERSION,
  saveCookieConsent,
  toggleAccountStatus,
  type CookieConsentChoice,
} from './services/auth';
import { loadActivities, loadVisits, recordActivity, recordVisit } from './services/analytics';
import { useSessionTimeout } from './hooks/useSessionTimeout';
import { SearchIcon, SunMoonIcon } from './components/Icons';
import { StudyGoalGate } from './components/StudyGoalGate';
import { FloatingGoalBubble } from './components/FloatingGoalBubble';
import { OnboardingModal } from './components/OnboardingModal';
import { SessionTimeoutModal } from './components/SessionTimeoutModal';
import { OverviewView } from './views/OverviewView';
import { VocabView } from './views/VocabView';
import { GrammarView } from './views/GrammarView';
import { ReadingView } from './views/ReadingView';
import { WritingView } from './views/WritingView';
import { SpeakingView } from './views/SpeakingView';
import { MockExamView } from './views/MockExamView';
import { ProfileView } from './views/ProfileView';
import { ProgressView } from './views/ProgressView';
import { RankingView } from './views/RankingView';
import { AnalyticsView } from './views/AnalyticsView';
import { AdminView } from './views/AdminView';
import { AuthView } from './views/AuthView';
import { PrivacyView } from './views/PrivacyView';

const BASE_NAV_TAB_IDS: AppTab[] = [
  'overview',
  'vocab',
  'grammar',
  'reading',
  'writing',
  'speaking',
  'mock',
  'profile',
  'ranking',
  'progress',
];

const VALID_TABS = new Set<AppTab>([
  ...BASE_NAV_TAB_IDS,
  'analytics',
  'admin',
  'auth',
  'privacy',
]);

function readRouteFromUrl(): { level: HskLevel; tab: AppTab } {
  if (window.location.pathname === '/admin') {
    return { level: 1, tab: 'admin' };
  }
  const params = new URLSearchParams(window.location.search);
  const rawLv = Number(params.get('lv'));
  const rawTab = params.get('tab') as AppTab | null;
  return {
    level: isValidLevel(rawLv) ? rawLv : 1,
    tab: rawTab && VALID_TABS.has(rawTab) ? rawTab : 'overview',
  };
}

function routeUrl(level: HskLevel, tab: AppTab): string {
  if (tab === 'admin') return '/admin';
  return `/?lv=${level}&tab=${tab}`;
}

interface SearchHit {
  id: string;
  level: HskLevel;
  tab: AppTab;
  primary: string;
  secondary: string;
  kind: string;
}

export function App() {
  const { lang, setLang, t } = useI18n();
  const initial = useMemo(() => readRouteFromUrl(), []);
  const [level, setLevel] = useState<HskLevel>(initial.level);
  const [tab, setTab] = useState<AppTab>(initial.tab);
  const [tabHistory, setTabHistory] = useState<AppTab[]>(['overview']);

  const [activeAccount, setActiveAccount] = useState<UserAccount | null>(() => getActiveAccount());
  const [accounts, setAccounts] = useState<UserAccount[]>(() => loadAccounts());
  const [store, setStore] = useState<StudyStore>(() => {
    const loaded = loadStoreForUid(getActiveAccount()?.uid ?? null);
    return {
      ...loaded,
      streak: evaluateStreakOnLoad(loaded.streak, todayIso()),
    };
  });

  const [visits, setVisits] = useState<VisitEvent[]>(() => loadVisits());
  const [activities, setActivities] = useState<ActivityEvent[]>(() => loadActivities());
  const [cookieConsent, setCookieConsent] = useState<CookieConsentChoice | null>(() =>
    loadCookieConsent()
  );
  const [showPinyin, setShowPinyin] = useState<boolean>(() => initial.level <= 4);
  const [onboardingOpen, setOnboardingOpen] = useState<boolean>(
    () => !store.onboarding?.completed && initial.tab !== 'admin'
  );

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem('butmac_theme');
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {
      // ignore storage errors
    }
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const visitLoggedRef = useRef(false);
  const { items: activeLevelVocab } = useLevelVocab(level);

  const isAdmin = isAdminAccount(activeAccount);
  const standard: CurriculumStandard = store.standard ?? 'HSK 3.0';

  const navTabs = useMemo(() => {
    const base = BASE_NAV_TAB_IDS.map((id) => ({ id, label: t.tabs[id] }));
    if (isAdmin) {
      return [...base, { id: 'admin' as AppTab, label: t.tabs.admin }];
    }
    return base;
  }, [isAdmin, t]);

  const actor = useMemo(
    () => ({
      uid: activeAccount?.uid ?? 'guest',
      displayName: activeAccount?.displayName ?? 'Khách',
    }),
    [activeAccount]
  );

  const { warningSecondsLeft, continueSession } = useSessionTimeout(activeAccount, () => {
    void logoutAccount();
    setActiveAccount(null);
    setStore(loadStoreForUid(null));
    navigate('auth', level);
  });

  useEffect(() => {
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
      const next = readRouteFromUrl();
      setLevel(next.level);
      setTab(next.tab);
      setShowPinyin(next.level <= 4);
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

  const navigate = (nextTab: AppTab, nextLevel: HskLevel = level) => {
    if (nextLevel !== level) {
      logEvent('level_switch', `Chuyển sang lộ trình HSK ${nextLevel}`, undefined, nextLevel);
      setShowPinyin(nextLevel <= 4);
    }
    if (nextTab !== tab) {
      setTabHistory((prev) => [...prev.slice(-10), tab]);
    }
    setLevel(nextLevel);
    setTab(nextTab);
    const url = routeUrl(nextLevel, nextTab);
    if (window.location.pathname + window.location.search !== url) {
      window.history.pushState(null, '', url);
    }
  };

  const handleGoBack = () => {
    const prev = tabHistory[tabHistory.length - 1];
    if (prev && prev !== tab) {
      setTabHistory((h) => h.slice(0, -1));
      setTab(prev);
      const url = routeUrl(level, prev);
      window.history.pushState(null, '', url);
    } else {
      navigate('overview', level);
    }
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
    const loaded = loadStoreForUid(nextAccount?.uid ?? null);
    setStore({
      ...loaded,
      streak: evaluateStreakOnLoad(loaded.streak, todayIso()),
    });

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
      if (nextAccount.role === 'admin') {
        navigate('admin', level);
      }
    } else if (kind === 'logout') {
      logEvent('logout', 'Đăng xuất tài khoản', prevActor);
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
    setStore((prev) => ({
      ...prev,
      examDate: date,
      examLevel: lv,
      examDates: { ...(prev.examDates ?? {}), [lv]: date },
    }));
  };

  const handleSubmitQuestAttempt = (taskId: string, attempt: QuestAttempt, lv: HskLevel) => {
    const today = todayIso();
    const key = `${today}:${lv}`;
    const resultKey = `${key}:${taskId}`;
    const meta = getLevelMeta(lv, standard);

    setStore((prev) => {
      const prevAttempt = prev.questResults?.[resultKey];
      const nextAttempt: QuestAttempt = {
        ...attempt,
        attempts: (prevAttempt?.attempts ?? 0) + 1,
      };

      const prevChecks = prev.dailyChecks[key] ?? [];
      const nextChecks = attempt.passed
        ? Array.from(new Set([...prevChecks, taskId]))
        : prevChecks.filter((id) => id !== taskId);

      let nextStreak = recordStudyActivity(prev.streak, today, attempt.passed ? 25 : 5);
      const allPassed = meta.dailyTasks.every((dt) => nextChecks.includes(dt.id));
      if (allPassed) {
        nextStreak = recordDailyCompletion(nextStreak, today, 50);
      }

      return {
        ...prev,
        dailyChecks: { ...prev.dailyChecks, [key]: nextChecks },
        questResults: { ...(prev.questResults ?? {}), [resultKey]: nextAttempt },
        streak: nextStreak,
      };
    });
  };

  const handleSetMastery = (vocabId: string, state: MasteryState) => {
    const today = todayIso();
    setStore((prev) => ({
      ...prev,
      vocabMastery: { ...prev.vocabMastery, [vocabId]: state },
      streak: state === 'mastered' ? recordStudyActivity(prev.streak, today, 5) : prev.streak,
    }));
  };

  const handleMarkGrammarDone = (id: string) => {
    const today = todayIso();
    setStore((prev) => {
      if (prev.grammarDone[id]) return prev;
      logEvent('grammar_done', `Hoàn thành điểm ngữ pháp ${id}`, undefined, level);
      return {
        ...prev,
        grammarDone: { ...prev.grammarDone, [id]: true },
        streak: recordStudyActivity(prev.streak, today, 15),
      };
    });
  };

  const handleMarkReadingDone = (id: string) => {
    const today = todayIso();
    setStore((prev) => {
      if (prev.readingDone[id]) return prev;
      logEvent('reading_done', `Hoàn thành bài đọc hiểu ${id}`, undefined, level);
      return {
        ...prev,
        readingDone: { ...prev.readingDone, [id]: true },
        streak: recordStudyActivity(prev.streak, today, 15),
      };
    });
  };

  const handleSaveDraft = (promptId: string, content: string) => {
    setStore((prev) => ({
      ...prev,
      writingDrafts: { ...prev.writingDrafts, [promptId]: content },
    }));
  };

  const handleSaveSubmission = (entry: SavedWriting) => {
    const today = todayIso();
    setStore((prev) => ({
      ...prev,
      savedWritings: [entry, ...prev.savedWritings].slice(0, 60),
      streak: recordStudyActivity(prev.streak, today, 20),
    }));
    logEvent(
      'writing_saved',
      `Lưu bài viết "${entry.title}" (${entry.charCount} chữ Hán)`,
      undefined,
      entry.level
    );
  };

  const handleRecordSpeaking = (promptId: string, accuracy: number) => {
    const today = todayIso();
    setStore((prev) => ({
      ...prev,
      speakingDone: {
        ...prev.speakingDone,
        [promptId]: Math.max(prev.speakingDone[promptId] ?? 0, accuracy),
      },
      streak: recordStudyActivity(prev.streak, today, 10),
    }));
  };

  const handleSaveMockAttempt = (attempt: SavedMockAttempt) => {
    const today = todayIso();
    setStore((prev) => ({
      ...prev,
      mockAttempts: [attempt, ...prev.mockAttempts].slice(0, 40),
      streak: recordStudyActivity(prev.streak, today, 30),
    }));
    logEvent(
      'mock_completed',
      `Hoàn thành ${attempt.title}: ${attempt.scorePercent}% (${attempt.objectiveCorrect}/${attempt.objectiveTotal}), viết ${attempt.writingChars} chữ`,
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

  const handleCompleteOnboarding = (profile: OnboardingProfile, nextStandard: CurriculumStandard) => {
    setStore((prev) => ({
      ...prev,
      standard: nextStandard,
      onboarding: profile,
    }));
    setLevel(profile.currentLevel);
    setShowPinyin(profile.currentLevel <= 4);
    setOnboardingOpen(false);
    navigate('overview', profile.currentLevel);
  };

  const todayKey = `${todayIso()}:${level}`;
  const todayTasks = getLevelMeta(level, standard).dailyTasks;
  const todayDoneCount = (store.dailyChecks[todayKey] ?? []).length;

  return (
    <>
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
              <div className="brand-title">{t.brandTitle}</div>
              <div className="brand-sub">{t.brandSub}</div>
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

          <div className="standard-toggle" role="group" aria-label={t.standardLabel}>
            {(['HSK 2.0', 'HSK 3.0'] as CurriculumStandard[]).map((std) => (
              <button
                key={std}
                type="button"
                className={`chip-btn ${standard === std ? 'is-active' : ''}`}
                onClick={() => setStore((prev) => ({ ...prev, standard: std }))}
              >
                {std}
              </button>
            ))}
          </div>

          <div className="header-tools">
            <div className="search-wrap">
              <label htmlFor="global-search" className="sr-only">
                Tìm kiếm HSK 1–6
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
                placeholder={t.searchPlaceholder}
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
                          navigate(hit.tab, hit.level);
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

            <select
              aria-label="Ngôn ngữ giao diện"
              className="select select-compact"
              value={lang}
              onChange={(e) => setLang(e.target.value as UiLanguage)}
            >
              {(Object.keys(LANGUAGE_LABELS) as UiLanguage[]).map((code) => (
                <option key={code} value={code}>
                  {LANGUAGE_LABELS[code]}
                </option>
              ))}
            </select>

            <button
              type="button"
              className="icon-btn"
              aria-pressed={showPinyin}
              onClick={() => setShowPinyin((v) => !v)}
            >
              {showPinyin ? t.pinyinOn : t.pinyinOff}
            </button>

            <button
              type="button"
              className="icon-btn"
              aria-label="Đổi giao diện sáng/tối"
              onClick={() => setTheme((th) => (th === 'dark' ? 'light' : 'dark'))}
            >
              <SunMoonIcon size={15} dark={theme === 'dark'} />
              <span>{theme === 'dark' ? t.lightTheme : t.darkTheme}</span>
            </button>

            <button
              type="button"
              className={`icon-btn ${tab === 'auth' ? 'btn-primary' : ''}`}
              aria-pressed={tab === 'auth'}
              onClick={() => navigate('auth', level)}
            >
              {activeAccount
                ? `${activeAccount.displayName}${activeAccount.role === 'admin' ? ' (Admin)' : ''}`
                : t.loginSignup}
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

      <main className="app-main">
        {tab !== 'overview' && (
          <div className="subnav-breadcrumb-bar">
            <button type="button" className="btn btn-sm" onClick={handleGoBack}>
              {t.backButton}
            </button>
            <nav className="breadcrumb" aria-label="Breadcrumb">
              <button
                type="button"
                className="breadcrumb-link"
                onClick={() => navigate('overview', level)}
              >
                {t.homeBreadcrumb}
              </button>
              <span aria-hidden="true">/</span>
              <span>
                HSK {level} ({standard})
              </span>
              <span aria-hidden="true">/</span>
              <strong>{t.tabs[tab] ?? tab}</strong>
            </nav>
          </div>
        )}

        {tab === 'overview' && (
          <OverviewView
            level={level}
            standard={standard}
            store={store}
            onNavigate={navigate}
            onSetExamDate={handleSetExamDate}
            onSubmitQuestAttempt={handleSubmitQuestAttempt}
            onDismissMissedNotice={() =>
              setStore((prev) => ({
                ...prev,
                streak: { ...prev.streak, missedResetFlag: false },
              }))
            }
            onOpenOnboarding={() => setOnboardingOpen(true)}
          />
        )}
        {tab === 'vocab' && (
          <StudyGoalGate
            level={level}
            standard={standard}
            moduleId="vocab"
            savedGoal={store.moduleGoals?.[`${level}:vocab`]}
            onConfirmGoal={(goal) => handleConfirmModuleGoal('vocab', goal)}
          >
            <VocabView
              level={level}
              store={store}
              showPinyin={showPinyin}
              voiceGender={store.voiceGender}
              speechRate={store.speechRate}
              onSetMastery={handleSetMastery}
            />
          </StudyGoalGate>
        )}
        {tab === 'grammar' && (
          <StudyGoalGate
            level={level}
            standard={standard}
            moduleId="grammar"
            savedGoal={store.moduleGoals?.[`${level}:grammar`]}
            onConfirmGoal={(goal) => handleConfirmModuleGoal('grammar', goal)}
          >
            <GrammarView
              level={level}
              store={store}
              showPinyin={showPinyin}
              voiceGender={store.voiceGender}
              speechRate={store.speechRate}
              onMarkGrammarDone={handleMarkGrammarDone}
            />
          </StudyGoalGate>
        )}
        {tab === 'reading' && (
          <StudyGoalGate
            level={level}
            standard={standard}
            moduleId="reading"
            savedGoal={store.moduleGoals?.[`${level}:reading`]}
            onConfirmGoal={(goal) => handleConfirmModuleGoal('reading', goal)}
          >
            <ReadingView
              level={level}
              store={store}
              showPinyin={showPinyin}
              voiceGender={store.voiceGender}
              speechRate={store.speechRate}
              onMarkReadingDone={handleMarkReadingDone}
            />
          </StudyGoalGate>
        )}
        {tab === 'writing' && (
          <StudyGoalGate
            level={level}
            standard={standard}
            moduleId="writing"
            savedGoal={store.moduleGoals?.[`${level}:writing`]}
            onConfirmGoal={(goal) => handleConfirmModuleGoal('writing', goal)}
          >
            <WritingView
              level={level}
              store={store}
              onSaveDraft={handleSaveDraft}
              onSaveSubmission={handleSaveSubmission}
            />
          </StudyGoalGate>
        )}
        {tab === 'speaking' && (
          <StudyGoalGate
            level={level}
            standard={standard}
            moduleId="speaking"
            savedGoal={store.moduleGoals?.[`${level}:speaking`]}
            onConfirmGoal={(goal) => handleConfirmModuleGoal('speaking', goal)}
          >
            <SpeakingView
              level={level}
              store={store}
              showPinyin={showPinyin}
              voiceGender={store.voiceGender}
              speechRate={store.speechRate}
              onRecordSpeakingScore={handleRecordSpeaking}
            />
          </StudyGoalGate>
        )}
        {tab === 'mock' && (
          <StudyGoalGate
            level={level}
            standard={standard}
            moduleId="mock"
            savedGoal={store.moduleGoals?.[`${level}:mock`]}
            onConfirmGoal={(goal) => handleConfirmModuleGoal('mock', goal)}
          >
            <MockExamView
              level={level}
              initialStandard={standard}
              voiceGender={store.voiceGender}
              speechRate={store.speechRate}
              previousAttempts={store.mockAttempts}
              onSaveAttempt={handleSaveMockAttempt}
              onNavigate={navigate}
            />
          </StudyGoalGate>
        )}
        {tab === 'profile' && (
          <ProfileView
            store={store}
            activeLevel={level}
            userName={actor.displayName}
            onImportStore={(next) => setStore(next)}
          />
        )}
        {tab === 'ranking' && (
          <RankingView
            activeAccount={activeAccount}
            activeStore={store}
            accounts={accounts}
            onNavigate={navigate}
          />
        )}
        {tab === 'analytics' && (
          <AnalyticsView
            visits={visits}
            activities={activities}
            accounts={accounts}
            isAdmin={isAdmin}
            onToggleAccountStatus={handleToggleAccountStatus}
            onNavigateAdmin={() => navigate('admin', level)}
          />
        )}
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
        {tab === 'progress' && (
          <ProgressView
            store={store}
            onSelectLevel={(lv) => navigate('overview', lv)}
            onImportStore={(next) => setStore(next)}
            onResetStore={() => setStore(defaultStore())}
          />
        )}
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
      </main>

      <FloatingGoalBubble
        level={level}
        standard={standard}
        examDate={store.examDates?.[level] ?? ''}
        streakCurrent={store.streak.current}
        doneTasks={todayDoneCount}
        totalTasks={todayTasks.length}
        dailyMinutes={store.onboarding.dailyMinutes || 30}
        onUpdateGoal={({ level: nextLv, standard: nextStd, examDate, dailyMinutes }) => {
          setStore((prev) => ({
            ...prev,
            standard: nextStd,
            examDate,
            examLevel: nextLv,
            examDates: { ...(prev.examDates ?? {}), [nextLv]: examDate },
            onboarding: {
              ...prev.onboarding,
              currentLevel: nextLv,
              dailyMinutes,
              updatedAt: new Date().toISOString(),
            },
          }));
          navigate(tab, nextLv);
        }}
      />

      {onboardingOpen && (
        <OnboardingModal
          initialProfile={store.onboarding}
          initialStandard={standard}
          onComplete={handleCompleteOnboarding}
          onSkip={() => {
            setStore((prev) => ({
              ...prev,
              onboarding: { ...prev.onboarding, completed: true },
            }));
            setOnboardingOpen(false);
          }}
        />
      )}

      {warningSecondsLeft !== null && (
        <SessionTimeoutModal
          secondsLeft={warningSecondsLeft}
          onContinue={continueSession}
          onLogoutNow={() => {
            void logoutAccount();
            setActiveAccount(null);
            setStore(loadStoreForUid(null));
            navigate('auth', level);
          }}
        />
      )}

      {!cookieConsent && (
        <aside className="cookie-banner" role="dialog" aria-label="Thông báo Cookie và lưu trữ dữ liệu">
          <div className="cookie-banner-inner">
            <div style={{ flex: '1 1 380px' }}>
              <strong>Thông báo Lưu trữ &amp; Bảo vệ Dữ liệu Cá nhân (butmachsk.vercel.app)</strong>
              <p className="page-meta" style={{ margin: '3px 0 0' }}>
                Website lưu tiến độ học tập an toàn trên trình duyệt của bạn. Xem{' '}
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
            <strong>Bút Mặc HSK · 笔墨 HSK</strong> (butmachsk.vercel.app) — Lộ trình chuẩn HSK 2.0 &amp; HSK 3.0 từ Cấp 1 đến Cấp 6 ({HSK2_TOTAL_WORDS.toLocaleString('vi-VN')} từ · 24 đề thi thử).
          </span>
          <div className="row" style={{ gap: 14 }}>
            <a
              href={routeUrl(level, 'privacy')}
              onClick={(e) => {
                e.preventDefault();
                navigate('privacy', level);
              }}
            >
              Chính sách bảo mật &amp; Điều khoản
            </a>
            <span>Hỗ trợ: privacy@butmachsk.io</span>
          </div>
        </div>
      </footer>
    </>
  );
}
