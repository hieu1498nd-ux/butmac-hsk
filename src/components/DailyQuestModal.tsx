import { useMemo, useState } from 'react';
import { todayIso } from '../utils/chinese';
import {
  buildMicroTestForTask,
  gradeQuestSubmission,
  QUEST_PASS_THRESHOLD,
} from '../utils/quests';
import type { CurriculumStandard, HskLevel, QuestAttempt, StudyModuleId } from '../types';

interface DailyQuestModalProps {
  taskId: string;
  taskLabel: string;
  taskTab: StudyModuleId | 'overview';
  level: HskLevel;
  standard: CurriculumStandard;
  onClose: () => void;
  onSubmitResult: (taskId: string, attempt: QuestAttempt) => void;
}

export function DailyQuestModal({
  taskId,
  taskLabel,
  taskTab,
  level,
  standard,
  onClose,
  onSubmitResult,
}: DailyQuestModalProps) {
  const questions = useMemo(
    () => buildMicroTestForTask(taskTab, level, standard),
    [taskTab, level, standard]
  );

  const [picked, setPicked] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const result = useMemo(
    () => gradeQuestSubmission(questions, picked),
    [questions, picked]
  );

  const allAnswered = questions.every((q) => picked[q.id] !== undefined);

  const handleGrade = () => {
    setSubmitted(true);
    onSubmitResult(taskId, {
      questId: taskId,
      date: todayIso(),
      scorePercent: result.scorePercent,
      passed: result.passed,
      attempts: 1,
      lastAttemptAt: new Date().toISOString(),
    });
  };

  const handleRetry = () => {
    setPicked({});
    setSubmitted(false);
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="daily-quest-title">
      <div className="modal-card modal-card-lg">
        <div className="modal-head">
          <div>
            <span className="eyebrow">
              Micro-test nhiệm vụ ngày · Yêu cầu ≥ {QUEST_PASS_THRESHOLD}%
            </span>
            <h3 id="daily-quest-title">{taskLabel}</h3>
          </div>
          <button type="button" className="btn btn-sm" aria-label="Đóng" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="stack-md" style={{ maxHeight: '62vh', overflowY: 'auto', paddingRight: 4 }}>
          {questions.map((q, idx) => {
            const chosen = picked[q.id];
            const isWrong = submitted && chosen !== q.answerIndex;
            const isCorrect = submitted && chosen === q.answerIndex;
            return (
              <div
                key={q.id}
                className={`quest-question-card ${
                  isWrong ? 'is-wrong' : isCorrect ? 'is-correct' : ''
                }`}
              >
                <div className="quest-q-title">
                  <strong>Câu {idx + 1}:</strong> {q.prompt}
                </div>
                {q.promptSub && <div className="muted small">{q.promptSub}</div>}
                <div className="quest-options">
                  {q.options.map((opt, optIdx) => {
                    const selected = chosen === optIdx;
                    const showRight = submitted && optIdx === q.answerIndex;
                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={submitted}
                        className={`quest-option-btn ${selected ? 'is-selected' : ''} ${
                          showRight ? 'is-right' : ''
                        } ${submitted && selected && !showRight ? 'is-bad' : ''}`}
                        onClick={() =>
                          setPicked((prev) => ({ ...prev, [q.id]: optIdx }))
                        }
                      >
                        {String.fromCharCode(65 + optIdx)}. {opt}
                      </button>
                    );
                  })}
                </div>
                {submitted && (
                  <div className={`quest-feedback ${isWrong ? 'bad' : 'ok'}`}>
                    {isWrong ? '✗ Chưa đúng: ' : '✓ Chính xác: '}
                    {q.explanation}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {submitted && (
          <div className={`quest-result-banner ${result.passed ? 'is-pass' : 'is-fail'}`}>
            <div>
              <strong>
                Kết quả: {result.correct}/{result.total} câu đúng ({result.scorePercent}%)
              </strong>
              <p className="small" style={{ marginTop: 4 }}>
                {result.passed
                  ? 'Tuyệt vời! Bạn đã đạt ngưỡng ≥ 70% và hoàn thành nhiệm vụ hôm nay.'
                  : `Điểm dưới ${QUEST_PASS_THRESHOLD}% (trung bình). Hãy xem lại các câu sai phía trên và làm lại bài test để qua nhiệm vụ này.`}
              </p>
            </div>
          </div>
        )}

        <div className="modal-actions" style={{ marginTop: 16 }}>
          {!submitted ? (
            <>
              <button type="button" className="btn" onClick={onClose}>
                Để sau
              </button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={!allAnswered}
                onClick={handleGrade}
              >
                Nộp bài & Chấm điểm
              </button>
            </>
          ) : result.passed ? (
            <button type="button" className="btn btn-primary" onClick={onClose}>
              Hoàn tất & Tiếp tục
            </button>
          ) : (
            <>
              <button type="button" className="btn" onClick={onClose}>
                Đóng
              </button>
              <button type="button" className="btn btn-primary" onClick={handleRetry}>
                Làm lại Micro-test
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
