import { useMemo, useState } from 'react';
import { HSK_LEVELS } from '../data/levels';
import type { AppTab, HskLevel, StudyStore, UserAccount } from '../types';
import { buildLeaderboard } from '../services/analytics';
import { MockTrendSvg } from '../components/SimpleCharts';

interface RankingViewProps {
  accounts: UserAccount[];
  activeAccount: UserAccount | null;
  activeStore: StudyStore;
  onNavigate: (tab: AppTab, level?: HskLevel) => void;
}

export function RankingView({
  accounts,
  activeAccount,
  activeStore,
  onNavigate,
}: RankingViewProps) {
  const [levelScope, setLevelScope] = useState<'all' | HskLevel>('all');

  const leaderboard = useMemo(
    () =>
      buildLeaderboard(
        accounts,
        activeAccount,
        activeStore,
        levelScope === 'all' ? undefined : levelScope
      ),
    [accounts, activeAccount, activeStore, levelScope]
  );

  const mockHistory = useMemo(() => {
    const list = activeStore.mockAttempts.filter(
      (m) => levelScope === 'all' || m.level === levelScope
    );
    return [...list].reverse();
  }, [activeStore.mockAttempts, levelScope]);

  const currentUid = activeAccount?.uid ?? 'guest';

  return (
    <div className="stack-lg">
      <div className="page-head">
        <div>
          <h1>Xếp hạng quá trình học &amp; Biểu đồ thi thử</h1>
          <p className="page-meta">
            Điểm xếp hạng tính minh bạch từ dữ liệu học thực tế: Từ đã thuộc (+2), Ngữ pháp (+15), Đọc hiểu (+20), Bài viết lưu (+25), Thi thử (+30 + điểm đúng/2).
          </p>
        </div>
        <div className="row">
          <button type="button" className="btn btn-primary btn-sm" onClick={() => onNavigate('mock')}>
            Làm bài thi thử mới
          </button>
        </div>
      </div>

      <div className="row" role="group" aria-label="Lọc bảng xếp hạng theo cấp độ HSK">
        <button
          type="button"
          className={`btn btn-sm ${levelScope === 'all' ? 'btn-primary' : ''}`}
          aria-pressed={levelScope === 'all'}
          onClick={() => setLevelScope('all')}
        >
          Toàn bộ HSK 1–6
        </button>
        {HSK_LEVELS.map((lv) => (
          <button
            key={lv}
            type="button"
            className={`btn btn-sm ${levelScope === lv ? 'btn-primary' : ''}`}
            aria-pressed={levelScope === lv}
            onClick={() => setLevelScope(lv)}
          >
            HSK {lv}
          </button>
        ))}
      </div>

      <section className="band stack-md" aria-labelledby="leaderboard-heading">
        <div className="row-between">
          <h2 id="leaderboard-heading" style={{ margin: 0, fontSize: '1.12rem' }}>
            Bảng xếp hạng học viên ({leaderboard.length})
          </h2>
          {!activeAccount && (
            <button type="button" className="btn btn-sm" onClick={() => onNavigate('auth')}>
              Đăng ký tài khoản để ghi danh
            </button>
          )}
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Hạng</th>
                <th>Học viên</th>
                <th>Từ thuộc</th>
                <th>Ngữ pháp / Đọc</th>
                <th>Bài viết</th>
                <th>Thi thử (TB)</th>
                <th>Tổng điểm</th>
              </tr>
            </thead>
            <tbody>
              {leaderboard.map((row, idx) => {
                const isMe = row.uid === currentUid;
                return (
                  <tr key={row.uid} className={isMe ? 'row-highlight' : undefined}>
                    <td>
                      <strong>#{idx + 1}</strong>
                    </td>
                    <td>
                      <strong>{row.displayName}</strong>{' '}
                      {isMe && <span className="tag tag-seal">Bạn</span>}
                      <div className="page-meta" style={{ margin: 0 }}>
                        {row.provider === 'guest' ? 'Phiên khách cục bộ' : row.provider.toUpperCase()}
                      </div>
                    </td>
                    <td>{row.vocabMastered}</td>
                    <td>
                      {row.grammarDone} / {row.readingDone}
                    </td>
                    <td>{row.writingsSaved}</td>
                    <td>
                      {row.mockCount > 0 ? `${row.mockCount} lượt (${row.avgMockScore}%)` : 'Chưa thi'}
                    </td>
                    <td>
                      <strong>{row.totalPoints} điểm</strong>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="band stack-md" aria-labelledby="mock-visual-heading">
        <div className="row-between">
          <h2 id="mock-visual-heading" style={{ margin: 0, fontSize: '1.12rem' }}>
            Quá trình thi thử trực quan của bạn ({mockHistory.length} lượt)
          </h2>
          <span className="page-meta" style={{ margin: 0 }}>
            Đường nét đứt xanh là mốc đạt chuẩn 60%
          </span>
        </div>

        {mockHistory.length === 0 ? (
          <div className="notice">
            Chưa có lượt thi thử nào trong phạm vi lọc này. Hoàn thành ít nhất 1 đề ở mục{' '}
            <strong>Thi thử</strong> để hiển thị biểu đồ tiến bộ trực quan.
          </div>
        ) : (
          <>
            <MockTrendSvg
              title="Biểu đồ tiến bộ điểm thi thử HSK theo từng lượt làm bài"
              points={mockHistory.slice(-10).map((m, i) => ({
                id: m.id,
                label: `#${i + 1} HSK${m.level}`,
                percent: m.scorePercent,
                meta: `${m.objectiveCorrect}/${m.objectiveTotal} câu · Viết ${m.writingChars} chữ`,
              }))}
            />

            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Lượt thi</th>
                    <th>Đề thi</th>
                    <th>Nghe · Đọc</th>
                    <th>Điểm trắc nghiệm</th>
                    <th>Phần Viết</th>
                    <th>Đánh giá mốc 60%</th>
                  </tr>
                </thead>
                <tbody>
                  {[...mockHistory].reverse().slice(0, 10).map((m) => (
                    <tr key={m.id}>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        {new Date(m.completedAt).toLocaleString('vi-VN')}
                      </td>
                      <td>{m.title}</td>
                      <td>
                        {m.listeningTotal !== undefined
                          ? `Nghe ${m.listeningCorrect}/${m.listeningTotal} · Đọc ${m.readingCorrect}/${m.readingTotal}`
                          : `${m.objectiveCorrect}/${m.objectiveTotal} câu`}
                      </td>
                      <td>
                        <div style={{ minWidth: 120 }}>
                          <strong>{m.scorePercent}%</strong>
                          <div className="meter-track" style={{ marginTop: 4 }}>
                            <div className="meter-fill" style={{ width: `${m.scorePercent}%` }} />
                          </div>
                        </div>
                      </td>
                      <td>
                        {m.writingChars} chữ Hán
                        {m.writingMinChars ? ` / mục tiêu ${m.writingMinChars}` : ''}
                      </td>
                      <td>
                        <span className={`tag ${m.scorePercent >= 60 ? 'tag-jade' : 'tag-ochre'}`}>
                          {m.scorePercent >= 60 ? 'Đạt chuẩn' : 'Cần ôn thêm'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
