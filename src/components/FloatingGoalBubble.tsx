import { useState, useRef } from 'react';
import { getLevelMeta } from '../data/levels';
import { useI18n } from '../i18n/I18nContext';
import type { CurriculumStandard, HskLevel } from '../types';

interface FloatingGoalBubbleProps {
  level: HskLevel;
  standard: CurriculumStandard;
  examDate: string;
  streakCurrent: number;
  doneTasks: number;
  totalTasks: number;
  dailyMinutes: number;
  onUpdateGoal: (next: {
    level: HskLevel;
    standard: CurriculumStandard;
    examDate: string;
    dailyMinutes: number;
  }) => void;
}

export function FloatingGoalBubble({
  level,
  standard,
  examDate,
  streakCurrent,
  doneTasks,
  totalTasks,
  dailyMinutes,
  onUpdateGoal,
}: FloatingGoalBubbleProps) {
  const { t } = useI18n();
  const [collapsed, setCollapsed] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 640 : false
  );
  const [modalOpen, setModalOpen] = useState(false);

  const [draftLevel, setDraftLevel] = useState<HskLevel>(level);
  const [draftStandard, setDraftStandard] = useState<CurriculumStandard>(standard);
  const [draftExamDate, setDraftExamDate] = useState(examDate);
  const [draftMinutes, setDraftMinutes] = useState(dailyMinutes);

  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const dragRef = useRef<{ startX: number; startY: number; origX: number; origY: number; moved: boolean } | null>(null);

  const daysLeft = (() => {
    if (!examDate) return null;
    const diff = Math.ceil((new Date(examDate).getTime() - Date.now()) / 86400000);
    return diff;
  })();

  const openModal = () => {
    setDraftLevel(level);
    setDraftStandard(standard);
    setDraftExamDate(examDate);
    setDraftMinutes(dailyMinutes);
    setModalOpen(true);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    const rect = e.currentTarget.getBoundingClientRect();
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: rect.left,
      origY: rect.top,
      moved: false,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    if (!dragRef.current.moved && Math.abs(dx) <= 4 && Math.abs(dy) <= 4) {
      return;
    }
    dragRef.current.moved = true;
    const maxX = Math.max(12, window.innerWidth - 260);
    const maxY = Math.max(12, window.innerHeight - 100);
    setPos({
      x: Math.min(maxX, Math.max(12, dragRef.current.origX + dx)),
      y: Math.min(maxY, Math.max(12, dragRef.current.origY + dy)),
    });
  };

  const handlePointerUp = () => {
    dragRef.current = null;
  };

  const draftMeta = getLevelMeta(draftLevel, draftStandard);

  return (
    <>
      <div
        className={`floating-goal-bubble ${collapsed ? 'is-collapsed' : ''}`}
        style={pos ? { left: pos.x, top: pos.y, right: 'auto', bottom: 'auto' } : undefined}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        {collapsed ? (
          <button
            type="button"
            className="bubble-expand-btn"
            onClick={() => setCollapsed(false)}
            title={t.bubble.title}
          >
            HSK {level} · {streakCurrent}d
          </button>
        ) : (
          <div className="bubble-body">
            <div className="bubble-top">
              <span className="bubble-drag-handle" title="Kéo để di chuyển">
                ⋮⋮ HSK {level} ({standard})
              </span>
              <button
                type="button"
                className="bubble-min-btn"
                onClick={() => setCollapsed(true)}
                aria-label="Thu gọn"
              >
                —
              </button>
            </div>
            <div className="bubble-metrics">
              <span>Chuỗi {streakCurrent} {t.bubble.daysShort}</span>
              <span>
                {daysLeft !== null
                  ? daysLeft >= 0
                    ? `Còn ${daysLeft}d`
                    : 'Đã qua'
                  : t.bubble.noDate}
              </span>
              <span>
                {doneTasks}/{totalTasks} xong
              </span>
            </div>
            <button type="button" className="bubble-edit-btn" onClick={openModal}>
              {t.bubble.editGoal}
            </button>
          </div>
        )}
      </div>

      {modalOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="goal-bubble-title">
          <div className="modal-card">
            <div className="modal-head">
              <div>
                <span className="eyebrow">Mục tiêu cá nhân</span>
                <h3 id="goal-bubble-title">{t.bubble.title}</h3>
              </div>
              <button
                type="button"
                className="btn btn-sm"
                aria-label="Đóng"
                onClick={() => setModalOpen(false)}
              >
                ✕
              </button>
            </div>

            <div className="stack-md">
              <div>
                <label className="field-label">Chuẩn thi</label>
                <div className="row-wrap">
                  {(['HSK 2.0', 'HSK 3.0'] as CurriculumStandard[]).map((std) => (
                    <button
                      key={std}
                      type="button"
                      className={`chip ${draftStandard === std ? 'is-active' : ''}`}
                      onClick={() => setDraftStandard(std)}
                    >
                      {std}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="field-label">Cấp độ mục tiêu</label>
                <div className="row-wrap">
                  {([1, 2, 3, 4, 5, 6] as HskLevel[]).map((lv) => (
                    <button
                      key={lv}
                      type="button"
                      className={`chip ${draftLevel === lv ? 'is-active' : ''}`}
                      onClick={() => setDraftLevel(lv)}
                    >
                      HSK {lv}
                    </button>
                  ))}
                </div>
                <p className="muted small" style={{ marginTop: 6 }}>
                  {draftMeta.title} · {draftMeta.cumulativeWords.toLocaleString()} từ · Đạt{' '}
                  {draftMeta.passingScore}/{draftMeta.totalScore} điểm
                </p>
              </div>

              <div className="grid-2">
                <div>
                  <label className="field-label" htmlFor="bubble-exam-date">
                    Ngày thi mục tiêu (HSK {draftLevel})
                  </label>
                  <input
                    id="bubble-exam-date"
                    type="date"
                    className="input"
                    value={draftExamDate}
                    onChange={(e) => setDraftExamDate(e.target.value)}
                  />
                </div>
                <div>
                  <label className="field-label" htmlFor="bubble-daily-min">
                    Thời lượng học/ngày
                  </label>
                  <select
                    id="bubble-daily-min"
                    className="input"
                    value={draftMinutes}
                    onChange={(e) => setDraftMinutes(Number(e.target.value))}
                  >
                    <option value={15}>15 phút / ngày</option>
                    <option value={30}>30 phút / ngày</option>
                    <option value={45}>45 phút / ngày</option>
                    <option value={60}>60 phút / ngày</option>
                    <option value={90}>90 phút / ngày</option>
                  </select>
                </div>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn"
                  onClick={() => setModalOpen(false)}
                >
                  {t.bubble.close}
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    onUpdateGoal({
                      level: draftLevel,
                      standard: draftStandard,
                      examDate: draftExamDate,
                      dailyMinutes: draftMinutes,
                    });
                    setModalOpen(false);
                  }}
                >
                  {t.bubble.saveGoal}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
