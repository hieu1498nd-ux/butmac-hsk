import { useState } from 'react';
import { getLevelMeta } from '../data/levels';
import type { CurriculumStandard, HskLevel, OnboardingProfile } from '../types';

interface OnboardingModalProps {
  initialProfile: OnboardingProfile;
  initialStandard: CurriculumStandard;
  onComplete: (profile: OnboardingProfile, standard: CurriculumStandard) => void;
  onSkip: () => void;
}

export function OnboardingModal({
  initialProfile,
  initialStandard,
  onComplete,
  onSkip,
}: OnboardingModalProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [currentLevel, setCurrentLevel] = useState<HskLevel>(initialProfile.currentLevel);
  const [standard, setStandard] = useState<CurriculumStandard>(initialStandard);
  const [goalType, setGoalType] = useState<OnboardingProfile['goalType']>(
    initialProfile.goalType
  );
  const [dailyMinutes, setDailyMinutes] = useState<number>(initialProfile.dailyMinutes || 30);

  const meta = getLevelMeta(currentLevel, standard);

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="onboarding-title">
      <div className="modal-card modal-card-lg">
        <div className="modal-head">
          <div>
            <span className="eyebrow">Bước {step}/3 · Thiết kế lộ trình riêng</span>
            <h3 id="onboarding-title">Chào mừng bạn đến với Bút Mặc HSK</h3>
          </div>
          <button type="button" className="btn btn-sm" onClick={onSkip}>
            Bỏ qua
          </button>
        </div>

        <div className="progress-track" style={{ marginBottom: 16 }}>
          <div className="progress-fill" style={{ width: `${(step / 3) * 100}%` }} />
        </div>

        {step === 1 && (
          <div className="stack-md">
            <p className="muted">
              Chọn trình độ hiện tại và chuẩn thi bạn muốn theo đuổi để hệ thống sắp xếp
              bài học phù hợp nhất.
            </p>
            <div>
              <label className="field-label">Chuẩn HSK</label>
              <div className="row-wrap">
                {(['HSK 2.0', 'HSK 3.0'] as CurriculumStandard[]).map((std) => (
                  <button
                    key={std}
                    type="button"
                    className={`chip ${standard === std ? 'is-active' : ''}`}
                    onClick={() => setStandard(std)}
                  >
                    {std === 'HSK 2.0' ? 'Chuẩn hiện hành (HSK 2.0)' : 'Chuẩn mới (HSK 3.0)'}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="field-label">Cấp độ hiện tại của bạn</label>
              <div className="row-wrap">
                {([1, 2, 3, 4, 5, 6] as HskLevel[]).map((lv) => (
                  <button
                    key={lv}
                    type="button"
                    className={`chip ${currentLevel === lv ? 'is-active' : ''}`}
                    onClick={() => setCurrentLevel(lv)}
                  >
                    HSK {lv}
                  </button>
                ))}
              </div>
              <div className="callout-soft" style={{ marginTop: 10 }}>
                <strong>{meta.title}</strong> — {meta.textbookName}
                <div className="muted small" style={{ marginTop: 4 }}>
                  {meta.cumulativeWords.toLocaleString()} từ · Điểm đạt {meta.passingScore}/
                  {meta.totalScore}
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="stack-md">
            <p className="muted">Mục tiêu chính khi học tiếng Trung của bạn là gì?</p>
            <div className="grid-3">
              {(
                [
                  {
                    id: 'certificate',
                    title: 'Thi chứng chỉ HSK',
                    desc: 'Tập trung luyện đề chuẩn Hanban, mẹo làm bài và tăng tốc độ.',
                  },
                  {
                    id: 'communication',
                    title: 'Giao tiếp tự nhiên',
                    desc: 'Ưu tiên nghe nói, phát âm chuẩn thanh điệu và phản xạ hội thoại.',
                  },
                  {
                    id: 'work',
                    title: 'Công việc & Thương mại',
                    desc: 'Chú trọng đọc hiểu văn bản, từ vựng chuyên đề và viết câu chuẩn.',
                  },
                ] as const
              ).map((g) => (
                <button
                  key={g.id}
                  type="button"
                  className={`goal-option-card ${goalType === g.id ? 'is-selected' : ''}`}
                  onClick={() => setGoalType(g.id)}
                >
                  <strong>{g.title}</strong>
                  <span className="muted small">{g.desc}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="stack-md">
            <p className="muted">
              Bạn có thể dành bao nhiêu thời gian mỗi ngày để giữ chuỗi (Streak)?
            </p>
            <div className="row-wrap">
              {[15, 30, 45, 60].map((min) => (
                <button
                  key={min}
                  type="button"
                  className={`chip ${dailyMinutes === min ? 'is-active' : ''}`}
                  onClick={() => setDailyMinutes(min)}
                >
                  {min} phút / ngày
                </button>
              ))}
            </div>
            <div className="callout-soft">
              <strong>Lộ trình gợi ý cho bạn:</strong>
              <p className="muted small" style={{ marginTop: 4 }}>
                HSK {currentLevel} (chuẩn {standard}) · Mục tiêu{' '}
                {goalType === 'certificate'
                  ? 'Thi chứng chỉ'
                  : goalType === 'communication'
                  ? 'Giao tiếp'
                  : 'Công việc'}{' '}
                · {dailyMinutes} phút mỗi ngày. Mỗi ngày hoàn thành Micro-test đạt từ 70%
                trở lên để cộng +1 ngày vào chuỗi Streak!
              </p>
            </div>
          </div>
        )}

        <div className="modal-actions" style={{ marginTop: 20 }}>
          {step > 1 ? (
            <button
              type="button"
              className="btn"
              onClick={() => setStep((s) => (s === 3 ? 2 : 1))}
            >
              ← Quay lại
            </button>
          ) : (
            <span />
          )}
          {step < 3 ? (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setStep((s) => (s === 1 ? 2 : 3))}
            >
              Tiếp tục →
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() =>
                onComplete(
                  {
                    completed: true,
                    currentLevel,
                    standard,
                    goalType,
                    dailyMinutes,
                  },
                  standard
                )
              }
            >
              Bắt đầu lộ trình của tôi
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
