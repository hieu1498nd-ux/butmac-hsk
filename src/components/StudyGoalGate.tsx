import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { getLevelMeta } from '../data/levels';
import type { CurriculumStandard, HskLevel, ModuleGoal, StudyModuleId } from '../types';
import { defaultGoalForLevel, generateStudyPlan, MODULE_TITLES } from '../utils/studyPlan';

interface StudyGoalGateProps {
  level: HskLevel;
  standard?: CurriculumStandard;
  moduleId: StudyModuleId;
  savedGoal?: ModuleGoal;
  forceEnter?: boolean;
  onActiveChange?: (entered: boolean) => void;
  onConfirmGoal: (goal: ModuleGoal) => void;
  children: ReactNode;
}

export function StudyGoalGate({
  level,
  standard = 'HSK 3.0',
  moduleId,
  savedGoal,
  forceEnter = false,
  onActiveChange,
  onConfirmGoal,
  children,
}: StudyGoalGateProps) {
  const meta = getLevelMeta(level, standard);
  const info = MODULE_TITLES[moduleId];
  const defaults = useMemo(() => defaultGoalForLevel(level), [level]);

  const [targetScore, setTargetScore] = useState<number>(
    savedGoal?.totalScore === meta.totalScore ? savedGoal.targetScore : defaults.targetScore
  );
  const [durationDays, setDurationDays] = useState<number>(
    savedGoal?.durationDays ?? defaults.durationDays
  );
  const [dailyMinutes, setDailyMinutes] = useState<number>(
    savedGoal?.dailyMinutes ?? defaults.dailyMinutes
  );
  const [confirmed, setConfirmed] = useState<boolean>(() => Boolean(savedGoal || forceEnter));

  // Auto-enter when returning with a saved goal or explicit resume; show setup only on first visit
  useEffect(() => {
    const nextDef = defaultGoalForLevel(level);
    setTargetScore(
      savedGoal?.totalScore === meta.totalScore ? savedGoal.targetScore : nextDef.targetScore
    );
    setDurationDays(savedGoal?.durationDays ?? nextDef.durationDays);
    setDailyMinutes(savedGoal?.dailyMinutes ?? nextDef.dailyMinutes);
    setConfirmed(Boolean(savedGoal || forceEnter));
  }, [level, moduleId, meta.totalScore, forceEnter]);

  useEffect(() => {
    onActiveChange?.(confirmed);
    return () => onActiveChange?.(false);
  }, [confirmed, onActiveChange]);

  const plan = useMemo(
    () => generateStudyPlan(level, moduleId, targetScore, durationDays, dailyMinutes),
    [level, moduleId, targetScore, durationDays, dailyMinutes]
  );

  const scorePresets =
    meta.totalScore === 200
      ? [
          { label: 'Đạt chuẩn (130/200)', value: 130 },
          { label: 'Khá (160/200)', value: 160 },
          { label: 'Giỏi (185/200)', value: 185 },
        ]
      : [
          { label: 'Đạt chuẩn (190/300)', value: 190 },
          { label: 'Khá (230/300)', value: 230 },
          { label: 'Xuất sắc (270/300)', value: 270 },
        ];

  const handleStart = () => {
    const goal: ModuleGoal = {
      targetScore,
      totalScore: meta.totalScore,
      durationDays,
      dailyMinutes,
      confirmedAt: new Date().toISOString(),
    };
    onConfirmGoal(goal);
    setConfirmed(true);
  };

  if (confirmed) {
    return (
      <div className="stack-lg">
        <div className="goal-active-bar" role="status">
          <div className="row" style={{ gap: 10 }}>
            <span className={`tag tag-${plan.intensityTone}`}>{plan.intensityLabel}</span>
            <span>
              <strong>Mục tiêu {info.short} HSK {level}:</strong> {targetScore}/{meta.totalScore} điểm ·{' '}
              {durationDays} ngày · {dailyMinutes} phút/ngày
            </span>
          </div>
          <div className="row">
            <span className="page-meta" style={{ margin: 0 }}>
              Định mức: {plan.dailyQuota}
            </span>
            <button type="button" className="btn btn-sm" onClick={() => setConfirmed(false)}>
              Chỉnh mục tiêu &amp; lộ trình
            </button>
          </div>
        </div>
        {children}
      </div>
    );
  }

  return (
    <div className="stack-lg">
      <div className="page-head">
        <div>
          <div className="row" style={{ marginBottom: 6 }}>
            <span className="tag tag-seal">{meta.standard}</span>
            <span className="tag">{meta.textbookName}</span>
          </div>
          <h1>
            Thiết lập mục tiêu — {info.name} (HSK {level})
          </h1>
          <p className="page-meta">{info.intro}</p>
        </div>
      </div>

      <div className="split-2">
        <section className="band stack-md" aria-labelledby="goal-setup-heading">
          <h2 id="goal-setup-heading" style={{ margin: 0, fontSize: '1.12rem' }}>
            Bước 1: Chọn mục tiêu điểm số &amp; thời gian học
          </h2>

          <div className="field">
            <label htmlFor={`goal-score-${moduleId}`}>
              Mục tiêu điểm số HSK {level}:{' '}
              <strong style={{ color: 'var(--seal)', fontSize: '1.05rem' }}>
                {targetScore}/{meta.totalScore} điểm
              </strong>{' '}
              (Điểm đỗ chuẩn: {meta.passingScore}/{meta.totalScore})
            </label>
            <input
              id={`goal-score-${moduleId}`}
              type="range"
              min={meta.passingScore}
              max={meta.totalScore}
              step={5}
              value={targetScore}
              onChange={(e) => setTargetScore(Number(e.target.value))}
            />
            <div className="row" style={{ marginTop: 4 }}>
              {scorePresets.map((p) => (
                <button
                  key={p.value}
                  type="button"
                  className={`btn btn-sm ${targetScore === p.value ? 'btn-primary' : ''}`}
                  onClick={() => setTargetScore(p.value)}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="field">
            <label htmlFor={`goal-days-${moduleId}`}>
              Thời gian hoàn thành mục tiêu: <strong>{durationDays} ngày</strong> (~
              {Math.max(1, Math.round(durationDays / 7))} tuần)
            </label>
            <div className="row">
              {[14, 30, 60, 90, 120].map((d) => (
                <button
                  key={d}
                  type="button"
                  className={`btn btn-sm ${durationDays === d ? 'btn-primary' : ''}`}
                  onClick={() => setDurationDays(d)}
                >
                  {d} ngày
                </button>
              ))}
              <input
                id={`goal-days-${moduleId}`}
                type="number"
                className="input"
                style={{ width: 92 }}
                min={7}
                max={365}
                value={durationDays}
                onChange={(e) =>
                  setDurationDays(Math.max(7, Math.min(365, Number(e.target.value) || 30)))
                }
                aria-label="Nhập số ngày tùy chỉnh"
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor={`goal-mins-${moduleId}`}>
              Thời lượng học mỗi ngày: <strong>{dailyMinutes} phút/ngày</strong>
            </label>
            <div className="row">
              {[20, 30, 45, 60, 90].map((m) => (
                <button
                  key={m}
                  type="button"
                  className={`btn btn-sm ${dailyMinutes === m ? 'btn-primary' : ''}`}
                  onClick={() => setDailyMinutes(m)}
                >
                  {m} phút
                </button>
              ))}
              <input
                id={`goal-mins-${moduleId}`}
                type="number"
                className="input"
                style={{ width: 92 }}
                min={15}
                max={240}
                value={dailyMinutes}
                onChange={(e) =>
                  setDailyMinutes(Math.max(15, Math.min(240, Number(e.target.value) || 30)))
                }
                aria-label="Nhập số phút mỗi ngày tùy chỉnh"
              />
            </div>
          </div>

          <div className="notice notice-ok">{plan.feasibilityNote}</div>
        </section>

        <section className="band stack-md" aria-labelledby="goal-plan-heading">
          <div className="row-between">
            <h2 id="goal-plan-heading" style={{ margin: 0, fontSize: '1.12rem' }}>
              Bước 2: Chương trình học gợi ý
            </h2>
            <span className={`tag tag-${plan.intensityTone}`}>Cường độ: {plan.intensityLabel}</span>
          </div>

          <p style={{ margin: 0, fontWeight: 600 }}>{plan.headline}</p>

          <dl className="spec-grid">
            <div>
              <dt>Định mức hằng ngày</dt>
              <dd style={{ fontSize: '0.95rem' }}>{plan.dailyQuota}</dd>
            </div>
            <div>
              <dt>Mục tiêu mỗi tuần</dt>
              <dd style={{ fontSize: '0.95rem' }}>{plan.weeklyTarget}</dd>
            </div>
          </dl>

          <div className="stack-sm">
            <strong style={{ fontSize: '0.94rem' }}>Lộ trình 3 chặng đề xuất:</strong>
            {plan.phases.map((ph) => (
              <div key={ph.stage} className="plan-phase-card">
                <div className="row-between">
                  <strong>{ph.stage}</strong>
                  <span className="tag">{ph.daysRange}</span>
                </div>
                <p className="page-meta" style={{ margin: '4px 0 0' }}>
                  {ph.focus}
                </p>
              </div>
            ))}
          </div>

          <ul style={{ margin: 0, paddingLeft: 18, fontSize: '0.9rem' }} className="stack-sm">
            {plan.tips.map((t, i) => (
              <li key={i}>{t}</li>
            ))}
          </ul>

          <div style={{ paddingTop: 12, borderTop: '1px solid var(--rule)' }}>
            <button
              type="button"
              className="btn btn-primary btn-lg"
              style={{ width: '100%' }}
              onClick={handleStart}
            >
              Xác nhận mục tiêu &amp; Bắt đầu học {info.short} HSK {level} →
            </button>
            <p className="page-meta" style={{ marginTop: 6, textAlign: 'center' }}>
              Sau khi ấn xác nhận, hệ thống sẽ lưu mục tiêu và mở cửa sổ học tập chi tiết.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
