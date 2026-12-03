import { useEffect, useState } from 'react';
import { MOCK_EXAMS } from '../data/mocks';
import type { HskLevel, SavedMockAttempt } from '../types';
import { countHanzi } from '../utils/chinese';
import { VolumeIcon } from '../components/Icons';
import { speakZh, stopSpeaking } from '../utils/speech';

interface MockExamViewProps {
  level: HskLevel;
  onSaveAttempt: (attempt: SavedMockAttempt) => void;
}

const SECTION_LABEL: Record<'listening' | 'reading' | 'writing', string> = {
  listening: '听力 · Nghe',
  reading: '阅读 · Đọc',
  writing: '写作 · Viết',
};

export function MockExamView({ level, onSaveAttempt }: MockExamViewProps) {
  const exam = MOCK_EXAMS.find((m) => m.level === level) ?? MOCK_EXAMS[0];
  const [started, setStarted] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [writingAnswers, setWritingAnswers] = useState<Record<string, string>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState(exam.durationMinutes * 60);
  const [fontScale, setFontScale] = useState<1 | 1.15 | 1.3>(1);

  useEffect(() => {
    stopSpeaking();
    setStarted(false);
    setSubmitted(false);
    setCurrentIdx(0);
    setAnswers({});
    setWritingAnswers({});
    setFlagged({});
    setSecondsLeft(exam.durationMinutes * 60);
  }, [exam.id, exam.durationMinutes]);

  useEffect(() => {
    if (!started || submitted) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setSubmitted(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [started, submitted]);

  const currentQ = exam.questions[currentIdx];

  const objectiveQuestions = exam.questions.filter((q) => q.section !== 'writing');
  const objectiveCorrect = objectiveQuestions.filter(
    (q) => answers[q.id] === q.answerIndex
  ).length;
  const writingQ = exam.questions.find((q) => q.section === 'writing');
  const writingText = writingQ ? writingAnswers[writingQ.id] ?? '' : '';
  const writingChars = countHanzi(writingText);
  const scorePercent = objectiveQuestions.length
    ? Math.round((objectiveCorrect / objectiveQuestions.length) * 100)
    : 0;

  const handleSubmit = () => {
    stopSpeaking();
    setSubmitted(true);
    onSaveAttempt({
      id: `mock-${Date.now()}`,
      examId: exam.id,
      level: exam.level,
      title: exam.title,
      objectiveCorrect,
      objectiveTotal: objectiveQuestions.length,
      scorePercent,
      writingChars,
      completedAt: new Date().toISOString(),
    });
  };

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="stack-lg">
      <div className="page-head">
        <div>
          <h1>Phòng thi thử trên máy — HSK {level}</h1>
          <p className="page-meta">
            Bố cục 3 cột mô phỏng phòng thi HSK máy tính: danh sách câu kèm đánh dấu, khu làm bài chỉnh cỡ chữ, phiếu trả lời 答题卡 và chấm điểm tức thì.
          </p>
        </div>
        {started && (
          <div className="row">
            <span className="tag" aria-live="polite">
              Còn lại: {mins}:{secs}
            </span>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setFontScale(1)}
              aria-pressed={fontScale === 1}
            >
              A-
            </button>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setFontScale(1.15)}
              aria-pressed={fontScale === 1.15}
            >
              A
            </button>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setFontScale(1.3)}
              aria-pressed={fontScale === 1.3}
            >
              A+
            </button>
          </div>
        )}
      </div>

      {!started ? (
        <section className="band stack-md">
          <h2 style={{ margin: 0, fontSize: '1.15rem' }}>{exam.title}</h2>
          <dl className="spec-grid">
            <div>
              <dt>Số câu hỏi</dt>
              <dd>{exam.questions.length} câu (Nghe · Đọc · Viết)</dd>
            </div>
            <div>
              <dt>Thời gian làm bài</dt>
              <dd>{exam.durationMinutes} phút</dd>
            </div>
            <div>
              <dt>Chấm điểm</dt>
              <dd>Tự động phần Nghe/Đọc + bài mẫu đối chiếu phần Viết</dd>
            </div>
          </dl>
          <div className="row">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setStarted(true);
                setSubmitted(false);
                setCurrentIdx(0);
              }}
            >
              Bắt đầu làm đề HSK {level}
            </button>
          </div>
        </section>
      ) : (
        <div className="mock-room">
          {/* Left column: Section & Question list */}
          <aside className="band stack-sm" aria-label="Mục lục câu hỏi">
            <strong style={{ fontSize: '0.92rem' }}>Mục lục câu hỏi</strong>
            {exam.questions.map((q, idx) => {
              const isDone =
                q.section === 'writing'
                  ? (writingAnswers[q.id] ?? '').trim().length > 0
                  : answers[q.id] !== undefined;
              return (
                <button
                  key={q.id}
                  type="button"
                  className="mock-nav-item"
                  aria-current={idx === currentIdx ? 'step' : undefined}
                  onClick={() => setCurrentIdx(idx)}
                >
                  <span>
                    Câu {idx + 1} · {SECTION_LABEL[q.section].split(' · ')[0]}
                  </span>
                  <span>
                    {flagged[q.id] ? '★ ' : ''}
                    {isDone ? 'Đã chọn' : 'Trống'}
                  </span>
                </button>
              );
            })}
          </aside>

          {/* Center column: Question workspace */}
          <section className="band stack-md" style={{ fontSize: `${fontScale}rem` }}>
            {submitted && (
              <div className="notice notice-ok">
                <strong>Kết quả trắc nghiệm (Nghe + Đọc):</strong> {objectiveCorrect}/
                {objectiveQuestions.length} câu đúng ({scorePercent}%). Phần Viết đạt{' '}
                <strong>{writingChars} chữ Hán</strong>. Đã lưu lượt thi vào mục Tiến độ.
              </div>
            )}

            <div className="row-between">
              <span className="tag tag-slate">
                Câu {currentIdx + 1}/{exam.questions.length} — {SECTION_LABEL[currentQ.section]}
              </span>
              <button
                type="button"
                className="btn btn-sm"
                aria-pressed={!!flagged[currentQ.id]}
                onClick={() =>
                  setFlagged((prev) => ({ ...prev, [currentQ.id]: !prev[currentQ.id] }))
                }
              >
                {flagged[currentQ.id] ? '★ Bỏ đánh dấu' : '☆ Đánh dấu xem lại'}
              </button>
            </div>

            {currentQ.audioZh && (
              <div className="row">
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => speakZh(currentQ.audioZh ?? '', 0.92)}
                >
                  <VolumeIcon size={15} /> Nghe đoạn băng câu {currentIdx + 1}
                </button>
                {submitted && (
                  <span className="zh" style={{ fontSize: '0.95rem', color: 'var(--ink-muted)' }}>
                    Nội dung băng: {currentQ.audioZh}
                  </span>
                )}
              </div>
            )}

            <div className="zh" style={{ fontSize: `${1.12 * fontScale}rem`, whiteSpace: 'pre-line' }}>
              {currentQ.promptZh}
            </div>

            {currentQ.section !== 'writing' && currentQ.options ? (
              <div className="option-list">
                {currentQ.options.map((opt, idx) => {
                  const picked = answers[currentQ.id];
                  let cls = 'option-btn';
                  if (submitted && idx === currentQ.answerIndex) cls += ' is-correct';
                  else if (submitted && idx === picked && idx !== currentQ.answerIndex)
                    cls += ' is-wrong';
                  return (
                    <button
                      key={idx}
                      type="button"
                      className={cls}
                      disabled={submitted}
                      aria-pressed={picked === idx}
                      onClick={() =>
                        setAnswers((prev) => ({ ...prev, [currentQ.id]: idx }))
                      }
                    >
                      <span>{String.fromCharCode(65 + idx)}.</span>
                      <span className="zh">{opt}</span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="field">
                <label htmlFor={`mock-writing-${currentQ.id}`}>
                  Bài viết (tối thiểu {currentQ.writingMinChars ?? 20} chữ Hán · Hiện có {writingChars} chữ)
                </label>
                <textarea
                  id={`mock-writing-${currentQ.id}`}
                  className="writing-textarea"
                  disabled={submitted}
                  value={writingAnswers[currentQ.id] ?? ''}
                  onChange={(e) =>
                    setWritingAnswers((prev) => ({ ...prev, [currentQ.id]: e.target.value }))
                  }
                  placeholder="Nhập câu trả lời bằng chữ Hán..."
                />
              </div>
            )}

            {submitted && (
              <div className="notice">
                <strong>Giải thích đáp án:</strong> {currentQ.explanation}
                {currentQ.sampleAnswer && (
                  <div className="zh" style={{ marginTop: 8, whiteSpace: 'pre-line' }}>
                    <strong>Bài mẫu tham khảo:</strong>
                    {'\n'}
                    {currentQ.sampleAnswer}
                  </div>
                )}
              </div>
            )}

            <div className="row-between" style={{ paddingTop: 10, borderTop: '1px solid var(--rule)' }}>
              <button
                type="button"
                className="btn btn-sm"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              >
                Câu trước
              </button>
              <button
                type="button"
                className="btn btn-sm"
                disabled={currentIdx === exam.questions.length - 1}
                onClick={() =>
                  setCurrentIdx((i) => Math.min(exam.questions.length - 1, i + 1))
                }
              >
                Câu tiếp theo
              </button>
            </div>
          </section>

          {/* Right column: Answer Sheet (答题卡) & Submit */}
          <aside className="band stack-md" aria-label="Phiếu trả lời">
            <div>
              <strong style={{ fontSize: '0.95rem' }}>Phiếu trả lời (答题卡)</strong>
              <p className="page-meta" style={{ margin: '2px 0 0' }}>
                HSK {level} · Chế độ thi máy
              </p>
            </div>

            <div className="answer-sheet-grid">
              {exam.questions.map((q, idx) => {
                const answered =
                  q.section === 'writing'
                    ? (writingAnswers[q.id] ?? '').trim().length > 0
                    : answers[q.id] !== undefined;
                const cls = [
                  'sheet-cell',
                  answered ? 'answered' : '',
                  flagged[q.id] ? 'flagged' : '',
                  idx === currentIdx ? 'current' : '',
                ]
                  .filter(Boolean)
                  .join(' ');
                return (
                  <button
                    key={q.id}
                    type="button"
                    className={cls}
                    onClick={() => setCurrentIdx(idx)}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            <div className="stack-sm">
              {!submitted ? (
                <button type="button" className="btn btn-primary" onClick={handleSubmit}>
                  Nộp bài &amp; chấm điểm
                </button>
              ) : (
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    setSubmitted(false);
                    setAnswers({});
                    setWritingAnswers({});
                    setFlagged({});
                    setCurrentIdx(0);
                    setSecondsLeft(exam.durationMinutes * 60);
                  }}
                >
                  Làm lại đề HSK {level}
                </button>
              )}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
