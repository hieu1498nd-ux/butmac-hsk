import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CURRICULUM_STANDARD_BY_LEVEL,
  HSK2_LESSON_COUNTS,
  HSK30_LESSON_TITLES,
  LEVEL_TEXTBOOK_NAMES,
  useLevelVocab,
} from '../data/vocabLoader';
import type { HskLevel, MasteryState, StudyStore, VocabItem } from '../types';
import { foldText } from '../utils/chinese';
import { TonePinyin } from '../components/TonePinyin';
import { HanziPad } from '../components/HanziPad';
import { VolumeIcon } from '../components/Icons';
import { canSpeakZh, speakZh, stopSpeaking } from '../utils/speech';

interface VocabViewProps {
  level: HskLevel;
  store: StudyStore;
  showPinyin: boolean;
  initialLesson?: number;
  onContextChange?: (label: string, itemId?: string) => void;
  onSetMastery: (vocabId: string, state: MasteryState) => void;
}

const STATE_LABEL: Record<MasteryState, string> = {
  new: 'Chưa thuộc',
  learning: 'Đang ôn',
  mastered: 'Đã thuộc',
};

const PAGE_SIZE = 40;

export function VocabView({
  level,
  store,
  showPinyin,
  initialLesson,
  onContextChange,
  onSetMastery,
}: VocabViewProps) {
  const { items: levelWords, loading, error, retry } = useLevelVocab(level);
  const [mode, setMode] = useState<'table' | 'flashcard'>('table');
  const [statusFilter, setStatusFilter] = useState<'all' | MasteryState>('all');
  const [lessonFilter, setLessonFilter] = useState<number>(initialLesson ?? 0); // 0 = all lessons
  const [localQuery, setLocalQuery] = useState('');
  const [page, setPage] = useState(1);
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [practiceWord, setPracticeWord] = useState<VocabItem | null>(null);
  const [speechNotice, setSpeechNotice] = useState('');
  const tableTopRef = useRef<HTMLDivElement | null>(null);

  const lessonCount = HSK2_LESSON_COUNTS[level];
  const standard = CURRICULUM_STANDARD_BY_LEVEL[level];
  const textbookName = LEVEL_TEXTBOOK_NAMES[level];
  const lessonTitles = HSK30_LESSON_TITLES[level];

  const filtered = useMemo(() => {
    const q = foldText(localQuery);
    const rawQ = localQuery.trim();
    return levelWords.filter((item) => {
      if (lessonFilter > 0 && item.lesson !== lessonFilter) return false;
      const st = store.vocabMastery[item.id] ?? 'new';
      if (statusFilter !== 'all' && st !== statusFilter) return false;
      if (!q) return true;
      return (
        item.hanzi.includes(rawQ) ||
        (item.traditional?.includes(rawQ) ?? false) ||
        foldText(item.pinyin).includes(q) ||
        foldText(item.hanViet).includes(q) ||
        foldText(item.meaningVi).includes(q) ||
        foldText(item.meaningEn).includes(q)
      );
    });
  }, [levelWords, lessonFilter, statusFilter, localQuery, store.vocabMastery]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, safePage]);

  useEffect(() => {
    setLessonFilter(initialLesson ?? 0);
    setStatusFilter('all');
    setLocalQuery('');
    setPage(1);
    setCardIndex(0);
    setFlipped(false);
    setPracticeWord(null);
  }, [level, initialLesson]);

  useEffect(() => {
    const label =
      lessonFilter > 0
        ? `Từ vựng HSK ${level} · Bài ${lessonFilter} (${mode === 'flashcard' ? 'Thẻ lật' : 'Bảng từ'})`
        : `Từ vựng HSK ${level} · Toàn bộ (${mode === 'flashcard' ? 'Thẻ lật' : `Trang ${page}`})`;
    onContextChange?.(label, lessonFilter > 0 ? String(lessonFilter) : undefined);
  }, [level, lessonFilter, mode, page]);

  useEffect(() => {
    setPage(1);
    setCardIndex(0);
    setFlipped(false);
  }, [lessonFilter, statusFilter, localQuery]);

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  const safeCardIndex = Math.min(cardIndex, Math.max(0, filtered.length - 1));
  const currentCard = filtered[safeCardIndex] ?? null;

  const goToPage = (nextPage: number) => {
    setPage(nextPage);
    tableTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const playAudio = (text: string) => {
    if (!canSpeakZh()) {
      setSpeechNotice('Trình duyệt hiện tại không hỗ trợ đọc phát âm SpeechSynthesis.');
      return;
    }
    setSpeechNotice('');
    speakZh(text, 0.9);
  };

  useEffect(() => {
    if (mode !== 'flashcard' || !currentCard) return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.code === 'Space') {
        e.preventDefault();
        setFlipped((v) => !v);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setCardIndex((i) => (filtered.length ? (i - 1 + filtered.length) % filtered.length : 0));
        setFlipped(false);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setCardIndex((i) => (filtered.length ? (i + 1) % filtered.length : 0));
        setFlipped(false);
      } else if (e.key === '1') {
        onSetMastery(currentCard.id, 'new');
      } else if (e.key === '2') {
        onSetMastery(currentCard.id, 'learning');
      } else if (e.key === '3') {
        onSetMastery(currentCard.id, 'mastered');
        setCardIndex((i) => (filtered.length ? (i + 1) % filtered.length : 0));
        setFlipped(false);
      } else if (e.key.toLowerCase() === 's') {
        playAudio(currentCard.hanzi);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mode, currentCard, filtered.length, onSetMastery]);

  const masteredCount = levelWords.filter((v) => store.vocabMastery[v.id] === 'mastered').length;

  return (
    <div className="stack-lg">
      <div className="page-head">
        <div>
          <div className="row" style={{ marginBottom: 4 }}>
            <span className={`tag ${standard === 'HSK 3.0' ? 'tag-seal' : 'tag-slate'}`}>
              {standard}
            </span>
            <span className="tag">{textbookName}</span>
          </div>
          <h1>Từ vựng {standard} — Cấp {level}</h1>
          <p className="page-meta">
            Đủ bộ chuẩn {standard} HSK {level} ({levelWords.length || '…'} từ · {lessonCount} bài), kèm âm Hán-Việt theo phiên âm, bộ thủ và đọc tiếng phổ thông. Đã thuộc{' '}
            <strong>{masteredCount}</strong>/{levelWords.length || '…'} từ.
          </p>
        </div>
        <div className="row">
          <button
            type="button"
            className={`btn btn-sm ${mode === 'table' ? 'btn-primary' : ''}`}
            aria-pressed={mode === 'table'}
            onClick={() => setMode('table')}
          >
            Bảng từ vựng
          </button>
          <button
            type="button"
            className={`btn btn-sm ${mode === 'flashcard' ? 'btn-primary' : ''}`}
            aria-pressed={mode === 'flashcard'}
            onClick={() => setMode('flashcard')}
          >
            Thẻ lật ôn nhanh
          </button>
        </div>
      </div>

      {speechNotice && <div className="notice notice-warn">{speechNotice}</div>}

      <section className="band stack-sm" aria-label="Bộ lọc từ vựng HSK 2.0">
        <div className="row" style={{ alignItems: 'flex-end' }}>
          <div className="field" style={{ minWidth: 170 }}>
            <label htmlFor="lesson-select">Bài trong giáo trình</label>
            <select
              id="lesson-select"
              className="select"
              value={lessonFilter}
              onChange={(e) => setLessonFilter(Number(e.target.value))}
            >
              <option value={0}>Tất cả {lessonCount} bài</option>
              {Array.from({ length: lessonCount }, (_, i) => i + 1).map((num) => (
                <option key={num} value={num}>
                  Bài {num}
                  {lessonTitles?.[num] ? ` — ${lessonTitles[num]}` : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="field" style={{ flex: '1 1 220px' }}>
            <label htmlFor="vocab-local-search">Lọc trong HSK {level}</label>
            <input
              id="vocab-local-search"
              type="search"
              className="input"
              value={localQuery}
              onChange={(e) => setLocalQuery(e.target.value)}
              placeholder="Gõ chữ Hán, pinyin, Hán-Việt hoặc nghĩa..."
            />
          </div>

          <div className="row" role="group" aria-label="Lọc trạng thái thuộc từ">
            {(['all', 'new', 'learning', 'mastered'] as const).map((key) => (
              <button
                key={key}
                type="button"
                className={`btn btn-sm ${statusFilter === key ? 'btn-primary' : ''}`}
                aria-pressed={statusFilter === key}
                onClick={() => setStatusFilter(key)}
              >
                {key === 'all' ? 'Tất cả' : STATE_LABEL[key]}
              </button>
            ))}
          </div>
        </div>

        <div className="row-between">
          <span className="page-meta" style={{ margin: 0 }}>
            Đang hiển thị {filtered.length} từ khớp bộ lọc
            {lessonFilter > 0 ? ` (Bài ${lessonFilter})` : ''}.
          </span>
          <span className="page-meta" style={{ margin: 0 }}>
            Thanh điệu: <span className="t1">1 (ā)</span> · <span className="t2">2 (á)</span> ·{' '}
            <span className="t3">3 (ǎ)</span> · <span className="t4">4 (à)</span>
          </span>
        </div>
      </section>

      {practiceWord && (
        <section className="band stack-md" aria-labelledby="hanzi-pad-title">
          <div className="row-between">
            <h2 id="hanzi-pad-title" style={{ margin: 0, fontSize: '1.05rem' }}>
              Tập viết chữ Hán (米字格): <span className="zh">{practiceWord.hanzi}</span>
              {practiceWord.hanViet ? ` — ${practiceWord.hanViet}` : ''}
              {practiceWord.meaningVi ? ` (${practiceWord.meaningVi})` : ''}
            </h2>
            <button type="button" className="btn btn-sm" onClick={() => setPracticeWord(null)}>
              Đóng bảng viết
            </button>
          </div>
          <div className="row" style={{ alignItems: 'flex-start', gap: 18 }}>
            {Array.from(practiceWord.hanzi)
              .filter((c) => /[\u3400-\u9fff]/.test(c))
              .slice(0, 4)
              .map((ch, idx) => (
                <div key={`${practiceWord.id}-${idx}`} className="stack-sm">
                  <div className="zh" style={{ fontSize: '1.2rem', fontWeight: 600 }}>
                    Chữ {idx + 1}: {ch}
                  </div>
                  <HanziPad character={ch} />
                </div>
              ))}
          </div>
        </section>
      )}

      {loading ? (
        <div className="band">
          <p style={{ margin: 0 }}>Đang tải bộ từ vựng chuẩn HSK {level}…</p>
        </div>
      ) : error ? (
        <div className="band stack-sm">
          <div className="notice notice-err">{error}</div>
          <div>
            <button type="button" className="btn btn-sm btn-primary" onClick={retry}>
              Thử tải lại dữ liệu HSK {level}
            </button>
          </div>
        </div>
      ) : filtered.length === 0 ? (
        <div className="band">
          <p style={{ margin: 0 }}>
            Không tìm thấy từ nào khớp điều kiện lọc trong HSK {level}. Hãy đổi bài hoặc xóa từ khóa lọc.
          </p>
        </div>
      ) : mode === 'table' ? (
        <div ref={tableTopRef} className="stack-md">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Bài / Chữ Hán</th>
                  <th>Phiên âm &amp; Hán-Việt</th>
                  <th>Nghĩa &amp; Ví dụ</th>
                  <th>Trạng thái</th>
                  <th>Thực hành</th>
                </tr>
              </thead>
              <tbody>
                {pageItems.map((item) => {
                  const st = store.vocabMastery[item.id] ?? 'new';
                  return (
                    <tr key={item.id}>
                      <td>
                        <div className="hanzi-cell">{item.hanzi}</div>
                        <div className="page-meta" style={{ margin: '2px 0 0' }}>
                          Bài {item.lesson}
                          {item.traditional ? ` · Phồn: ${item.traditional}` : ''}
                          {item.radical ? ` · Bộ ${item.radical}` : ''}
                        </div>
                      </td>
                      <td>
                        {showPinyin ? (
                          <div>
                            <TonePinyin text={item.pinyin} />
                          </div>
                        ) : (
                          <div className="page-meta" style={{ margin: 0 }}>
                            Đã ẩn phiên âm
                          </div>
                        )}
                        {item.hanViet && (
                          <div style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--slate)', marginTop: 2 }}>
                            {item.hanViet}
                          </div>
                        )}
                        <div className="page-meta" style={{ margin: '2px 0 0' }}>
                          {item.pos}
                          {item.classifiers?.length ? ` · Lượng từ: ${item.classifiers.join(', ')}` : ''}
                        </div>
                      </td>
                      <td>
                        {item.meaningVi && (
                          <div>
                            <strong>{item.meaningVi}</strong>
                          </div>
                        )}
                        {item.meaningEn && (
                          <div
                            className={item.meaningVi ? 'page-meta' : ''}
                            style={{ margin: item.meaningVi ? '2px 0 0' : 0 }}
                          >
                            {item.meaningEn}
                          </div>
                        )}
                        {item.exampleZh && (
                          <div style={{ marginTop: 6, paddingTop: 6, borderTop: '1px dashed var(--rule)' }}>
                            <div className="zh">{item.exampleZh}</div>
                            {showPinyin && item.examplePy && (
                              <div style={{ fontSize: '0.85rem' }}>
                                <TonePinyin text={item.examplePy} />
                              </div>
                            )}
                            {item.exampleVi && (
                              <div className="page-meta" style={{ margin: '2px 0 0' }}>
                                {item.exampleVi}
                              </div>
                            )}
                          </div>
                        )}
                      </td>
                      <td>
                        <label htmlFor={`mastery-${item.id}`} className="sr-only">
                          Mức độ thuộc từ {item.hanzi}
                        </label>
                        <select
                          id={`mastery-${item.id}`}
                          className="select"
                          value={st}
                          onChange={(e) => onSetMastery(item.id, e.target.value as MasteryState)}
                        >
                          <option value="new">Chưa thuộc</option>
                          <option value="learning">Đang ôn</option>
                          <option value="mastered">Đã thuộc</option>
                        </select>
                      </td>
                      <td>
                        <div className="row">
                          <button
                            type="button"
                            className="btn btn-sm"
                            aria-label={`Nghe phát âm ${item.hanzi}`}
                            onClick={() => playAudio(item.hanzi)}
                          >
                            <VolumeIcon size={14} /> Nghe
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm"
                            onClick={() => setPracticeWord(item)}
                          >
                            Tập viết
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <nav className="row-between" aria-label="Phân trang bảng từ vựng">
              <span className="page-meta" style={{ margin: 0 }}>
                Trang {safePage}/{totalPages} (từ {(safePage - 1) * PAGE_SIZE + 1} đến{' '}
                {Math.min(safePage * PAGE_SIZE, filtered.length)} trên {filtered.length} từ)
              </span>
              <div className="row">
                <button
                  type="button"
                  className="btn btn-sm"
                  disabled={safePage <= 1}
                  onClick={() => goToPage(Math.max(1, safePage - 1))}
                >
                  Trang trước
                </button>
                <button
                  type="button"
                  className="btn btn-sm"
                  disabled={safePage >= totalPages}
                  onClick={() => goToPage(Math.min(totalPages, safePage + 1))}
                >
                  Trang sau
                </button>
              </div>
            </nav>
          )}
        </div>
      ) : (
        currentCard && (
          <div className="flashcard-stage stack-md">
            <div className="row-between">
              <span className="page-meta" style={{ margin: 0 }}>
                Thẻ {safeCardIndex + 1}/{filtered.length} · Bài {currentCard.lesson}
                {currentCard.radical ? ` · Bộ ${currentCard.radical}` : ''}
              </span>
              <span className={`tag ${store.vocabMastery[currentCard.id] === 'mastered' ? 'tag-jade' : ''}`}>
                {STATE_LABEL[store.vocabMastery[currentCard.id] ?? 'new']}
              </span>
            </div>

            <div>
              <div className="flashcard-hanzi">{currentCard.hanzi}</div>
              {currentCard.traditional && (
                <div className="page-meta" style={{ margin: '0 0 4px' }}>
                  Phồn thể: <span className="zh">{currentCard.traditional}</span>
                </div>
              )}
              {showPinyin && (
                <div style={{ fontSize: '1.15rem' }}>
                  <TonePinyin text={currentCard.pinyin} />
                </div>
              )}
            </div>

            {flipped ? (
              <div className="stack-sm" style={{ paddingTop: 12, borderTop: '1px solid var(--rule)' }}>
                {currentCard.hanViet && (
                  <div style={{ fontWeight: 600, color: 'var(--slate)' }}>
                    Hán-Việt: {currentCard.hanViet} ({currentCard.pos})
                  </div>
                )}
                {currentCard.meaningVi && (
                  <div>
                    <strong>{currentCard.meaningVi}</strong>
                  </div>
                )}
                {currentCard.meaningEn && <div>{currentCard.meaningEn}</div>}
                {currentCard.exampleZh && (
                  <div style={{ marginTop: 6, paddingTop: 6, borderTop: '1px dashed var(--rule)' }}>
                    <div className="zh" style={{ fontSize: '1.1rem' }}>
                      {currentCard.exampleZh}
                    </div>
                    {showPinyin && currentCard.examplePy && <TonePinyin text={currentCard.examplePy} />}
                    {currentCard.exampleVi && (
                      <div className="page-meta" style={{ margin: '2px 0 0' }}>
                        {currentCard.exampleVi}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <p className="page-meta" style={{ margin: 0 }}>
                Nhấn nút bên dưới hoặc phím Space để lật xem Hán-Việt, nghĩa và ví dụ.
              </p>
            )}

            <div className="row-between" style={{ paddingTop: 12, borderTop: '1px solid var(--rule)' }}>
              <div className="row">
                <button type="button" className="btn btn-primary" onClick={() => setFlipped((v) => !v)}>
                  {flipped ? 'Úp thẻ' : 'Lật xem nghĩa (Space)'}
                </button>
                <button
                  type="button"
                  className="btn"
                  onClick={() =>
                    playAudio(
                      currentCard.exampleZh
                        ? `${currentCard.hanzi}。${currentCard.exampleZh}`
                        : currentCard.hanzi
                    )
                  }
                >
                  <VolumeIcon size={15} /> Nghe (S)
                </button>
              </div>
              <div className="row">
                <button
                  type="button"
                  className="btn btn-sm"
                  disabled={filtered.length <= 1}
                  onClick={() => {
                    setCardIndex((i) => (filtered.length ? (i - 1 + filtered.length) % filtered.length : 0));
                    setFlipped(false);
                  }}
                >
                  ← Thẻ trước
                </button>
                <button
                  type="button"
                  className="btn btn-sm"
                  disabled={filtered.length <= 1}
                  onClick={() => {
                    setCardIndex((i) => (filtered.length ? (i + 1) % filtered.length : 0));
                    setFlipped(false);
                  }}
                >
                  Thẻ sau →
                </button>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => {
                    onSetMastery(currentCard.id, 'learning');
                    setCardIndex((i) => (i + 1) % filtered.length);
                    setFlipped(false);
                  }}
                >
                  Cần ôn thêm (2)
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-jade"
                  onClick={() => {
                    onSetMastery(currentCard.id, 'mastered');
                    setCardIndex((i) => (i + 1) % filtered.length);
                    setFlipped(false);
                  }}
                >
                  Đã thuộc (3)
                </button>
              </div>
            </div>
          </div>
        )
      )}
    </div>
  );
}
