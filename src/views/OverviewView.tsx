import { LEVEL_META } from '../data/levels';
import { countMasteredForLevel, HSK2_LESSON_COUNTS, HSK2_LEVEL_COUNTS } from '../data/vocabLoader';
import { GRAMMAR_BANK } from '../data/grammar';
import { READING_PASSAGES } from '../data/reading';
import type { AppTab, HskLevel, SavedPracticeSession, StudyStore, UserAccount } from '../types';
import { daysUntil, todayIso } from '../utils/chinese';

interface OverviewViewProps {
  level: HskLevel;
  activeAccount: UserAccount | null;
  store: StudyStore;
  onNavigate: (tab: AppTab, level?: HskLevel) => void;
  onResumePractice: (session: SavedPracticeSession) => void;
  onRemoveSavedPractice: (sessionId: string) => void;
  onSetExamDate: (date: string, level: HskLevel) => void;
  onToggleDailyTask: (taskId: string) => void;
}

const PRACTICE_TAB_NAMES: Record<SavedPracticeSession['tab'], string> = {
  vocab: 'Từ vựng',
  grammar: 'Ngữ pháp',
  reading: 'Đọc hiểu',
  writing: 'Luyện viết',
  speaking: 'Nghe & Nói',
};

export function OverviewView({
  level,
  activeAccount,
  store,
  onNavigate,
  onResumePractice,
  onRemoveSavedPractice,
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
  const savedSessions = store.savedPracticeSessions ?? [];

  const remaining = daysUntil(store.examDate);

  return (
    <div className="stack-lg">
      <div className="page-head">
        <div>
          <h1>{meta.title}</h1>
          <p className="page-meta">{meta.focusDescription}</p>
        </div>
        <div className="row">
          <button type="button" className="btn btn-primary" onClick={() => onNavigate('vocab')}>
            Bắt đầu học từ vựng
          </button>
          {activeAccount ? (
            <button type="button" className="btn" onClick={() => onNavigate('mock')}>
              Mở phòng thi thử
            </button>
          ) : (
            <button type="button" className="btn" onClick={() => onNavigate('auth')}>
              Đăng nhập học viên để thi thử
            </button>
          )}
        </div>
      </div>

      {/* Point 2: Saved practice resume suggestions — ONLY for logged-in student/admin accounts */}
      {activeAccount && savedSessions.length > 0 && (
        <section className="band stack-md" aria-labelledby="resume-practice-heading">
          <div className="row-between">
            <div>
              <h2 id="resume-practice-heading" style={{ margin: 0, fontSize: '1.1rem' }}>
                Gợi ý tiếp tục tiến trình luyện tập đã lưu
              </h2>
              <p className="page-meta" style={{ margin: '2px 0 0' }}>
                Các buổi luyện tập bạn đã chọn lưu lại khi chuyển mục — bấm để quay lại đúng vị trí đang học dở.
              </p>
            </div>
            <span className="tag tag-jade">{savedSessions.length} tiến trình</span>
          </div>

          <ul className="check-list">
            {savedSessions.slice(0, 6).map((sess) => (
              <li key={sess.id} className="check-row">
                <div>
                  <span className="tag tag-slate" style={{ marginRight: 8 }}>
                    HSK {sess.level} · {PRACTICE_TAB_NAMES[sess.tab]}
                  </span>
                  <strong>{sess.label}</strong>
                  <div className="page-meta" style={{ margin: '2px 0 0' }}>
                    Đã lưu lúc {new Date(sess.savedAt).toLocaleString('vi-VN')}
                  </div>
                </div>
                <div className="row">
                  <button
                    type="button"
                    className="btn btn-sm btn-primary"
                    onClick={() => onResumePractice(sess)}
                  >
                    Tiếp tục luyện tập
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => onRemoveSavedPractice(sess.id)}
                  >
                    Xóa gợi ý
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {!activeAccount && (
        <div className="notice notice-warn">
          Bạn đang học ở chế độ <strong>Khách</strong> (được luyện tập Từ vựng, Ngữ pháp, Đọc hiểu, Luyện viết, Nghe &amp; Nói). Đăng nhập tài khoản học viên để <strong>lưu tiến trình luyện tập dở, vào phòng thi thử đủ câu chuẩn Hanban, xem nhật ký học và theo dõi tiến độ</strong>.
        </div>
      )}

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
              {remaining === 0 && (
                <strong>Hôm nay là ngày thi HSK {store.examLevel}. Giữ nhịp thở đều và đọc kỹ đề.</strong>
              )}
              {remaining < 0 && (
                <>
                  Ngày thi {store.examDate} đã qua {Math.abs(remaining)} ngày. Bạn có thể chọn ngày thi kế tiếp.
                </>
              )}
            </div>
          ) : (
            <p className="page-meta" style={{ margin: 0 }}>
              Chưa đặt ngày thi. Chọn ngày dự kiến để theo dõi số ngày còn lại.
            </p>
          )}
        </section>
      </div>

      <section className="band stack-md" aria-labelledby="syllabus-heading">
        <div className="row-between">
          <h2 id="syllabus-heading" style={{ margin: 0, fontSize: '1.1rem' }}>
            Chuẩn chương trình HSK {level} ({meta.standard} · CEFR {meta.cefr})
          </h2>
          <span className="page-meta" style={{ margin: 0 }}>
            {meta.textbookName}
          </span>
        </div>

        <dl className="spec-grid">
          <div>
            <dt>Từ vựng cấp {level}</dt>
            <dd>{totalVocabInDb.toLocaleString('vi-VN')} từ ({lessonCount} bài)</dd>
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

      {/* Point 6: Detailed progress tracking only for logged-in student/admin accounts */}
      {activeAccount && (
        <section className="band stack-md" aria-labelledby="local-progress-heading">
          <div className="row-between">
            <h2 id="local-progress-heading" style={{ margin: 0, fontSize: '1.1rem' }}>
              Tiến độ học viên — HSK {level}
            </h2>
            <button type="button" className="btn btn-sm" onClick={() => onNavigate('progress')}>
              Xem toàn bộ tiến độ 6 cấp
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
      )}
    </div>
  );
}
