import { useEffect, useMemo, useRef, useState } from 'react';
import { getMockExams, MOCK_EXAMS } from '../data/mocks';
import { buildFullOfficialExam, OFFICIAL_EXAM_BLUEPRINTS } from '../data/mockExamAssembler';
import { useLevelVocab } from '../data/vocabLoader';
import {
  getSavedGeminiKey,
  gradeWritingHanbanLocal,
  gradeWritingWithAI,
  saveSessionGeminiKey,
  type HanbanWritingGrade,
} from '../services/aiGrader';
import type {
  AppTab,
  CurriculumStandard,
  HskLevel,
  SavedMockAttempt,
  UserAccount,
} from '../types';
import { countHanzi } from '../utils/chinese';
import { VolumeIcon } from '../components/Icons';
import { ModalDialog } from '../components/ConfirmDialog';
import { canSpeakZh, speakZh, stopSpeaking } from '../utils/speech';

interface MockExamViewProps {
  level: HskLevel;
  activeAccount: UserAccount | null;
  previousAttempts: SavedMockAttempt[];
  onSaveAttempt: (attempt: SavedMockAttempt) => void;
  onExamRunningChange: (running: boolean) => void;
  onNavigate: (tab: AppTab) => void;
}

const SECTION_LABEL: Record<'listening' | 'reading' | 'writing', string> = {
  listening: '听力 · Nghe',
  reading: '阅读 · Đọc',
  writing: '写作 · Viết',
};

