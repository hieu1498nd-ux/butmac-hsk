import { LEVEL_META } from '../data/levels';
import { countMasteredForLevel, HSK2_LESSON_COUNTS, HSK2_LEVEL_COUNTS } from '../data/vocabLoader';
import { GRAMMAR_BANK } from '../data/grammar';
import { READING_PASSAGES } from '../data/reading';
import type { AppTab, HskLevel, StudyStore } from '../types';
import { daysUntil, todayIso } from '../utils/chinese';

interface OverviewViewProps {
  level: HskLevel;
  store: StudyStore;
  onNavigate: (tab: AppTab, level?: HskLevel) => void;
  onSetExamDate: (date: string, level: HskLevel) => void;
  onToggleDailyTask: (taskId: string) => void;
}

export function OverviewView({
  level,
  store,
  onNavigate,
  onSetExamDate,
  onToggleDailyTask,
}: OverviewViewProps) {
  const meta = LEVEL_META[level];
  const todayKey = `${todayIso()}:${level}`;
  const doneIds = store.dailyChecks[todayKey] ?? [];

  const totalVocabInDb = HSK2_LEVEL_COUNTS[level];
  const masteredCount = countMasteredForLevel(store.vocabMastery, level);
  const lessonCount = HSK2_LESSON_COUNTS[level];
  const levelGrammar = GRAMMAR_BANK.filter((g) => g.level === level);
  const grammarDoneCount = levelGrammar.filter((g) => store.grammarDone[g.id]).length;
  const levelReading = READING_PASSAGES.filter((r) => r.level === level);
  const readingDoneCount = levelReading.filter((r) => store.readingDone[r.id]).length;
  const levelWritings = store.savedWritings.filter((w) => w.level === level).length;
  const levelMocks = store.mockAttempts.filter((m) => m.level === level);

  const remaining = daysUntil(store.examDate);

  return (
    <div className="stack-lg">
      <div className="page-head">
        <div>
          <h1>{meta.title}</h1>
          <p className="page-meta">{meta.focusDescription}</p>
        </div>
        <div className="row">
          <button type="button" className="btn btn-primary" onClick={() => onNavigate('writing')}>
            Vào luyện viết ngay
          </button>
          <button type="button" className="btn" onClick={() => onNavigate('mock')}>
            Mở phòng thi thử
          </button>
        </div>
      </div>

      <div className="split-2">
        <section className="band stack-md" aria-labelledby="today-plan-heading">
          <div className="row-between">
            <h2 id="today-plan-heading" style={{ margin: 0, fontSize: '1.1rem' }}>
              Việc cần làm hôm nay — HSK {level}
            </h2>
            <span className="tag">
              {doneIds.length}/{meta.dailyTasks.length} mục
            </span>
          </div>

          <ul className="check-list">
            {meta.dailyTasks.map((task) => {
              const checked = doneIds.includes(task.id);
              return (
                <li key={task.id} className="check-row">
                  <label className="check-label">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => onToggleDailyTask(task.id)}
                    />
                    <span className={checked ? 'done-text' : ''}>{task.label}</span>
                  </label>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => onNavigate(task.tab)}
                  >
                    Mở
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="band stack-md" aria-labelledby="exam-date-heading">
          <h2 id="exam-date-heading" style={{ margin: 0, fontSize: '1.1rem' }}>
            Ngày thi mục tiêu
          </h2>
          <div className="field">
            <label htmlFor="exam-date-input">Chọn ngày dự thi HSK {level}</label>
            <input
              id="exam-date-input"
              type="date"
              className="input"
              value={store.examDate}
              onChange={(e) => onSetExamDate(e.target.value, level)}
            />
          </div>

          {remaining !== null ? (
            <div className={remaining >= 0 ? 'notice notice-ok' : 'notice notice-warn'}>
              {remaining > 0 && (
                <>
                  Còn <strong>{remaining} ngày</strong> tới ngày thi {store.examDate} (HSK {store.examLevel}).
                </>
              )}
              {remaining === 0 && <strong>Hôm nay là ngày thi HSK {store.examLevel}. Giữ nhịp thở đều và đọc kỹ đề.</strong>}
              {remaining < 0 && (
                <>
                  Ngày thi {store.examDate} đã qua {Math.abs(remaining)} ngày. Bạn có thể chọn ngày thi kế tiếp.
                </>
              )}
            </div>
          ) : (
            <p className="page-meta" style={{ margin: 0 }}>
              Chưa đặt ngày thi. Chọn ngày dự kiến để theo dõi số ngày còn lại trên máy của bạn.
            </p>
          )}
        </section>
      </div>

      <section className="band stack-md" aria-labelledby="syllabus-heading">
        <div className="row-between">
          <h2 id="syllabus-heading" style={{ margin: 0, fontSize: '1.1rem' }}>
            Chuẩn chương trình HSK {level} (CEFR {meta.cefr})
          </h2>
          <span className="page-meta" style={{ margin: 0 }}>
            Số liệu chính thức khung HSK chuẩn
          </span>
        </div>

        <dl className="spec-grid">
          <div>
            <dt>Từ vựng mới cấp {level}</dt>
            <dd>{meta.officialWordTarget.toLocaleString('vi-VN')} từ</dd>
          </div>
          <div>
            <dt>Từ vựng tích lũy</dt>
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
            Tiến độ ghi nhận tại máy — HSK {level}
          </h2>
          <button type="button" className="btn btn-sm" onClick={() => onNavigate('progress')}>
            Xem toàn bộ tiến độ 6 cấp
          </button>
        </div>

        <dl className="spec-grid">
          <div>
            <dt>Từ vựng {meta.standard} đã thuộc</dt>
            <dd>
              {masteredCount}/{totalVocabInDb.toLocaleString('vi-VN')} từ ({lessonCount} bài)
            </dd>
          </div>
          <div>
            <dt>Điểm ngữ pháp hoàn thành</dt>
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
            <dt>Bài viết đã lưu / Lượt thi thử</dt>
            <dd>
              {levelWritings} bài viết · {levelMocks.length} lượt thi
            </dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
