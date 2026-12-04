import { useState } from 'react';
import { HSK_LEVELS } from '../data/levels';
import { countMasteredForLevel, HSK2_LEVEL_COUNTS, HSK2_TOTAL_WORDS } from '../data/vocabLoader';
import { GRAMMAR_BANK } from '../data/grammar';
import { READING_PASSAGES } from '../data/reading';
import type { HskLevel, StudyStore } from '../types';
import { defaultStore } from '../utils/storage';

interface ProgressViewProps {
  store: StudyStore;
  onSelectLevel: (lv: HskLevel) => void;
  onImportStore: (next: StudyStore) => void;
  onResetStore: () => void;
}

export function ProgressView({
  store,
  onSelectLevel,
  onImportStore,
  onResetStore,
}: ProgressViewProps) {
  const [importMsg, setImportMsg] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(store, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `butmac-hsk-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = async (file: File | undefined) => {
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as Partial<StudyStore>;
      if (!parsed || typeof parsed !== 'object' || !parsed.vocabMastery) {
        setImportMsg('Tệp JSON không đúng định dạng sao lưu của Bút Mặc HSK.');
        return;
      }
      const base = defaultStore();
      onImportStore({
        ...base,
        ...parsed,
        dailyChecks: parsed.dailyChecks ?? base.dailyChecks,
        vocabMastery: parsed.vocabMastery ?? base.vocabMastery,
        grammarDone: parsed.grammarDone ?? base.grammarDone,
        readingDone: parsed.readingDone ?? base.readingDone,
        writingDrafts: parsed.writingDrafts ?? base.writingDrafts,
        savedWritings: Array.isArray(parsed.savedWritings) ? parsed.savedWritings : [],
        speakingDone: parsed.speakingDone ?? base.speakingDone,
        mockAttempts: Array.isArray(parsed.mockAttempts) ? parsed.mockAttempts : [],
        moduleGoals: parsed.moduleGoals ?? base.moduleGoals,
        savedPracticeSessions: Array.isArray(parsed.savedPracticeSessions)
          ? parsed.savedPracticeSessions
          : [],
      });
      setImportMsg('Đã khôi phục dữ liệu học tập thành công.');
    } catch {
      setImportMsg('Không đọc được tệp JSON. Kiểm tra lại tệp sao lưu của bạn.');
    }
  };

  return (
    <div className="stack-lg">
      <div className="page-head">
        <div>
          <h1>
            Tiến độ học tập HSK 3.0 (1–4) &amp; HSK 2.0 (5–6) · {HSK2_TOTAL_WORDS.toLocaleString('vi-VN')} từ
          </h1>
          <p className="page-meta">
            Toàn bộ dữ liệu tiến độ được lưu riêng theo tài khoản hoặc trình duyệt cục bộ. Bạn có toàn quyền xuất JSON sao lưu hoặc xóa bất cứ lúc nào.
          </p>
        </div>
        <div className="row">
          <button type="button" className="btn btn-sm" onClick={exportJson}>
            Xuất tệp sao lưu JSON
          </button>
          <label className="btn btn-sm" style={{ cursor: 'pointer' }}>
            Nhập sao lưu JSON
            <input
              type="file"
              accept="application/json"
              className="sr-only"
              onChange={(e) => handleImport(e.target.files?.[0])}
            />
          </label>
        </div>
      </div>

      {importMsg && <div className="notice">{importMsg}</div>}

      <section className="table-wrap" aria-label="Bảng tiến độ từng cấp HSK 1 đến 6">
        <table className="data-table">
          <thead>
            <tr>
              <th>Cấp độ</th>
              <th>Từ vựng đã thuộc</th>
              <th>Ngữ pháp</th>
              <th>Đọc hiểu</th>
              <th>Bài viết đã lưu</th>
              <th>Thi thử</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {HSK_LEVELS.map((lv) => {
              const vTotal = HSK2_LEVEL_COUNTS[lv];
              const vDone = countMasteredForLevel(store.vocabMastery, lv);
              const gList = GRAMMAR_BANK.filter((g) => g.level === lv);
              const gDone = gList.filter((g) => store.grammarDone[g.id]).length;
              const rList = READING_PASSAGES.filter((r) => r.level === lv);
              const rDone = rList.filter((r) => store.readingDone[r.id]).length;
              const wCount = store.savedWritings.filter((w) => w.level === lv).length;
              const mList = store.mockAttempts.filter((m) => m.level === lv);
              const pct = vTotal ? Math.round((vDone / vTotal) * 100) : 0;

              return (
                <tr key={lv}>
                  <td>
                    <strong>HSK {lv}</strong>
                  </td>
                  <td style={{ minWidth: 160 }}>
                    <div>
                      {vDone}/{vTotal.toLocaleString('vi-VN')} ({pct}%)
                    </div>
                    <div className="meter-track" style={{ marginTop: 4 }}>
                      <div className="meter-fill" style={{ width: `${pct}%` }} />
                    </div>
                  </td>
                  <td>
                    {gDone}/{gList.length}
                  </td>
                  <td>
                    {rDone}/{rList.length}
                  </td>
                  <td>{wCount} bài</td>
                  <td>
                    {mList.length > 0
                      ? `${mList.length} lượt (mới nhất ${mList[0].scorePercent}%)`
                      : 'Chưa thi'}
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => onSelectLevel(lv)}
                    >
                      Học HSK {lv}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      <div className="split-equal">
        <section className="band stack-md">
          <h2 style={{ margin: 0, fontSize: '1.08rem' }}>
            Lịch sử bài viết ({store.savedWritings.length})
          </h2>
          {store.savedWritings.length === 0 ? (
            <p className="page-meta" style={{ margin: 0 }}>
              Chưa có bài viết nào được lưu. Vào mục Luyện viết để soạn bài trên giấy 方格纸 và bấm Lưu.
            </p>
          ) : (
            <ul className="check-list">
              {store.savedWritings.slice(0, 12).map((w) => (
                <li key={w.id} className="check-row" style={{ alignItems: 'flex-start', flexDirection: 'column' }}>
                  <div className="row-between" style={{ width: '100%' }}>
                    <strong>{w.title}</strong>
                    <span className="page-meta" style={{ margin: 0 }}>
                      {w.charCount} chữ · {new Date(w.savedAt).toLocaleDateString('vi-VN')}
                    </span>
                  </div>
                  <p className="zh" style={{ margin: '4px 0 0', fontSize: '0.96rem' }}>
                    {w.content.slice(0, 140)}
                    {w.content.length > 140 ? '…' : ''}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="band stack-md">
          <h2 style={{ margin: 0, fontSize: '1.08rem' }}>
            Lịch sử phòng thi thử ({store.mockAttempts.length})
          </h2>
          {store.mockAttempts.length === 0 ? (
            <p className="page-meta" style={{ margin: 0 }}>
              Chưa có lượt thi thử nào. Vào mục Thi thử để luyện đề chuẩn thời gian.
            </p>
          ) : (
            <ul className="check-list">
              {store.mockAttempts.slice(0, 12).map((m) => (
                <li key={m.id} className="check-row">
                  <div>
                    <strong>{m.title}</strong>
                    <div className="page-meta" style={{ margin: 0 }}>
                      {new Date(m.completedAt).toLocaleString('vi-VN')} · Viết {m.writingChars} chữ Hán
                    </div>
                  </div>
                  <span className="tag tag-jade">
                    {m.objectiveCorrect}/{m.objectiveTotal} ({m.scorePercent}%)
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="band row-between">
        <div>
          <strong>Xóa toàn bộ dữ liệu học trên trình duyệt</strong>
          <p className="page-meta" style={{ margin: '2px 0 0' }}>
            Nên xuất tệp sao lưu JSON trước khi xóa để tránh mất lịch sử học.
          </p>
        </div>
        {!confirmReset ? (
          <button type="button" className="btn btn-sm" onClick={() => setConfirmReset(true)}>
            Xóa dữ liệu cục bộ
          </button>
        ) : (
          <div className="row">
            <button
              type="button"
              className="btn btn-sm btn-primary"
              onClick={() => {
                onResetStore();
                setConfirmReset(false);
              }}
            >
              Xác nhận xóa vĩnh viễn
            </button>
            <button type="button" className="btn btn-sm" onClick={() => setConfirmReset(false)}>
              Hủy
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
