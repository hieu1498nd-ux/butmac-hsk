import { useEffect, useMemo, useState } from 'react';
import { getMockExams, MOCK_EXAMS } from '../data/mocks';
import { getMergedMocks } from '../services/cms';
import type {
  AppTab,
  CurriculumStandard,
  HskLevel,
  SavedMockAttempt,
  SpeechSpeed,
  VoiceGender,
} from '../types';
import { countHanzi } from '../utils/chinese';
import { VolumeIcon } from '../components/Icons';
import { speakZh, stopSpeaking } from '../utils/speech';

interface MockExamViewProps {
  level: HskLevel;
  initialStandard?: CurriculumStandard;
  voiceGender?: VoiceGender;
  speechRate?: SpeechSpeed;
  previousAttempts: SavedMockAttempt[];
  onSaveAttempt: (attempt: SavedMockAttempt) => void;
  onNavigate: (tab: AppTab) => void;
}

const SECTION_LABEL: Record<'listening' | 'reading' | 'writing', string> = {
  listening: '听力 · Nghe',
  reading: '阅读 · Đọc',
  writing: '写作 · Viết',
};

export function MockExamView({
  level,
  initialStandard = 'HSK 3.0',
  voiceGender = 'female',
  speechRate = 1,
  previousAttempts,
  onSaveAttempt,
  onNavigate,
}: MockExamViewProps) {
  const [standard, setStandard] = useState<CurriculumStandard>(initialStandard);
  const [gender, setGender] = useState<VoiceGender>(voiceGender);
  const [rate, setRate] = useState<number>(speechRate);
  const levelExams = useMemo(() => getMergedMocks(level, standard), [level, standard]);
  const [selectedExamId, setSelectedExamId] = useState<string>(levelExams[0]?.id ?? MOCK_EXAMS[0].id);

  useEffect(() => {
    setStandard(initialStandard);
  }, [initialStandard]);

  const exam =
    levelExams.find((m) => m.id === selectedExamId) ?? levelExams[0] ?? MOCK_EXAMS[0];

  const [started, setStarted] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [writingAnswers, setWritingAnswers] = useState<Record<string, string>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState(exam.durationMinutes * 60);
  const [fontScale, setFontScale] = useState<1 | 1.15 | 1.3>(1.15);

  useEffect(() => {
    const first = getMergedMocks(level, standard)[0];
    if (first) setSelectedExamId(first.id);
  }, [level, standard]);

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

  const listeningQs = exam.questions.filter((q) => q.section === 'listening');
  const readingQs = exam.questions.filter((q) => q.section === 'reading');
  const objectiveQuestions = exam.questions.filter((q) => q.section !== 'writing');

  const listeningCorrect = listeningQs.filter((q) => answers[q.id] === q.answerIndex).length;
  const readingCorrect = readingQs.filter((q) => answers[q.id] === q.answerIndex).length;
  const objectiveCorrect = listeningCorrect + readingCorrect;

  const writingQ = exam.questions.find((q) => q.section === 'writing');
  const writingText = writingQ ? writingAnswers[writingQ.id] ?? '' : '';
  const writingChars = countHanzi(writingText);
  const writingMinChars = writingQ?.writingMinChars ?? 20;

  const answeredTotal = exam.questions.filter((q) =>
    q.section === 'writing'
      ? (writingAnswers[q.id] ?? '').trim().length > 0
      : answers[q.id] !== undefined
  ).length;
  const flaggedCount = Object.values(flagged).filter(Boolean).length;
  const completionPct = Math.round((answeredTotal / exam.questions.length) * 100);

  const scorePercent = objectiveQuestions.length
    ? Math.round((objectiveCorrect / objectiveQuestions.length) * 100)
    : 0;
  const listeningPct = listeningQs.length
    ? Math.round((listeningCorrect / listeningQs.length) * 100)
    : 0;
  const readingPct = readingQs.length
    ? Math.round((readingCorrect / readingQs.length) * 100)
    : 0;
  const writingPct = Math.min(100, Math.round((writingChars / writingMinChars) * 100));

  const levelAttempts = previousAttempts.filter((a) => a.level === level);
  const hsk3Count = getMockExams(level, 'HSK 3.0').length;
  const hsk2Count = getMockExams(level, 'HSK 2.0').length;

  const handleSubmit = () => {
    stopSpeaking();
    setSubmitted(true);
    onSaveAttempt({
      id: `mock-${Date.now()}`,
      examId: exam.id,
      standard: exam.standard,
      level: exam.level,
      title: exam.title,
      objectiveCorrect,
      objectiveTotal: objectiveQuestions.length,
      listeningCorrect,
      listeningTotal: listeningQs.length,
      readingCorrect,
      readingTotal: readingQs.length,
      scorePercent,
      writingChars,
      writingMinChars,
      completedAt: new Date().toISOString(),
    });
  };

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="stack-lg">
      <div className="page-head">
        <div>
          <h1>Phòng thi thử trên máy — HSK {level} (HSK 3.0 &amp; HSK 2.0)</h1>
          <p className="page-meta">
            Mỗi trình độ có sẵn {hsk3Count} đề chuẩn HSK 3.0 và {hsk2Count} đề chuẩn HSK 2.0 với bố cục 3 cột thi máy, chấm điểm tự động và phân tích kỹ năng.
          </p>
        </div>
        {started && (
          <div className="row">
            <span className="tag tag-seal">{exam.standard}</span>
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
        <div className="stack-md">
          <section className="band stack-md">
            <div className="row-between">
              <div>
                <h2 style={{ margin: 0, fontSize: '1.1rem' }}>
                  Chọn chuẩn thi &amp; Bộ đề HSK {level}
                </h2>
                <p className="page-meta" style={{ margin: '2px 0 0' }}>
                  Chuyển đổi linh hoạt giữa chuẩn mới HSK 3.0 (《新HSK教程》) và chuẩn HSK 2.0 truyền thống.
                </p>
              </div>
              <div className="row" role="tablist" aria-label="Chọn chuẩn đề thi HSK">
                {(['HSK 3.0', 'HSK 2.0'] as const).map((std) => (
                  <button
                    key={std}
                    type="button"
                    role="tab"
                    aria-selected={standard === std}
                    className={`btn btn-sm ${standard === std ? 'btn-primary' : ''}`}
                    onClick={() => setStandard(std)}
                  >
                    Chuẩn {std} ({getMockExams(level, std).length} đề)
                  </button>
                ))}
              </div>
            </div>

            <div className="split-equal">
              {levelExams.map((item) => {
                const isSelected = item.id === exam.id;
                const lCount = item.questions.filter((q) => q.section === 'listening').length;
                const rCount = item.questions.filter((q) => q.section === 'reading').length;
                const wCount = item.questions.filter((q) => q.section === 'writing').length;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`exam-picker-card ${isSelected ? 'is-selected' : ''}`}
                    aria-pressed={isSelected}
                    onClick={() => setSelectedExamId(item.id)}
                  >
                    <div className="row-between">
                      <span className={`tag ${item.standard === 'HSK 3.0' ? 'tag-seal' : 'tag-slate'}`}>
                        {item.standard} · Đề số {item.examNumber}
                      </span>
                      <span className="page-meta" style={{ margin: 0 }}>
                        {item.durationMinutes} phút
                      </span>
                    </div>
                    <strong style={{ fontSize: '1rem', textAlign: 'left' }}>{item.title}</strong>
                    {item.description && (
                      <span className="page-meta" style={{ margin: 0, textAlign: 'left' }}>
                        {item.description}
                      </span>
                    )}
                    <span className="page-meta" style={{ margin: 0, textAlign: 'left' }}>
                      Nghe {lCount} câu · Đọc {rCount} câu · Viết {wCount} bài
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="band stack-md">
            <div className="row-between">
              <h2 style={{ margin: 0, fontSize: '1.15rem' }}>{exam.title}</h2>
              <span className="tag tag-jade">{exam.standard}</span>
            </div>
            <dl className="spec-grid">
              <div>
                <dt>Cấu trúc đề đang chọn</dt>
                <dd>
                  Nghe {listeningQs.length} câu · Đọc {readingQs.length} câu · Viết 1 bài
                </dd>
              </div>
              <div>
                <dt>Thời gian làm bài</dt>
                <dd>{exam.durationMinutes} phút</dd>
              </div>
              <div>
                <dt>Lịch sử cấp HSK {level}</dt>
                <dd>
                  {levelAttempts.length > 0
                    ? `${levelAttempts.length} lượt (mới nhất ${levelAttempts[0].scorePercent}%)`
                    : 'Chưa có lượt thi nào'}
                </dd>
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
                Bắt đầu làm đề ({exam.standard} · Đề {exam.examNumber})
              </button>
              {previousAttempts.length > 0 && (
                <button type="button" className="btn" onClick={() => onNavigate('ranking')}>
                  Xem biểu đồ quá trình thi thử
                </button>
              )}
            </div>
          </section>
        </div>
      ) : (
        <div className="stack-md">
          <section className="band stack-sm" aria-label="Tiến trình làm bài thi thử">
            <div className="row-between">
              <strong>
                {exam.title} — Tiến trình: {answeredTotal}/{exam.questions.length} câu ({completionPct}%)
              </strong>
              <div className="row">
                <span className="page-meta" style={{ margin: 0 }}>
                  Đánh dấu xem lại: {flaggedCount} câu · Phần {SECTION_LABEL[currentQ.section]}
                </span>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => {
                    stopSpeaking();
                    setStarted(false);
                  }}
                >
                  Đổi đề khác
                </button>
              </div>
            </div>
            <div className="meter-track">
              <div className="meter-fill" style={{ width: `${completionPct}%` }} />
            </div>
          </section>

          {submitted && (
            <section className="band stack-md" aria-label="Phân tích trực quan kết quả thi">
              <div className="row-between">
                <h2 style={{ margin: 0, fontSize: '1.08rem' }}>
                  Phân tích kết quả theo kỹ năng — Trắc nghiệm {scorePercent}% ({objectiveCorrect}/{objectiveQuestions.length})
                </h2>
                <button type="button" className="btn btn-sm" onClick={() => onNavigate('ranking')}>
                  Xem biểu đồ tiến bộ toàn bộ lượt thi
                </button>
              </div>
              <div className="exam-progress-grid">
                <div className="stack-sm">
                  <div className="row-between">
                    <span>听力 · Nghe</span>
                    <strong>
                      {listeningCorrect}/{listeningQs.length} ({listeningPct}%)
                    </strong>
                  </div>
                  <div className="meter-track">
                    <div className="meter-fill" style={{ width: `${listeningPct}%` }} />
                  </div>
                </div>
                <div className="stack-sm">
                  <div className="row-between">
                    <span>阅读 · Đọc</span>
                    <strong>
                      {readingCorrect}/{readingQs.length} ({readingPct}%)
                    </strong>
                  </div>
                  <div className="meter-track">
                    <div className="meter-fill" style={{ width: `${readingPct}%` }} />
                  </div>
                </div>
                <div className="stack-sm">
                  <div className="row-between">
                    <span>写作 · Viết (mục tiêu {writingMinChars} chữ)</span>
                    <strong>
                      {writingChars} chữ ({writingPct}%)
                    </strong>
                  </div>
                  <div className="meter-track">
                    <div className="meter-fill" style={{ width: `${writingPct}%` }} />
                  </div>
                </div>
              </div>
            </section>
          )}

          <div className="mock-room">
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

            <section className="band stack-md" style={{ fontSize: `${fontScale}rem` }}>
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
                <div className="stack-sm">
                  <div className="row">
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => speakZh(currentQ.audioZh ?? '', { rate, gender })}
                    >
                      <VolumeIcon size={16} /> Nghe đoạn băng câu {currentIdx + 1}
                    </button>
                    <select
                      aria-label="Tốc độ nghe"
                      className="select"
                      value={rate}
                      onChange={(e) => setRate(Number(e.target.value))}
                    >
                      <option value={0.75}>0.75x chậm</option>
                      <option value={1}>1.0x chuẩn</option>
                      <option value={1.25}>1.25x nhanh</option>
                    </select>
                    <select
                      aria-label="Giọng đọc"
                      className="select"
                      value={gender}
                      onChange={(e) => setGender(e.target.value as VoiceGender)}
                    >
                      <option value="female">Giọng Nữ</option>
                      <option value="male">Giọng Nam</option>
                    </select>
                  </div>
                  {submitted && (
                    <div className="speaking-ref-box">
                      <div className="page-meta" style={{ margin: '0 0 4px' }}>
                        Nội dung băng nghe:
                      </div>
                      <div className="zh" style={{ fontSize: '1.35rem', fontWeight: 600 }}>
                        {currentQ.audioZh}
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div
                className="zh"
                style={{ fontSize: `${1.28 * fontScale}rem`, fontWeight: 600, whiteSpace: 'pre-line' }}
              >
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
                    Bài viết (tối thiểu {writingMinChars} chữ Hán · Hiện có {writingChars} chữ)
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

            <aside className="band stack-md" aria-label="Phiếu trả lời">
              <div>
                <strong style={{ fontSize: '0.95rem' }}>Phiếu trả lời (答题卡)</strong>
                <p className="page-meta" style={{ margin: '2px 0 0' }}>
                  {exam.standard} · HSK {level} · Đề {exam.examNumber}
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
                    Làm lại đề này
                  </button>
                )}
              </div>
            </aside>
          </div>
        </div>
      )}
    </div>
  );
}
