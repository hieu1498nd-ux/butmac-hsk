import { useEffect, useMemo, useState } from 'react';
import { VOCAB_BANK } from '../data/vocab';
import type { HskLevel, MasteryState, StudyStore, VocabItem } from '../types';
import { TonePinyin } from '../components/TonePinyin';
import { HanziPad } from '../components/HanziPad';
import { VolumeIcon } from '../components/Icons';
import { canSpeakZh, speakZh } from '../utils/speech';

interface VocabViewProps {
  level: HskLevel;
  store: StudyStore;
  showPinyin: boolean;
  onSetMastery: (vocabId: string, state: MasteryState) => void;
}

const STATE_LABEL: Record<MasteryState, string> = {
  new: 'Chưa thuộc',
  learning: 'Đang ôn',
  mastered: 'Đã thuộc',
};

export function VocabView({ level, store, showPinyin, onSetMastery }: VocabViewProps) {
  const [mode, setMode] = useState<'table' | 'flashcard'>('table');
  const [filter, setFilter] = useState<'all' | MasteryState>('all');
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [practiceWord, setPracticeWord] = useState<VocabItem | null>(null);
  const [speechNotice, setSpeechNotice] = useState('');

  const levelWords = useMemo(() => VOCAB_BANK.filter((v) => v.level === level), [level]);

  const filtered = useMemo(() => {
    if (filter === 'all') return levelWords;
    return levelWords.filter((v) => (store.vocabMastery[v.id] ?? 'new') === filter);
  }, [levelWords, filter, store.vocabMastery]);

  useEffect(() => {
    setCardIndex(0);
    setFlipped(false);
    setPracticeWord(null);
  }, [level, filter]);

  const currentCard = filtered[cardIndex] ?? filtered[0] ?? null;

  const playAudio = (text: string) => {
    if (!canSpeakZh()) {
      setSpeechNotice('Trình duyệt hiện tại không hỗ trợ đọc phát âm SpeechSynthesis.');
      return;
    }
    setSpeechNotice('');
    speakZh(text, 0.9);
  };

  useEffect(() => {
    if (mode !== 'flashcard' || !currentCard) return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.code === 'Space') {
        e.preventDefault();
        setFlipped((v) => !v);
      } else if (e.key === '1') {
        onSetMastery(currentCard.id, 'new');
      } else if (e.key === '2') {
        onSetMastery(currentCard.id, 'learning');
      } else if (e.key === '3') {
        onSetMastery(currentCard.id, 'mastered');
        setCardIndex((i) => (filtered.length ? (i + 1) % filtered.length : 0));
        setFlipped(false);
      } else if (e.key.toLowerCase() === 's') {
        playAudio(currentCard.hanzi);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mode, currentCard, filtered.length, onSetMastery]);

  const masteredCount = levelWords.filter((v) => store.vocabMastery[v.id] === 'mastered').length;

  return (
    <div className="stack-lg">
      <div className="page-head">
        <div>
          <h1>Từ vựng trọng tâm HSK {level}</h1>
          <p className="page-meta">
            Đã thuộc {masteredCount}/{levelWords.length} từ trong bộ luyện tập cấp {level}. Nhấn nút loa để nghe phát âm tiếng phổ thông.
          </p>
        </div>
        <div className="row">
          <button
            type="button"
            className={`btn btn-sm ${mode === 'table' ? 'btn-primary' : ''}`}
            aria-pressed={mode === 'table'}
            onClick={() => setMode('table')}
          >
            Bảng từ vựng
          </button>
          <button
            type="button"
            className={`btn btn-sm ${mode === 'flashcard' ? 'btn-primary' : ''}`}
            aria-pressed={mode === 'flashcard'}
            onClick={() => setMode('flashcard')}
          >
            Thẻ lật ôn nhanh
          </button>
        </div>
      </div>

      {speechNotice && <div className="notice notice-warn">{speechNotice}</div>}

      <div className="row-between">
        <div className="row" role="group" aria-label="Lọc trạng thái thuộc từ">
          {(['all', 'new', 'learning', 'mastered'] as const).map((key) => (
            <button
              key={key}
              type="button"
              className={`btn btn-sm ${filter === key ? 'btn-primary' : ''}`}
              aria-pressed={filter === key}
              onClick={() => setFilter(key)}
            >
              {key === 'all' ? `Tất cả (${levelWords.length})` : STATE_LABEL[key]}
            </button>
          ))}
        </div>

        <div className="page-meta" style={{ margin: 0 }}>
          Màu thanh điệu: <span className="t1">Thanh 1 (ā)</span> · <span className="t2">Thanh 2 (á)</span> ·{' '}
          <span className="t3">Thanh 3 (ǎ)</span> · <span className="t4">Thanh 4 (à)</span>
        </div>
      </div>

      {practiceWord && (
        <section className="band stack-md" aria-labelledby="hanzi-pad-title">
          <div className="row-between">
            <h2 id="hanzi-pad-title" style={{ margin: 0, fontSize: '1.05rem' }}>
              Tập viết chữ Hán trên ô Mễ tự cách (米字格):{' '}
              <span className="zh">{practiceWord.hanzi}</span> — {practiceWord.meaning}
            </h2>
            <button type="button" className="btn btn-sm" onClick={() => setPracticeWord(null)}>
              Đóng bảng viết
            </button>
          </div>
          <div className="row" style={{ alignItems: 'flex-start', gap: 18 }}>
            {Array.from(practiceWord.hanzi).slice(0, 2).map((ch, idx) => (
              <div key={`${practiceWord.id}-${idx}`} className="stack-sm">
                <div className="zh" style={{ fontSize: '1.2rem', fontWeight: 600 }}>
                  Chữ {idx + 1}: {ch}
                </div>
                <HanziPad character={ch} />
              </div>
            ))}
          </div>
        </section>
      )}

      {filtered.length === 0 ? (
        <div className="band">
          <p style={{ margin: 0 }}>Không có từ nào trong nhóm lọc này. Chọn “Tất cả” để xem toàn bộ từ vựng HSK {level}.</p>
        </div>
      ) : mode === 'table' ? (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Chữ Hán</th>
                <th>Phiên âm &amp; Từ loại</th>
                <th>Nghĩa &amp; Ví dụ</th>
                <th>Trạng thái</th>
                <th>Thực hành</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => {
                const st = store.vocabMastery[item.id] ?? 'new';
                return (
                  <tr key={item.id}>
                    <td className="hanzi-cell">{item.hanzi}</td>
                    <td>
                      {showPinyin ? (
                        <div>
                          <TonePinyin text={item.pinyin} />
                        </div>
                      ) : (
                        <div className="page-meta" style={{ margin: 0 }}>
                          Đã ẩn phiên âm
                        </div>
                      )}
                      <div className="page-meta" style={{ margin: '2px 0 0' }}>
                        {item.pos} · {item.topic}
                      </div>
                    </td>
                    <td>
                      <div>
                        <strong>{item.meaning}</strong>
                      </div>
                      <div className="zh" style={{ marginTop: 4 }}>
                        {item.exampleZh}
                      </div>
                      {showPinyin && (
                        <div style={{ fontSize: '0.86rem' }}>
                          <TonePinyin text={item.examplePy} />
                        </div>
                      )}
                      <div className="page-meta" style={{ margin: '2px 0 0' }}>
                        {item.exampleVi}
                      </div>
                    </td>
                    <td>
                      <label htmlFor={`mastery-${item.id}`} className="sr-only">
                        Mức độ thuộc từ {item.hanzi}
                      </label>
                      <select
                        id={`mastery-${item.id}`}
                        className="select"
                        value={st}
                        onChange={(e) => onSetMastery(item.id, e.target.value as MasteryState)}
                      >
                        <option value="new">Chưa thuộc</option>
                        <option value="learning">Đang ôn</option>
                        <option value="mastered">Đã thuộc</option>
                      </select>
                    </td>
                    <td>
                      <div className="row">
                        <button
                          type="button"
                          className="btn btn-sm"
                          aria-label={`Nghe phát âm ${item.hanzi}`}
                          onClick={() => playAudio(item.hanzi)}
                        >
                          <VolumeIcon size={14} /> Nghe
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() => setPracticeWord(item)}
                        >
                          Tập viết
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        currentCard && (
          <div className="flashcard-stage stack-md">
            <div className="row-between">
              <span className="page-meta" style={{ margin: 0 }}>
                Thẻ {cardIndex + 1}/{filtered.length} · {currentCard.topic}
              </span>
              <span className={`tag ${store.vocabMastery[currentCard.id] === 'mastered' ? 'tag-jade' : ''}`}>
                {STATE_LABEL[store.vocabMastery[currentCard.id] ?? 'new']}
              </span>
            </div>

            <div>
              <div className="flashcard-hanzi">{currentCard.hanzi}</div>
              {showPinyin && (
                <div style={{ fontSize: '1.15rem' }}>
                  <TonePinyin text={currentCard.pinyin} />
                </div>
              )}
            </div>

            {flipped ? (
              <div className="stack-sm" style={{ paddingTop: 12, borderTop: '1px solid var(--rule)' }}>
                <div>
                  <strong>{currentCard.meaning}</strong> ({currentCard.pos})
                </div>
                <div className="zh" style={{ fontSize: '1.12rem' }}>
                  {currentCard.exampleZh}
                </div>
                {showPinyin && <TonePinyin text={currentCard.examplePy} />}
                <div className="page-meta" style={{ margin: 0 }}>
                  {currentCard.exampleVi}
                </div>
              </div>
            ) : (
              <p className="page-meta" style={{ margin: 0 }}>
                Nhấn nút bên dưới hoặc phím Space để lật xem nghĩa và câu ví dụ.
              </p>
            )}

            <div className="row-between" style={{ paddingTop: 12, borderTop: '1px solid var(--rule)' }}>
              <div className="row">
                <button type="button" className="btn btn-primary" onClick={() => setFlipped((v) => !v)}>
                  {flipped ? 'Úp thẻ' : 'Lật xem nghĩa (Space)'}
                </button>
                <button type="button" className="btn" onClick={() => playAudio(`${currentCard.hanzi}。${currentCard.exampleZh}`)}>
                  <VolumeIcon size={15} /> Nghe (S)
                </button>
              </div>
              <div className="row">
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => {
                    onSetMastery(currentCard.id, 'learning');
                    setCardIndex((i) => (i + 1) % filtered.length);
                    setFlipped(false);
                  }}
                >
                  Cần ôn thêm (2)
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-jade"
                  onClick={() => {
                    onSetMastery(currentCard.id, 'mastered');
                    setCardIndex((i) => (i + 1) % filtered.length);
                    setFlipped(false);
                  }}
                >
                  Đã thuộc (3)
                </button>
              </div>
            </div>
          </div>
        )
      )}
    </div>
  );
}
