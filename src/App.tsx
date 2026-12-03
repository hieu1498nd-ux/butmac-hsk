import { useEffect, useMemo, useRef, useState } from 'react';
import { HSK_LEVELS } from './data/levels';
import { VOCAB_BANK } from './data/vocab';
import { getCachedVocabAll, useLevelVocab } from './data/vocabLoader';
import { GRAMMAR_BANK } from './data/grammar';
import { READING_PASSAGES } from './data/reading';
import { WRITING_PROMPTS } from './data/writing';
import type { AppTab, HskLevel, MasteryState, SavedMockAttempt, SavedWriting, StudyStore } from './types';
import { foldText, todayIso } from './utils/chinese';
import { defaultStore, isValidLevel, loadStore, saveStore } from './utils/storage';
import { SearchIcon, SunMoonIcon } from './components/Icons';
import { OverviewView } from './views/OverviewView';
import { VocabView } from './views/VocabView';
import { GrammarView } from './views/GrammarView';
import { ReadingView } from './views/ReadingView';
import { WritingView } from './views/WritingView';
import { SpeakingView } from './views/SpeakingView';
import { MockExamView } from './views/MockExamView';
import { ProgressView } from './views/ProgressView';

const TABS: { id: AppTab; label: string }[] = [
  { id: 'overview', label: 'Tổng quan' },
  { id: 'vocab', label: 'Từ vựng' },
  { id: 'grammar', label: 'Ngữ pháp' },
  { id: 'reading', label: 'Đọc hiểu' },
  { id: 'writing', label: 'Luyện viết' },
  { id: 'speaking', label: 'Nghe & Nói' },
  { id: 'mock', label: 'Thi thử' },
  { id: 'progress', label: 'Tiến độ' },
];

const VALID_TABS = new Set<AppTab>(TABS.map((t) => t.id));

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
}

export function App() {
  const initial = useMemo(() => readRouteFromUrl(), []);
  const [level, setLevel] = useState<HskLevel>(initial.level);
  const [tab, setTab] = useState<AppTab>(initial.tab);
  const [store, setStore] = useState<StudyStore>(() => loadStore());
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

  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const { items: activeLevelVocab } = useLevelVocab(level);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem('butmac_theme', theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    saveStore(store);
  }, [store]);

  useEffect(() => {
    const onPop = () => {
      const next = readRouteFromUrl();
      setLevel(next.level);
      setTab(next.tab);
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

  const navigate = (nextTab: AppTab, nextLevel: HskLevel = level) => {
    setLevel(nextLevel);
    setTab(nextTab);
    const url = routeUrl(nextLevel, nextTab);
    if (window.location.search !== url) {
      window.history.pushState(null, '', url);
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
    setStore((prev) => ({ ...prev, grammarDone: { ...prev.grammarDone, [id]: true } }));
  };

  const handleMarkReadingDone = (id: string) => {
    setStore((prev) => ({ ...prev, readingDone: { ...prev.readingDone, [id]: true } }));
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
  };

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
            <span className="brand-title">Bút Mặc HSK</span>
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
          </div>
        </div>

        <nav className="tab-bar" aria-label="Các khu vực học tập">
          <div className="tab-list">
            {TABS.map((item) => (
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
        {tab === 'overview' && (
          <OverviewView
            level={level}
            store={store}
            onNavigate={navigate}
            onSetExamDate={handleSetExamDate}
            onToggleDailyTask={handleToggleDailyTask}
          />
        )}
        {tab === 'vocab' && (
          <VocabView
            level={level}
            store={store}
            showPinyin={showPinyin}
            onSetMastery={handleSetMastery}
          />
        )}
        {tab === 'grammar' && (
          <GrammarView
            level={level}
            store={store}
            showPinyin={showPinyin}
            onMarkGrammarDone={handleMarkGrammarDone}
          />
        )}
        {tab === 'reading' && (
          <ReadingView
            level={level}
            store={store}
            showPinyin={showPinyin}
            onMarkReadingDone={handleMarkReadingDone}
          />
        )}
        {tab === 'writing' && (
          <WritingView
            level={level}
            store={store}
            onSaveDraft={handleSaveDraft}
            onSaveSubmission={handleSaveSubmission}
          />
        )}
        {tab === 'speaking' && (
          <SpeakingView
            level={level}
            store={store}
            showPinyin={showPinyin}
            onRecordSpeakingScore={handleRecordSpeaking}
          />
        )}
        {tab === 'mock' && (
          <MockExamView level={level} onSaveAttempt={handleSaveMockAttempt} />
        )}
        {tab === 'progress' && (
          <ProgressView
            store={store}
            onSelectLevel={(lv) => navigate('overview', lv)}
            onImportStore={(next) => setStore(next)}
            onResetStore={() => setStore(defaultStore())}
          />
        )}
      </main>

      <footer className="app-footer">
        <div className="footer-inner">
          <span>Bút Mặc HSK (笔墨 HSK) — Chương trình chuẩn HSK 2.0 (4.991 từ · HSK 1–6).</span>
          <span>
            Dữ liệu mở: complete-hsk-vocabulary (MIT), CC-CEDICT (CC BY-SA 4.0), hanviet-pinyin-wordlist (MIT).
          </span>
        </div>
      </footer>
    </>
  );
}