export function MockExamView({
  level,
  activeAccount,
  previousAttempts,
  onSaveAttempt,
  onExamRunningChange,
  onNavigate,
}: MockExamViewProps) {
  const { items: levelVocab, loading: vocabLoading } = useLevelVocab(level);
  const [standard, setStandard] = useState<CurriculumStandard>('HSK 3.0');
  const levelExams = useMemo(() => getMockExams(level, standard), [level, standard]);
  const [selectedExamId, setSelectedExamId] = useState<string>(levelExams[0]?.id ?? MOCK_EXAMS[0].id);

  const baseExam =
    levelExams.find((m) => m.id === selectedExamId) ?? levelExams[0] ?? MOCK_EXAMS[0];
  const exam = useMemo(
    () => buildFullOfficialExam(baseExam, levelVocab),
    [baseExam, levelVocab]
  );
  const blueprint = OFFICIAL_EXAM_BLUEPRINTS[level];

  const [started, setStarted] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [showStartConfirm, setShowStartConfirm] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [showSheetModal, setShowSheetModal] = useState(false);
  const [sheetFilter, setSheetFilter] = useState<'all' | 'unanswered' | 'answered' | 'flagged'>('all');
  const submittedRef = useRef(false);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [writingAnswers, setWritingAnswers] = useState<Record<string, string>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [playedAudioIds, setPlayedAudioIds] = useState<Record<string, boolean>>({});
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(blueprint.durationMinutes * 60);
  const [fontScale, setFontScale] = useState<1 | 1.15 | 1.3>(1.15);

  const [writingGrade, setWritingGrade] = useState<HanbanWritingGrade | null>(null);
  const [gradingAi, setGradingAi] = useState(false);
  const [geminiKeyInput, setGeminiKeyInput] = useState(() => getSavedGeminiKey());

  // Sync active running state with parent navigation guard
  useEffect(() => {
    onExamRunningChange(started && !submitted);
  }, [started, submitted, onExamRunningChange]);

  // Always stop audio on unmount
  useEffect(() => {
    return () => {
      stopSpeaking();
      onExamRunningChange(false);
    };
  }, [onExamRunningChange]);

  useEffect(() => {
    const first = getMockExams(level, standard)[0];
    if (first) setSelectedExamId(first.id);
  }, [level, standard]);

  useEffect(() => {
    stopSpeaking();
    setPlayingAudioId(null);
    submittedRef.current = false;
    setStarted(false);
    setSubmitted(false);
    setShowSubmitConfirm(false);
    setCurrentIdx(0);
    setAnswers({});
    setWritingAnswers({});
    setFlagged({});
    setPlayedAudioIds({});
    setWritingGrade(null);
    setSecondsLeft(blueprint.durationMinutes * 60);
  }, [baseExam.id, blueprint.durationMinutes]);

  // Countdown tick only — side effects run in a dedicated effect below so latest answers are graded
  useEffect(() => {
    if (!started || submitted) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [started, submitted]);

  // Auto-submit once with fresh answers when the exam timer reaches 00:00
  useEffect(() => {
    if (!started || submitted || secondsLeft > 0 || submittedRef.current) return;
    handleSubmitExam();
  }, [started, submitted, secondsLeft]);

  // Keyboard navigation between questions (ArrowLeft / ArrowRight) outside text fields
  useEffect(() => {
    if (!started || showStartConfirm || showExitConfirm || showSubmitConfirm || showSheetModal) {
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stopSpeaking();
        setPlayingAudioId(null);
        setCurrentIdx((i) => Math.max(0, i - 1));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stopSpeaking();
        setPlayingAudioId(null);
        setCurrentIdx((i) => Math.min(exam.questions.length - 1, i + 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [
    started,
    showStartConfirm,
    showExitConfirm,
    showSubmitConfirm,
    showSheetModal,
    exam.questions.length,
  ]);

  // Point 5: Guest accounts cannot take mock exams
  if (!activeAccount) {
    return (
      <div className="stack-lg">
        <div className="page-head">
          <div>
            <h1>Phòng thi thử chuẩn Hanban — HSK {level}</h1>
            <p className="page-meta">
              Kho đề mô phỏng đủ số lượng câu chuẩn thi thật ({blueprint.total} câu · {blueprint.durationMinutes} phút), chấm viết theo tiêu chuẩn Hanban.
            </p>
          </div>
        </div>
        <section className="band stack-md">
          <h2 style={{ margin: 0, fontSize: '1.12rem' }}>
            Thi thử chỉ dành cho tài khoản học viên
          </h2>
          <div className="notice notice-warn">
            Tài khoản khách chỉ có quyền luyện tập từ vựng và các kỹ năng cơ bản. Để vào phòng thi thử bấm giờ, lưu điểm, xem phân tích AI Hanban và xếp hạng, vui lòng đăng nhập hoặc đăng ký tài khoản học viên.
          </div>
          <div className="row">
            <button type="button" className="btn btn-primary" onClick={() => onNavigate('auth')}>
              Đăng nhập / Đăng ký tài khoản học viên
            </button>
            <button type="button" className="btn" onClick={() => onNavigate('vocab')}>
              Quay lại luyện tập từ vựng
            </button>
          </div>
        </section>
      </div>
    );
  }

  const currentQ = exam.questions[currentIdx] ?? exam.questions[0];

  const listeningQs = exam.questions.filter((q) => q.section === 'listening');
  const readingQs = exam.questions.filter((q) => q.section === 'reading');
  const writingQs = exam.questions.filter((q) => q.section === 'writing');
  const objectiveQuestions = exam.questions.filter((q) => q.section !== 'writing');

  const listeningCorrect = listeningQs.filter((q) => answers[q.id] === q.answerIndex).length;
  const readingCorrect = readingQs.filter((q) => answers[q.id] === q.answerIndex).length;
  const objectiveCorrect = listeningCorrect + readingCorrect;

  const totalWritingChars = writingQs.reduce(
    (sum, q) => sum + countHanzi(writingAnswers[q.id] ?? ''),
    0
  );
  const totalWritingMinChars = writingQs.reduce(
    (sum, q) => sum + (q.writingMinChars ?? 10),
    0
  );

  const isQuestionAnswered = (qId: string, section: 'listening' | 'reading' | 'writing') =>
    section === 'writing'
      ? (writingAnswers[qId] ?? '').trim().length > 0
      : answers[qId] !== undefined;

  const answeredTotal = exam.questions.filter((q) => isQuestionAnswered(q.id, q.section)).length;
  const unansweredTotal = exam.questions.length - answeredTotal;
  const flaggedCount = Object.values(flagged).filter(Boolean).length;
  const completionPct = Math.round((answeredTotal / Math.max(1, exam.questions.length)) * 100);

  const scorePercent = objectiveQuestions.length
    ? Math.round((objectiveCorrect / objectiveQuestions.length) * 100)
    : 0;
  const listeningPct = listeningQs.length
    ? Math.round((listeningCorrect / listeningQs.length) * 100)
    : 0;
  const readingPct = readingQs.length
    ? Math.round((readingCorrect / readingQs.length) * 100)
    : 0;
  const writingPct =
    totalWritingMinChars > 0
      ? Math.min(100, Math.round((totalWritingChars / totalWritingMinChars) * 100))
      : 0;

  const levelAttempts = previousAttempts.filter((a) => a.level === level);
  const hsk3Count = getMockExams(level, 'HSK 3.0').length;
  const hsk2Count = getMockExams(level, 'HSK 2.0').length;

  const handlePlayListeningOnce = (qId: string, audioText: string) => {
    if (!canSpeakZh()) return;
    // During active exam, strictly allow ONLY 1 playback per audio item
    if (!submitted && playedAudioIds[qId]) return;

    if (!submitted) {
      setPlayedAudioIds((prev) => ({ ...prev, [qId]: true }));
    }
    setPlayingAudioId(qId);
    speakZh(audioText, {
      rate: 0.92,
      onEnd: () => setPlayingAudioId(null),
      onError: () => setPlayingAudioId(null),
    });
  };

  function handleSubmitExam() {
    if (submittedRef.current) return;
    submittedRef.current = true;
    stopSpeaking();
    setPlayingAudioId(null);
    setSubmitted(true);
    setShowSubmitConfirm(false);
    setShowSheetModal(false);

    const localGrade =
      writingQs.length > 0 ? gradeWritingHanbanLocal(level, writingQs, writingAnswers) : null;
    setWritingGrade(localGrade);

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
      writingScore: localGrade?.totalScore,
      writingChars: totalWritingChars,
      writingMinChars: totalWritingMinChars || undefined,
      completedAt: new Date().toISOString(),
    });

    // If a Gemini API key is configured, automatically upgrade writing critique via live AI
    if (writingQs.length > 0 && getSavedGeminiKey()) {
      setGradingAi(true);
      void gradeWritingWithAI(level, writingQs, writingAnswers).then((aiRes) => {
        setWritingGrade(aiRes);
        setGradingAi(false);
      });
    }
  }

  const handleRunLiveAiGrade = async () => {
    if (writingQs.length === 0) return;
    saveSessionGeminiKey(geminiKeyInput);
    setGradingAi(true);
    const res = await gradeWritingWithAI(level, writingQs, writingAnswers, geminiKeyInput);
    setWritingGrade(res);
    setGradingAi(false);
  };

  const confirmStartExam = () => {
    stopSpeaking();
    submittedRef.current = false;
    setShowStartConfirm(false);
    setShowSubmitConfirm(false);
    setStarted(true);
    setSubmitted(false);
    setCurrentIdx(0);
    setAnswers({});
    setWritingAnswers({});
    setFlagged({});
    setPlayedAudioIds({});
    setWritingGrade(null);
    setSecondsLeft(blueprint.durationMinutes * 60);
  };

  const confirmExitExam = () => {
    stopSpeaking();
    submittedRef.current = false;
    setPlayingAudioId(null);
    setShowExitConfirm(false);
    setShowSubmitConfirm(false);
    setStarted(false);
    setSubmitted(false);
    setAnswers({});
    setWritingAnswers({});
    setFlagged({});
    setPlayedAudioIds({});
  };

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const sheetFilteredIndices = exam.questions
    .map((q, idx) => ({ q, idx, done: isQuestionAnswered(q.id, q.section), flag: !!flagged[q.id] }))
    .filter((row) => {
      if (sheetFilter === 'unanswered') return !row.done;
      if (sheetFilter === 'answered') return row.done;
      if (sheetFilter === 'flagged') return row.flag;
      return true;
    });

  return (
    <div className="stack-lg">
      <div className="page-head">
        <div>
          <h1>Phòng thi thử chuẩn Hanban — HSK {level}</h1>
          <p className="page-meta">
            Tham khảo cấu trúc đề Hanban, bộ đề mô phỏng Xanh lá và Study4 ({hsk3Count} đề HSK 3.0 · {hsk2Count} đề HSK 2.0 · đủ {blueprint.total} câu · {blueprint.durationMinutes} phút).
          </p>
        </div>
        {started && (
          <div className="row">
            <span className="tag tag-seal">{exam.standard}</span>
            <span className={`tag ${secondsLeft <= 300 && !submitted ? 'tag-seal' : ''}`} aria-live="polite">
              Còn lại: {mins}:{secs}
            </span>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setShowSheetModal(true)}
            >
              Danh sách {exam.questions.length} câu ({answeredTotal} đã làm)
            </button>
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
                  Chọn bộ đề mô phỏng HSK {level} (Hanban · Bộ đề Xanh lá · Study4)
                </h2>
                <p className="page-meta" style={{ margin: '2px 0 0' }}>
                  Mỗi đề thi thử đủ đúng số lượng câu và thời gian như phòng thi thật; không cần chọn mục tiêu trước khi thi.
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
                const isSelected = item.id === baseExam.id;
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
                        {blueprint.total} câu · {blueprint.durationMinutes} phút
                      </span>
                    </div>
                    <strong style={{ fontSize: '1rem', textAlign: 'left' }}>{item.title}</strong>
                    <span className="page-meta" style={{ margin: 0, textAlign: 'left' }}>
                      {blueprint.sourceLabel}
                    </span>
                    <span className="page-meta" style={{ margin: 0, textAlign: 'left' }}>
                      Nghe {blueprint.listening} câu · Đọc {blueprint.reading} câu
                      {blueprint.writing > 0 ? ` · Viết ${blueprint.writing} câu` : ' · Không thi viết'}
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
                <dt>Tổng số câu chuẩn thi thật</dt>
                <dd>{blueprint.total} câu</dd>
              </div>
              <div>
                <dt>Phân bổ kỹ năng</dt>
                <dd>
                  Nghe {blueprint.listening} · Đọc {blueprint.reading}
                  {blueprint.writing > 0 ? ` · Viết ${blueprint.writing}` : ''}
                </dd>
              </div>
              <div>
                <dt>Thời gian làm bài</dt>
                <dd>{blueprint.durationMinutes} phút (đếm ngược)</dd>
              </div>
              <div>
                <dt>Quy chế nghe &amp; chấm viết</dt>
                <dd>Nghe 1 lần duy nhất · AI chấm viết chuẩn Hanban</dd>
              </div>
            </dl>

            <div className="row">
              <button
                type="button"
                className="btn btn-primary"
                disabled={vocabLoading}
                onClick={() => setShowStartConfirm(true)}
              >
                {vocabLoading
                  ? 'Đang nạp ngân hàng câu hỏi...'
                  : `Vào thi thử (${blueprint.total} câu · ${blueprint.durationMinutes} phút)`}
              </button>
              {levelAttempts.length > 0 && (
                <button type="button" className="btn" onClick={() => onNavigate('ranking')}>
                  Xem lịch sử &amp; biểu đồ thi thử ({levelAttempts.length} lượt)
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
                {exam.title} — Đã làm {answeredTotal}/{exam.questions.length} câu ({completionPct}%) · Chưa làm {unansweredTotal} câu
              </strong>
              <div className="row">
                <span className="page-meta" style={{ margin: 0 }}>
                  Đánh dấu ★: {flaggedCount}
                </span>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => setShowSheetModal(true)}
                >
                  Bảng toàn bộ câu hỏi
                </button>
                {!submitted && (
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => setShowExitConfirm(true)}
                  >
                    Thoát bài thi
                  </button>
                )}
              </div>
            </div>
            <div className="meter-track">
              <div className="meter-fill" style={{ width: `${completionPct}%` }} />
            </div>
          </section>

          {submitted && (
            <section className="band stack-md" aria-label="Kết quả và AI chấm bài chuẩn Hanban">
              <div className="row-between">
                <h2 style={{ margin: 0, fontSize: '1.1rem' }}>
                  Kết quả thi thử — Trắc nghiệm {scorePercent}% ({objectiveCorrect}/{objectiveQuestions.length})
                  {writingGrade ? ` · Viết Hanban ${writingGrade.totalScore}/100` : ''}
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
                {writingQs.length > 0 && (
                  <div className="stack-sm">
                    <div className="row-between">
                      <span>写作 · Viết (chuẩn Hanban)</span>
                      <strong>
                        {writingGrade ? `${writingGrade.totalScore}/100 điểm` : `${writingPct}% chữ`}
                      </strong>
                    </div>
                    <div className="meter-track">
                      <div
                        className="meter-fill"
                        style={{ width: `${writingGrade ? writingGrade.totalScore : writingPct}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>

              {writingQs.length > 0 && writingGrade && (
                <div className="stack-md" style={{ paddingTop: 12, borderTop: '1px solid var(--rule)' }}>
                  <div className="row-between">
                    <div>
                      <strong>
                        Chấm phần Viết theo tiêu chuẩn Hanban — {writingGrade.band}
                      </strong>
                      <p className="page-meta" style={{ margin: '2px 0 0' }}>
                        Nguồn chấm:{' '}
                        {writingGrade.engine === 'gemini-ai'
                          ? 'AI Gemini (theo thang điểm Hanban)'
                          : 'Bộ chấm tiêu chuẩn Hanban tự động (có thể nối khóa Gemini AI để nhận xét chuyên sâu từng câu)'}
                      </p>
                    </div>
                    <span className="tag tag-jade">{writingGrade.totalScore}/100 điểm</span>
                  </div>

                  <p style={{ margin: 0 }}>{writingGrade.summary}</p>

                  <div className="split-equal">
                    {writingGrade.criteria.map((c) => (
                      <div key={c.name} className="stack-sm" style={{ padding: '8px 0', borderBottom: '1px dashed var(--rule)' }}>
                        <div className="row-between">
                          <strong>{c.name}</strong>
                          <span>
                            {c.score}/{c.maxScore}
                          </span>
                        </div>
                        <div className="meter-track">
                          <div
                            className="meter-fill"
                            style={{ width: `${Math.round((c.score / Math.max(1, c.maxScore)) * 100)}%` }}
                          />
                        </div>
                        <span className="page-meta" style={{ margin: 0 }}>
                          {c.comment}
                        </span>
                      </div>
                    ))}
                  </div>

                  {writingGrade.strengths.length > 0 && (
                    <div className="notice notice-ok">
                      <strong>Điểm đạt yêu cầu:</strong> {writingGrade.strengths.join(' ')}
                    </div>
                  )}
                  {writingGrade.improvements.length > 0 && (
                    <div className="notice notice-warn">
                      <strong>Cần cải thiện theo chuẩn Hanban:</strong>{' '}
                      {writingGrade.improvements.join(' ')}
                    </div>
                  )}

                  <div className="row" style={{ alignItems: 'flex-end' }}>
                    <div className="field" style={{ flex: '1 1 260px' }}>
                      <label htmlFor="gemini-key-input">
                        Khóa Gemini API tùy chọn (lưu tạm theo phiên để AI chấm sâu từng lỗi 语病/chữ Hán)
                      </label>
                      <input
                        id="gemini-key-input"
                        type="password"
                        className="input"
                        value={geminiKeyInput}
                        onChange={(e) => setGeminiKeyInput(e.target.value)}
                        placeholder="AIza... (không bắt buộc)"
                      />
                    </div>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      disabled={gradingAi || !geminiKeyInput.trim()}
                      onClick={handleRunLiveAiGrade}
                    >
                      {gradingAi ? 'AI đang chấm theo chuẩn Hanban...' : 'Chấm sâu lại bằng AI Gemini'}
                    </button>
                  </div>
                </div>
              )}
            </section>
          )}

          <div className="mock-room">
            <aside className="band stack-sm mock-nav-scroll" aria-label="Mục lục câu hỏi nhanh">
              <div className="row-between">
                <strong style={{ fontSize: '0.92rem' }}>Câu hỏi ({exam.questions.length})</strong>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => setShowSheetModal(true)}
                >
                  Mở rộng
                </button>
              </div>
              {exam.questions.map((q, idx) => {
                const isDone = isQuestionAnswered(q.id, q.section);
                return (
                  <button
                    key={q.id}
                    type="button"
                    className="mock-nav-item"
                    aria-current={idx === currentIdx ? 'step' : undefined}
                    onClick={() => {
                      stopSpeaking();
                      setPlayingAudioId(null);
                      setCurrentIdx(idx);
                    }}
                  >
                    <span>
                      Câu {idx + 1} · {SECTION_LABEL[q.section].split(' · ')[0]}
                    </span>
                    <span>
                      {flagged[q.id] ? '★ ' : ''}
                      {isDone ? 'Đã làm' : 'Chưa làm'}
                    </span>
                  </button>
                );
              })}
            </aside>

            <section className="band stack-md mock-question-panel" style={{ fontSize: `${fontScale}rem` }}>
              <div className="row-between">
                <div className="row">
                  <span className="tag tag-slate">
                    Câu {currentIdx + 1}/{exam.questions.length} — {SECTION_LABEL[currentQ.section]}
                  </span>
                  {currentQ.partTitle && (
                    <span className="page-meta" style={{ margin: 0 }}>
                      {currentQ.partTitle}
                    </span>
                  )}
                </div>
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
                    {(() => {
                      const alreadyPlayed = !submitted && !!playedAudioIds[currentQ.id];
                      const isNowPlaying = playingAudioId === currentQ.id;
                      return (
                        <button
                          type="button"
                          className={`btn ${alreadyPlayed ? 'btn-audio-locked' : 'btn-primary'}`}
                          disabled={alreadyPlayed || !canSpeakZh()}
                          onClick={() => handlePlayListeningOnce(currentQ.id, currentQ.audioZh ?? '')}
                        >
                          <VolumeIcon size={16} />{' '}
                          {isNowPlaying
                            ? `Đang phát băng câu ${currentIdx + 1}…`
                            : alreadyPlayed
                              ? 'Đã phát 1 lần (Đã khóa theo quy chế thi thật)'
                              : submitted
                                ? `Nghe lại băng câu ${currentIdx + 1}`
                                : `Phát băng câu ${currentIdx + 1} (Chỉ nghe 1 lần)`}
                        </button>
                      );
                    })()}
                  </div>
                  {!submitted && (
                    <p className="page-meta" style={{ margin: 0 }}>
                      Quy chế thi thật: mỗi đoạn băng chỉ phát 1 lần duy nhất; sau khi phát nút nghe sẽ tự khóa xám.
                    </p>
                  )}
                  {submitted && (
                    <div className="speaking-ref-box">
                      <div className="page-meta" style={{ margin: '0 0 4px' }}>
                        Nội dung băng nghe:
                      </div>
                      <div className="zh" style={{ fontSize: '1.28rem', fontWeight: 600 }}>
                        {currentQ.audioZh}
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div
                className="zh"
                style={{ fontSize: `${1.22 * fontScale}rem`, fontWeight: 600, whiteSpace: 'pre-line' }}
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
                    Bài viết (tối thiểu {currentQ.writingMinChars ?? 10} chữ Hán · Hiện có{' '}
                    {countHanzi(writingAnswers[currentQ.id] ?? '')} chữ)
                  </label>
                  <textarea
                    id={`mock-writing-${currentQ.id}`}
                    className="writing-textarea"
                    disabled={submitted}
                    value={writingAnswers[currentQ.id] ?? ''}
                    onChange={(e) =>
                      setWritingAnswers((prev) => ({ ...prev, [currentQ.id]: e.target.value }))
                    }
                    placeholder="Nhập câu trả lời bằng chữ Hán (dùng dấu câu toàn góc tiếng Trung)..."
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
                  onClick={() => {
                    stopSpeaking();
                    setPlayingAudioId(null);
                    setCurrentIdx((i) => Math.max(0, i - 1));
                  }}
                >
                  Câu trước
                </button>
                <button
                  type="button"
                  className="btn btn-sm"
                  disabled={currentIdx === exam.questions.length - 1}
                  onClick={() => {
                    stopSpeaking();
                    setPlayingAudioId(null);
                    setCurrentIdx((i) => Math.min(exam.questions.length - 1, i + 1));
                  }}
                >
                  Câu tiếp theo
                </button>
              </div>
            </section>

            <aside className="band stack-md" aria-label="Phiếu trả lời nhanh">
              <div>
                <strong style={{ fontSize: '0.95rem' }}>Phiếu trả lời (答题卡)</strong>
                <p className="page-meta" style={{ margin: '2px 0 0' }}>
                  {answeredTotal}/{exam.questions.length} câu đã làm · {unansweredTotal} chưa làm
                </p>
              </div>

              <button
                type="button"
                className="btn btn-sm"
                onClick={() => setShowSheetModal(true)}
              >
                Mở cửa sổ toàn bộ {exam.questions.length} câu
              </button>

              <div className="answer-sheet-grid answer-sheet-scroll">
                {exam.questions.map((q, idx) => {
                  const answered = isQuestionAnswered(q.id, q.section);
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
                      onClick={() => {
                        stopSpeaking();
                        setPlayingAudioId(null);
                        setCurrentIdx(idx);
                      }}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              <div className="stack-sm">
                {!submitted ? (
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => setShowSubmitConfirm(true)}
                  >
                    Nộp bài &amp; AI chấm điểm
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn"
                    onClick={() => setShowStartConfirm(true)}
                  >
                    Thi lại đề này
                  </button>
                )}
              </div>
            </aside>
          </div>
        </div>
      )}

      {/* Pre-exam time & rules confirmation dialog (Point 3) */}
      <ModalDialog
        open={showStartConfirm}
        title={`Xác nhận vào phòng thi thử — HSK ${level} (${exam.standard})`}
        onClose={() => setShowStartConfirm(false)}
      >
        <p style={{ margin: 0 }}>
          Bạn sắp bước vào đề <strong>{exam.title}</strong> theo đúng quy chuẩn thi thật:
        </p>
        <ul style={{ margin: 0, paddingLeft: 20 }}>
          <li>
            <strong>Thời lượng đếm ngược:</strong> {blueprint.durationMinutes} phút (tự động nộp bài khi hết giờ).
          </li>
          <li>
            <strong>Đủ số lượng câu như thi thật:</strong> {blueprint.total} câu (Nghe {blueprint.listening} · Đọc {blueprint.reading}
            {blueprint.writing > 0 ? ` · Viết ${blueprint.writing}` : ''}).
          </li>
          <li>
            <strong>Quy chế phần Nghe:</strong> Mỗi file nghe chỉ được bấm phát <strong>1 lần duy nhất</strong>, sau đó nút nghe sẽ làm xám và khóa lại.
          </li>
          <li>
            <strong>Cảnh báo rời trang:</strong> Nếu thoát khỏi phòng thi trước khi nộp bài, toàn bộ bài làm chưa nộp sẽ bị hủy.
          </li>
        </ul>
        <div className="row" style={{ justifyContent: 'flex-end' }}>
          <button type="button" className="btn" onClick={() => setShowStartConfirm(false)}>
            Hủy, quay lại chọn đề
          </button>
          <button type="button" className="btn btn-primary" onClick={confirmStartExam}>
            Xác nhận — Bắt đầu đếm ngược {blueprint.durationMinutes} phút
          </button>
        </div>
      </ModalDialog>

      {/* Exit active exam warning dialog (Point 1) */}
      <ModalDialog
        open={showExitConfirm}
        title="Cảnh báo thoát khỏi bài thi thử"
        onClose={() => setShowExitConfirm(false)}
      >
        <div className="notice notice-err">
          Bạn đang làm dở bài thi ({answeredTotal}/{exam.questions.length} câu đã trả lời). Nếu thoát ngay lúc này, <strong>toàn bộ quy trình thi thử sẽ bị mất</strong> và file nghe sẽ dừng phát.
        </div>
        <div className="row" style={{ justifyContent: 'flex-end' }}>
          <button type="button" className="btn btn-primary" onClick={() => setShowExitConfirm(false)}>
            Hủy — Ở lại tiếp tục thi
          </button>
          <button type="button" className="btn" onClick={confirmExitExam}>
            Xác nhận thoát &amp; hủy bài thi
          </button>
        </div>
      </ModalDialog>

      {/* Submit confirmation dialog — prevents accidental early submit */}
      <ModalDialog
        open={showSubmitConfirm}
        title="Xác nhận nộp bài thi thử"
        onClose={() => setShowSubmitConfirm(false)}
      >
        {unansweredTotal > 0 ? (
          <div className="notice notice-warn">
            Bạn còn <strong>{unansweredTotal}/{exam.questions.length} câu chưa trả lời</strong>
            {flaggedCount > 0 ? ` và ${flaggedCount} câu đang đánh dấu ★` : ''}. Thời gian còn lại:{' '}
            <strong>
              {mins}:{secs}
            </strong>
            .
          </div>
        ) : (
          <div className="notice notice-ok">
            Bạn đã trả lời đủ {answeredTotal}/{exam.questions.length} câu hỏi
            {flaggedCount > 0 ? ` (còn ${flaggedCount} câu đánh dấu ★ xem lại)` : ''}. Sẵn sàng nộp bài để chấm điểm ngay?
          </div>
        )}
        <div className="row" style={{ justifyContent: 'flex-end' }}>
          {unansweredTotal > 0 && (
            <button
              type="button"
              className="btn"
              onClick={() => {
                setShowSubmitConfirm(false);
                setSheetFilter('unanswered');
                setShowSheetModal(true);
              }}
            >
              Xem {unansweredTotal} câu chưa làm
            </button>
          )}
          <button type="button" className="btn" onClick={() => setShowSubmitConfirm(false)}>
            Quay lại làm tiếp
          </button>
          <button type="button" className="btn btn-primary" onClick={handleSubmitExam}>
            Xác nhận nộp bài ngay
          </button>
        </div>
      </ModalDialog>

      {/* Full Question Overview secondary popup (Point 3) */}
      <ModalDialog
        open={showSheetModal}
        title={`Bảng tổng hợp toàn bộ ${exam.questions.length} câu hỏi (答题卡)`}
        onClose={() => setShowSheetModal(false)}
        wide
      >
        <div className="row-between">
          <div className="row" role="group" aria-label="Lọc trạng thái câu hỏi">
            {(
              [
                { id: 'all', label: `Tất cả (${exam.questions.length})` },
                { id: 'unanswered', label: `Chưa làm (${unansweredTotal})` },
                { id: 'answered', label: `Đã làm (${answeredTotal})` },
                { id: 'flagged', label: `Đánh dấu ★ (${flaggedCount})` },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                className={`btn btn-sm ${sheetFilter === f.id ? 'btn-primary' : ''}`}
                aria-pressed={sheetFilter === f.id}
                onClick={() => setSheetFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>
          <span className="page-meta" style={{ margin: 0 }}>
            Bấm số câu để nhảy tới kiểm tra ngay
          </span>
        </div>

        <div className="sheet-modal-grid">
          {sheetFilteredIndices.map(({ q, idx, done, flag }) => (
            <button
              key={q.id}
              type="button"
              className={`sheet-cell ${done ? 'answered' : ''} ${flag ? 'flagged' : ''} ${
                idx === currentIdx ? 'current' : ''
              }`}
              onClick={() => {
                stopSpeaking();
                setPlayingAudioId(null);
                setCurrentIdx(idx);
                setShowSheetModal(false);
              }}
            >
              <div>{idx + 1}</div>
              <div style={{ fontSize: '0.68rem', fontWeight: 500 }}>
                {q.section === 'listening' ? 'Nghe' : q.section === 'reading' ? 'Đọc' : 'Viết'}
                {flag ? ' ★' : ''}
              </div>
            </button>
          ))}
        </div>
      </ModalDialog>
    </div>
  );
}
