import { useEffect, useMemo, useState } from 'react';
import { WRITING_PROMPTS } from '../data/writing';
import type { HskLevel, SavedWriting, StudyStore } from '../types';
import {
  autoFormatComposition,
  buildGridRows,
  checkCompositionLayout,
  countVisibleChars,
  FULLWIDTH_SPACE,
} from '../utils/chinese';
import { VolumeIcon } from '../components/Icons';
import { speakZh, stopSpeaking } from '../utils/speech';

interface WritingViewProps {
  level: HskLevel;
  store: StudyStore;
  initialPromptId?: string;
  onContextChange?: (label: string, itemId?: string) => void;
  onSaveDraft: (promptId: string, content: string) => void;
  onSaveSubmission: (entry: SavedWriting) => void;
}

export function WritingView({
  level,
  store,
  initialPromptId,
  onContextChange,
  onSaveDraft,
  onSaveSubmission,
}: WritingViewProps) {
  const prompts = useMemo(() => WRITING_PROMPTS.filter((p) => p.level === level), [level]);
  const [selectedId, setSelectedId] = useState(
    (initialPromptId && prompts.some((p) => p.id === initialPromptId)
      ? initialPromptId
      : prompts[0]?.id) ?? ''
  );
  const [viewMode, setViewMode] = useState<'editor' | 'grid'>('editor');
  const [showSample, setShowSample] = useState(false);
  const [checkedRubric, setCheckedRubric] = useState<Record<number, boolean>>({});
  const [timerRunning, setTimerRunning] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [saveMessage, setSaveMessage] = useState('');
  const [hideSourceInSummary, setHideSourceInSummary] = useState(false);

  const prompt = prompts.find((p) => p.id === selectedId) ?? prompts[0];
  const text = prompt ? store.writingDrafts[prompt.id] ?? '' : '';

  useEffect(() => {
    const first =
      (initialPromptId && prompts.find((p) => p.id === initialPromptId)) || prompts[0];
    setSelectedId(first?.id ?? '');
    setShowSample(false);
    setCheckedRubric({});
    setTimerRunning(false);
    setSecondsLeft((first?.suggestedMinutes ?? 10) * 60);
    setSaveMessage('');
    setHideSourceInSummary(false);
  }, [level, prompts, initialPromptId]);

  useEffect(() => {
    if (prompt) onContextChange?.(prompt.title, prompt.id);
  }, [prompt?.id]);

  useEffect(() => {
    if (!prompt) return;
    stopSpeaking();
    setTimerRunning(false);
    setSecondsLeft(prompt.suggestedMinutes * 60);
    setCheckedRubric({});
    setShowSample(false);
    setSaveMessage('');
    setHideSourceInSummary(false);
  }, [prompt?.id]);

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  useEffect(() => {
    if (timerRunning && secondsLeft === 0) {
      setTimerRunning(false);
    }
  }, [timerRunning, secondsLeft]);

  if (!prompt) return null;

  const analysis = checkCompositionLayout(text, {
    expectTitle: prompt.kind === 'summary',
    minChars: prompt.minChars,
    maxChars: prompt.maxChars,
    keywords: prompt.keywords,
  });

  const visibleCount = countVisibleChars(text);
  const gridRows = buildGridRows(text, 20, prompt.kind === 'summary' ? 12 : 7);
  const layoutIssuesCount =
    analysis.lines.filter((l) => !l.ok).length + analysis.warnings.length;

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const insertSnippet = (snippet: string) => {
    const next = text ? `${text}${snippet}` : `${FULLWIDTH_SPACE}${FULLWIDTH_SPACE}${snippet}`;
    onSaveDraft(prompt.id, next);
  };

  const handleSaveSubmission = () => {
    if (!text.trim()) {
      setSaveMessage('Hãy viết nội dung trước khi lưu vào lịch sử bài viết.');
      return;
    }
    const doneRubric = Object.values(checkedRubric).filter(Boolean).length;
    onSaveSubmission({
      id: `sub-${Date.now()}`,
      promptId: prompt.id,
      level: prompt.level,
      title: prompt.title,
      content: text,
      charCount: analysis.hanziCount,
      layoutIssues: layoutIssuesCount,
      selfChecksDone: doneRubric,
      selfChecksTotal: prompt.rubricChecks.length,
      savedAt: new Date().toISOString(),
    });
    setSaveMessage('Đã lưu bài viết vào mục Tiến độ trên máy của bạn.');
  };

  return (
    <div className="stack-lg">
      <div className="page-head">
        <div>
          <h1>Luyện viết &amp; Giấy ô vuông 方格纸 — HSK {level}</h1>
          <p className="page-meta">
            Soạn bài trực tiếp, xem bản hiển thị ô vuông 20 cột, kiểm tra lùi 2 ô đầu đoạn và đối chiếu từ khóa.
          </p>
        </div>
        <div className="row">
          <span className="tag" aria-live="polite">
            Đồng hồ: {mins}:{secs}
          </span>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => setTimerRunning((r) => !r)}
          >
            {timerRunning ? 'Tạm dừng' : 'Bấm giờ thi'}
          </button>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => {
              setTimerRunning(false);
              setSecondsLeft(prompt.suggestedMinutes * 60);
            }}
          >
            Đặt lại giờ
          </button>
        </div>
      </div>

      <div className="passage-list" role="tablist" aria-label="Chọn đề luyện viết">
        {prompts.map((p) => (
          <button
            key={p.id}
            type="button"
            role="tab"
            aria-selected={p.id === prompt.id}
            className={`btn ${p.id === prompt.id ? 'btn-primary' : ''}`}
            onClick={() => setSelectedId(p.id)}
          >
            {p.title}
          </button>
        ))}
      </div>

      <div className="split-2">
        <section className="band stack-md">
          <div>
            <h2 style={{ margin: 0, fontSize: '1.12rem' }}>{prompt.title}</h2>
            <p className="page-meta" style={{ marginTop: 4 }}>
              {prompt.instruction}
            </p>
          </div>

          {prompt.sourceText && (
            <div className="stack-sm">
              <div className="row-between">
                <strong>Văn bản gốc (đọc ghi nhớ trước khi viết 缩写)</strong>
                <div className="row">
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => speakZh(prompt.sourceText ?? '', 0.95)}
                  >
                    <VolumeIcon size={14} /> Nghe văn bản
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm"
                    aria-pressed={hideSourceInSummary}
                    onClick={() => setHideSourceInSummary((v) => !v)}
                  >
                    {hideSourceInSummary ? 'Hiện lại văn bản gốc' : 'Ẩn văn bản gốc như thi thật'}
                  </button>
                </div>
              </div>
              {!hideSourceInSummary && <div className="source-reading">{prompt.sourceText}</div>}
            </div>
          )}

          {prompt.scrambledParts && (
            <div className="stack-sm">
              <strong>Bấm từng mảnh từ để ghép nhanh vào bài:</strong>
              <div className="row">
                {prompt.scrambledParts.map((part, i) => (
                  <button
                    key={i}
                    type="button"
                    className="btn btn-sm zh"
                    onClick={() => insertSnippet(part)}
                  >
                    {part}
                  </button>
                ))}
              </div>
            </div>
          )}

          {prompt.keywords && prompt.keywords.length > 0 && (
            <div className="stack-sm">
              <strong>Từ khóa cần có trong bài ({analysis.keywordsMatched.length}/{prompt.keywords.length}):</strong>
              <div className="row">
                {prompt.keywords.map((kw) => {
                  const used = analysis.keywordsMatched.includes(kw);
                  return (
                    <button
                      key={kw}
                      type="button"
                      className={`btn btn-sm zh ${used ? 'btn-jade' : ''}`}
                      onClick={() => insertSnippet(kw)}
                      title="Bấm để chèn từ khóa vào bài viết"
                    >
                      {kw} {used ? '(Đã dùng)' : ''}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="row-between" style={{ paddingTop: 8, borderTop: '1px solid var(--rule)' }}>
            <div className="row" role="group" aria-label="Chế độ hiển thị bài viết">
              <button
                type="button"
                className={`btn btn-sm ${viewMode === 'editor' ? 'btn-primary' : ''}`}
                aria-pressed={viewMode === 'editor'}
                onClick={() => setViewMode('editor')}
              >
                Soạn văn bản
              </button>
              <button
                type="button"
                className={`btn btn-sm ${viewMode === 'grid' ? 'btn-primary' : ''}`}
                aria-pressed={viewMode === 'grid'}
                onClick={() => setViewMode('grid')}
              >
                Xem giấy ô vuông 方格纸
              </button>
            </div>
            <div className="row">
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => onSaveDraft(prompt.id, autoFormatComposition(text))}
              >
                Chuẩn hóa lùi 2 ô &amp; dấu câu
              </button>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => insertSnippet(`${FULLWIDTH_SPACE}${FULLWIDTH_SPACE}`)}
              >
                Chèn 2 ô đầu đoạn
              </button>
            </div>
          </div>

          {viewMode === 'editor' ? (
            <div className="field">
              <label htmlFor="writing-editor">
                Bài viết của bạn (Mục tiêu: {prompt.minChars}–{prompt.maxChars} chữ Hán)
              </label>
              <textarea
                id="writing-editor"
                className="writing-textarea"
                value={text}
                onChange={(e) => onSaveDraft(prompt.id, e.target.value)}
                placeholder="Gõ tiếng Trung tại đây. Bấm nút 'Chuẩn hóa lùi 2 ô & dấu câu' nếu muốn tự động căn đầu đoạn..."
              />
            </div>
          ) : (
            <div className="stack-sm">
              <div className="page-meta" style={{ margin: 0 }}>
                Bản mô phỏng giấy viết HSK chuẩn 20 ô/hàng (ô tô nền là khoảng lùi đầu dòng, dấu câu hiển thị màu đỏ chu sa).
              </div>
              <div className="fanggezhi" aria-label="Giấy ô vuông 20 cột hiển thị bài viết">
                {gridRows.map((row, rIdx) => (
                  <div key={rIdx} className="fgz-row">
                    {row.map((cell, cIdx) => (
                      <div
                        key={cIdx}
                        className={`fgz-cell ${cell.isIndent ? 'is-indent' : ''} ${
                          cell.isPunct ? 'is-punct' : ''
                        }`}
                      >
                        {cell.char}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="row-between">
            <span className="page-meta" style={{ margin: 0 }}>
              Chữ Hán: <strong>{analysis.hanziCount}</strong> / {prompt.minChars}–{prompt.maxChars} · Tổng ký tự:{' '}
              {visibleCount}
            </span>
            <div className="row">
              <button
                type="button"
                className="btn btn-sm"
                aria-pressed={showSample}
                onClick={() => setShowSample((v) => !v)}
              >
                {showSample ? 'Ẩn bài mẫu' : 'Xem bài mẫu tham khảo'}
              </button>
              <button type="button" className="btn btn-primary btn-sm" onClick={handleSaveSubmission}>
                Lưu bài viết vào lịch sử
              </button>
            </div>
          </div>

          {saveMessage && <div className="notice notice-ok">{saveMessage}</div>}

          {showSample && (
            <div className="stack-sm" style={{ paddingTop: 12, borderTop: '1px solid var(--rule)' }}>
              <div className="row-between">
                <strong>Bài mẫu chuẩn HSK {prompt.level}</strong>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => speakZh(prompt.sampleAnswer, 0.92)}
                >
                  <VolumeIcon size={14} /> Nghe bài mẫu
                </button>
              </div>
              <div className="source-reading">{prompt.sampleAnswer}</div>
              <p className="page-meta" style={{ margin: 0 }}>
                <strong>Ghi chú chấm điểm:</strong> {prompt.sampleNote}
              </p>
            </div>
          )}
        </section>

        <aside className="stack-md">
          <section className="band stack-sm">
            <h3 style={{ margin: 0, fontSize: '1.02rem' }}>Kiểm tra bố cục 方格纸</h3>
            {text.trim().length === 0 ? (
              <p className="page-meta" style={{ margin: 0 }}>
                Nhập bài viết để bộ kiểm tra tự động rà soát lùi đầu dòng, dấu câu tiếng Trung và số chữ.
              </p>
            ) : (
              <div className="stack-sm">
                {analysis.lines.map((line) => (
                  <div
                    key={line.lineIndex}
                    className={line.ok ? 'notice notice-ok' : 'notice notice-warn'}
                  >
                    {line.message}
                  </div>
                ))}
                {analysis.warnings.map((w, i) => (
                  <div key={i} className="notice notice-err">
                    {w}
                  </div>
                ))}
                {layoutIssuesCount === 0 && analysis.keywordsMissing.length === 0 && (
                  <div className="notice notice-ok">
                    Bố cục ô vuông, dấu câu và từ khóa đều đạt yêu cầu cơ bản.
                  </div>
                )}
              </div>
            )}
          </section>

          <section className="band stack-sm">
            <h3 style={{ margin: 0, fontSize: '1.02rem' }}>Tự rà soát theo tiêu chí HSK</h3>
            <ul className="check-list">
              {prompt.rubricChecks.map((rule, idx) => (
                <li key={idx} className="check-row">
                  <label className="check-label">
                    <input
                      type="checkbox"
                      checked={!!checkedRubric[idx]}
                      onChange={() =>
                        setCheckedRubric((prev) => ({ ...prev, [idx]: !prev[idx] }))
                      }
                    />
                    <span className={checkedRubric[idx] ? 'done-text' : ''}>{rule}</span>
                  </label>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}
