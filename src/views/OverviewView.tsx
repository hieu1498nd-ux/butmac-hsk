import { useMemo, useState } from 'react';
import { DailyQuestModal } from '../components/DailyQuestModal';
import { getLevelMeta } from '../data/levels';
import { countMasteredForLevel, HSK2_LESSON_COUNTS, HSK2_LEVEL_COUNTS } from '../data/vocabLoader';
import { getMergedGrammar, getMergedReading } from '../services/cms';
import type {
  AppTab,
  CurriculumStandard,
  HskLevel,
  QuestAttempt,
  StudyModuleId,
  StudyStore,
} from '../types';
import { daysUntil, todayIso } from '../utils/chinese';
import { buildUpcomingSchedule, QUEST_PASS_THRESHOLD } from '../utils/quests';

interface OverviewViewProps {
  level: HskLevel;
  standard: CurriculumStandard;
  store: StudyStore;
  onNavigate: (tab: AppTab, level?: HskLevel) => void;
  onSetExamDate: (date: string, level: HskLevel) => void;
  onSubmitQuestAttempt: (taskId: string, attempt: QuestAttempt, level: HskLevel) => void;
  onDismissMissedNotice: () => void;
  onOpenOnboarding: () => void;
}

export function OverviewView({
  level,
  standard,
  store,
  onNavigate,
  onSetExamDate,
  onSubmitQuestAttempt,
  onDismissMissedNotice,
  onOpenOnboarding,
}: OverviewViewProps) {
  const meta = getLevelMeta(level, standard);
  const today = todayIso();
  const todayKey = `${today}:${level}`;
  const doneIds = store.dailyChecks[todayKey] ?? [];
  const attemptsToday = store.questResults ?? {};

  const [activeQuest, setActiveQuest] = useState<{
    id: string;
    label: string;
    tab: StudyModuleId | 'overview';
  } | null>(null);

  const totalVocabInDb = HSK2_LEVEL_COUNTS[level];
  const masteredCount = countMasteredForLevel(store.vocabMastery, level);
  const lessonCount = HSK2_LESSON_COUNTS[level];
  const levelGrammar = getMergedGrammar(level);
  const grammarDoneCount = levelGrammar.filter((g) => store.grammarDone[g.id]).length;
  const levelReading = getMergedReading(level);
  const readingDoneCount = levelReading.filter((r) => store.readingDone[r.id]).length;
  const levelWritings = store.savedWritings.filter((w) => w.level === level).length;
  const levelMocks = store.mockAttempts.filter((m) => m.level === level);

  // Sync 100% with the currently selected HSK level
  const currentExamDate = store.examDates?.[level] ?? '';
  const remaining = daysUntil(currentExamDate);

  const upcomingSchedule = useMemo(
    () => buildUpcomingSchedule(level, standard, store.onboarding, today),
    [level, standard, store.onboarding, today]
  );

  return (
    <div className="stack-lg">
      {store.streak.missedResetFlag && (
        <div className="notice notice-warn row-between" role="status">
          <div>
            <strong>Chuỗi học tập vừa được đặt lại về 0:</strong> Bạn đã bỏ lỡ một ngày
            hoàn thành nhiệm vụ. Hãy bắt đầu lại lộ trình tuần mới ngay hôm nay để giữ nhịp
            bền bỉ nhé!
          </div>
          <button
            type="button"
            className="btn btn-sm"
            onClick={onDismissMissedNotice}
          >
            Bắt đầu lại tuần này
          </button>
        </div>
      )}

      <div className="page-head">
        <div>
          <span className="eyebrow">
            {meta.textbookName} · Chuỗi 🔥 {store.streak.current} ngày · ⚡ {store.streak.xp} XP
          </span>
          <h1>{meta.title}</h1>
          <p className="page-meta">{meta.focusDescription}</p>
        </div>
        <div className="row-wrap">
          <button type="button" className="btn btn-sm" onClick={onOpenOnboarding}>
            Tùy chỉnh lộ trình
          </button>
          <button type="button" className="btn btn-primary" onClick={() => onNavigate('writing')}>
            Luyện viết ngay
          </button>
          <button type="button" className="btn" onClick={() => onNavigate('mock')}>
            Thi thử HSK {level}
          </button>
        </div>
      </div>

      <div className="split-2">
        <section className="band stack-md" aria-labelledby="today-plan-heading">
          <div className="row-between">
            <div>
              <h2 id="today-plan-heading" style={{ margin: 0, fontSize: '1.1rem' }}>
                Việc cần làm hôm nay — HSK {level}
              </h2>
              <p className="page-meta" style={{ margin: '4px 0 0' }}>
                Hoàn thành mỗi bài test đạt từ {QUEST_PASS_THRESHOLD}% trở lên để qua nhiệm vụ và cộng chuỗi ngày học.
              </p>
            </div>
            <span className="tag">
              {doneIds.length}/{meta.dailyTasks.length} đạt
            </span>
          </div>

          <ul className="check-list">
            {meta.dailyTasks.map((task) => {
              const checked = doneIds.includes(task.id);
              const attempt = attemptsToday[`${todayKey}:${task.id}`];
              return (
                <li key={task.id} className="check-row">
                  <div className="stack-xs" style={{ flex: 1 }}>
                    <span className={checked ? 'done-text' : ''} style={{ fontWeight: 500 }}>
                      {checked ? '✓ ' : '○ '}
                      {task.label}
                    </span>
                    {attempt && (
                      <span
                        className={`small ${attempt.passed ? 'text-ok' : 'text-warn'}`}
                      >
                        {attempt.passed
                          ? `Đã vượt qua (${attempt.scorePercent}%)`
                          : `Chưa đạt (${attempt.scorePercent}% < ${QUEST_PASS_THRESHOLD}%) — Hãy làm lại`}
                      </span>
                    )}
                  </div>
                  <div className="row" style={{ gap: 6 }}>
                    <button
                      type="button"
                      className={`btn btn-sm ${checked ? '' : 'btn-primary'}`}
                      onClick={() =>
                        setActiveQuest({
                          id: task.id,
                          label: task.label,
                          tab: task.tab as StudyModuleId | 'overview',
                        })
                      }
                    >
                      {checked ? 'Ôn lại' : attempt ? 'Làm lại test' : 'Làm Micro-test'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => onNavigate(task.tab)}
                    >
                      Vào bài
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="band stack-md" aria-labelledby="exam-date-heading">
          <h2 id="exam-date-heading" style={{ margin: 0, fontSize: '1.1rem' }}>
            Ngày thi mục tiêu (HSK {level})
          </h2>
          <div className="field">
            <label htmlFor="exam-date-input">Chọn ngày dự thi HSK {level}</label>
            <input
              id="exam-date-input"
              type="date"
              className="input"
              value={currentExamDate}
              onChange={(e) => onSetExamDate(e.target.value, level)}
            />
          </div>

          {remaining !== null ? (
            <div className={remaining >= 0 ? 'notice notice-ok' : 'notice notice-warn'}>
              {remaining > 0 && (
                <>
                  Còn <strong>{remaining} ngày</strong> tới ngày thi {currentExamDate} (HSK {level}).
                </>
              )}
              {remaining === 0 && (
                <strong>
                  Hôm nay là ngày thi HSK {level}. Giữ tâm lý vững vàng và đọc kỹ đề nhé!
                </strong>
              )}
              {remaining < 0 && (
                <>
                  Ngày thi HSK {level} ({currentExamDate}) đã qua {Math.abs(remaining)} ngày.
                  Bạn có thể đặt mục tiêu ngày thi mới.
                </>
              )}
            </div>
          ) : (
            <p className="page-meta" style={{ margin: 0 }}>
              Chưa đặt ngày thi cho HSK {level}. Chọn ngày dự kiến để hệ thống đếm ngược
              chính xác cho riêng cấp độ này.
            </p>
          )}
        </section>
      </div>

      <section className="band stack-md" aria-labelledby="upcoming-schedule-heading">
        <div className="row-between">
          <h2 id="upcoming-schedule-heading" style={{ margin: 0, fontSize: '1.1rem' }}>
            Lịch trình học tập 7 ngày tới
          </h2>
          <span className="tag">{store.onboarding.dailyMinutes || 30} phút/ngày</span>
        </div>
        <div className="schedule-strip">
          {upcomingSchedule.map((day) => (
            <div
              key={day.dayOffset}
              className={`schedule-day-card ${day.dayOffset === 0 ? 'is-today' : ''}`}
            >
              <span className="schedule-date">{day.dateLabel}</span>
              <strong>{day.focusTitle}</strong>
              <span className="muted small">{day.tasksSummary}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="band stack-md" aria-labelledby="syllabus-heading">
        <div className="row-between">
          <h2 id="syllabus-heading" style={{ margin: 0, fontSize: '1.1rem' }}>
            Chuẩn chương trình {meta.standard} — Cấp {level} (CEFR {meta.cefr})
          </h2>
          <span className="page-meta" style={{ margin: 0 }}>
            Thông số chuẩn Hanban
          </span>
        </div>

        <dl className="spec-grid">
          <div>
            <dt>Từ vựng trọng tâm cấp {level}</dt>
            <dd>{meta.officialWordTarget.toLocaleString('vi-VN')} từ</dd>
          </div>
          <div>
            <dt>Tổng từ vựng tích lũy</dt>
            <dd>{meta.cumulativeWords.toLocaleString('vi-VN')} từ</dd>
          </div>
          <div>
            <dt>Thời lượng thi chuẩn</dt>
            <dd>{meta.examMinutes} phút</dd>
          </div>
          <div>
            <dt>Điểm đạt chuẩn</dt>
            <dd>
              {meta.passingScore}/{meta.totalScore} điểm
            </dd>
          </div>
        </dl>

        <p style={{ margin: 0, fontSize: '0.93rem' }}>
          <strong>Cấu trúc bài thi:</strong> {meta.sectionsSummary}
        </p>
      </section>

      <section className="band stack-md" aria-labelledby="local-progress-heading">
        <div className="row-between">
          <h2 id="local-progress-heading" style={{ margin: 0, fontSize: '1.1rem' }}>
            Tiến độ của bạn — HSK {level}
          </h2>
          <button type="button" className="btn btn-sm" onClick={() => onNavigate('profile')}>
            Xem Hồ sơ & Thành tích
          </button>
        </div>

        <dl className="spec-grid">
          <div>
            <dt>Từ vựng đã thuộc</dt>
            <dd>
              {masteredCount}/{totalVocabInDb.toLocaleString('vi-VN')} từ ({lessonCount} bài)
            </dd>
          </div>
          <div>
            <dt>Mẫu ngữ pháp hoàn thành</dt>
            <dd>
              {grammarDoneCount}/{levelGrammar.length} mẫu
            </dd>
          </div>
          <div>
            <dt>Bài đọc đã hoàn thành</dt>
            <dd>
              {readingDoneCount}/{levelReading.length} bài
            </dd>
          </div>
          <div>
            <dt>Bài viết / Lượt thi thử</dt>
            <dd>
              {levelWritings} bài viết · {levelMocks.length} lượt thi
            </dd>
          </div>
        </dl>
      </section>

      {activeQuest && (
        <DailyQuestModal
          taskId={activeQuest.id}
          taskLabel={activeQuest.label}
          taskTab={activeQuest.tab}
          level={level}
          standard={standard}
          onClose={() => setActiveQuest(null)}
          onSubmitResult={(taskId, attempt) => onSubmitQuestAttempt(taskId, attempt, level)}
        />
      )}
    </div>
  );
}
