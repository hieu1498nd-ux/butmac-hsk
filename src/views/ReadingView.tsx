import { useEffect, useState } from 'react';
import { READING_PASSAGES } from '../data/reading';
import type { HskLevel, StudyStore } from '../types';
import { TonePinyin } from '../components/TonePinyin';
import { VolumeIcon } from '../components/Icons';
import { canSpeakZh, speakZh, stopSpeaking } from '../utils/speech';

interface ReadingViewProps {
  level: HskLevel;
  store: StudyStore;
  showPinyin: boolean;
  initialPassageId?: string;
  onContextChange?: (label: string, itemId?: string) => void;
  onMarkReadingDone: (id: string) => void;
}

export function ReadingView({
  level,
  store,
  showPinyin,
  initialPassageId,
  onContextChange,
  onMarkReadingDone,
}: ReadingViewProps) {
  const passages = READING_PASSAGES.filter((r) => r.level === level);
  const [selectedId, setSelectedId] = useState(
    (initialPassageId && passages.some((p) => p.id === initialPassageId)
      ? initialPassageId
      : passages[0]?.id) ?? ''
  );
  const [localPinyin, setLocalPinyin] = useState(showPinyin);
  const [showTranslation, setShowTranslation] = useState(false);
  const [rate, setRate] = useState(0.95);
  const [isPlaying, setIsPlaying] = useState(false);
  const [answers, setAnswers] = useState<Record<string, number>>({});

  useEffect(() => {
    const target =
      (initialPassageId && passages.some((p) => p.id === initialPassageId)
        ? initialPassageId
        : passages[0]?.id) ?? '';
    setSelectedId(target);
    setShowTranslation(false);
    setAnswers({});
    stopSpeaking();
    setIsPlaying(false);
  }, [level, initialPassageId]);

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  useEffect(() => {
    setLocalPinyin(showPinyin);
  }, [showPinyin]);

  const passage = passages.find((p) => p.id === selectedId) ?? passages[0];

  useEffect(() => {
    if (passage) onContextChange?.(`${passage.titleZh} — ${passage.titleVi}`, passage.id);
  }, [passage?.id]);

  if (!passage) return null;

  const fullZh = passage.sentences.map((s) => s.zh).join('');

  const handleSpeakAll = () => {
    if (isPlaying) {
      stopSpeaking();
      setIsPlaying(false);
      return;
    }
    if (!canSpeakZh()) return;
    setIsPlaying(true);
    speakZh(fullZh, rate, () => setIsPlaying(false));
  };

  return (
    <div className="stack-lg">
      <div className="page-head">
        <div>
          <h1>Đọc hiểu HSK {level}</h1>
          <p className="page-meta">
            Bật hoặc tắt phiên âm và bản dịch từng câu để luyện đọc trơn chữ Hán trước khi kiểm tra nghĩa.
          </p>
        </div>
      </div>

      <div className="passage-list" role="tablist" aria-label="Chọn bài đọc">
        {passages.map((p) => (
          <button
            key={p.id}
            type="button"
            role="tab"
            aria-selected={p.id === passage.id}
            className={`btn ${p.id === passage.id ? 'btn-primary' : ''}`}
            onClick={() => {
              stopSpeaking();
              setIsPlaying(false);
              setSelectedId(p.id);
              setAnswers({});
            }}
          >
            <span className="zh">{p.titleZh}</span>
            {store.readingDone[p.id] && <span>(Đã làm)</span>}
          </button>
        ))}
      </div>

      <div className="split-2">
        <article className="band stack-md">
          <div className="row-between">
            <div>
              <h2 className="zh" style={{ margin: 0, fontSize: '1.4rem' }}>
                {passage.titleZh}
              </h2>
              {localPinyin && (
                <div style={{ marginTop: 2 }}>
                  <TonePinyin text={passage.titlePy} />
                </div>
              )}
              <p className="page-meta" style={{ margin: '4px 0 0' }}>
                {passage.titleVi} · Chủ đề: {passage.topic}
              </p>
            </div>
          </div>

          <div className="row" style={{ paddingBottom: 10, borderBottom: '1px solid var(--rule)' }}>
            <button
              type="button"
              className="btn btn-sm"
              aria-pressed={localPinyin}
              onClick={() => setLocalPinyin((v) => !v)}
            >
              {localPinyin ? 'Ẩn phiên âm' : 'Hiện phiên âm'}
            </button>
            <button
              type="button"
              className="btn btn-sm"
              aria-pressed={showTranslation}
              onClick={() => setShowTranslation((v) => !v)}
            >
              {showTranslation ? 'Ẩn dịch từng câu' : 'Hiện dịch từng câu'}
            </button>
            <button
              type="button"
              className={`btn btn-sm ${isPlaying ? 'btn-primary' : ''}`}
              onClick={handleSpeakAll}
            >
              <VolumeIcon size={14} /> {isPlaying ? 'Dừng đọc' : 'Nghe cả bài'}
            </button>
            <label htmlFor="reading-rate" className="sr-only">
              Tốc độ đọc
            </label>
            <select
              id="reading-rate"
              className="select"
              value={rate}
              onChange={(e) => setRate(Number(e.target.value))}
            >
              <option value={0.75}>0.75x chậm</option>
              <option value={0.95}>1.0x chuẩn</option>
              <option value={1.15}>1.15x nhanh</option>
            </select>
          </div>

          <div>
            {passage.sentences.map((s, idx) => (
              <div key={idx} className="sentence-block">
                <div className="row-between" style={{ alignItems: 'flex-start' }}>
                  <p className="sentence-zh">{s.zh}</p>
                  <button
                    type="button"
                    className="btn btn-sm"
                    aria-label={`Nghe câu ${idx + 1}`}
                    onClick={() => speakZh(s.zh, rate)}
                  >
                    <VolumeIcon size={14} />
                  </button>
                </div>
                {localPinyin && (
                  <p className="sentence-py">
                    <TonePinyin text={s.py} />
                  </p>
                )}
                {showTranslation && <p className="sentence-vi">{s.vi}</p>}
              </div>
            ))}
          </div>
        </article>

        <aside className="stack-md">
          <section className="band stack-sm">
            <h3 style={{ margin: 0, fontSize: '1.02rem' }}>Từ mới trọng tâm</h3>
            <ul className="check-list">
              {passage.keyWords.map((kw) => (
                <li key={kw.hanzi} className="check-row">
                  <div>
                    <span className="zh" style={{ fontSize: '1.15rem', fontWeight: 600 }}>
                      {kw.hanzi}
                    </span>{' '}
                    <TonePinyin text={kw.pinyin} />
                    <div className="page-meta" style={{ margin: 0 }}>
                      {kw.meaning}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm"
                    aria-label={`Nghe từ ${kw.hanzi}`}
                    onClick={() => speakZh(kw.hanzi, 0.9)}
                  >
                    <VolumeIcon size={14} />
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <section className="band stack-md">
            <h3 style={{ margin: 0, fontSize: '1.02rem' }}>Câu hỏi đọc hiểu</h3>
            {passage.questions.map((q, qIdx) => {
              const picked = answers[q.id];
              const isAnswered = picked !== undefined;
              const ok = picked === q.answerIndex;
              return (
                <div key={q.id} className="stack-sm">
                  <div>
                    <strong className="zh">
                      {qIdx + 1}. {q.promptZh}
                    </strong>
                    {showTranslation && (
                      <div className="page-meta" style={{ margin: '2px 0 0' }}>
                        {q.promptVi}
                      </div>
                    )}
                  </div>
                  <div className="option-list">
                    {q.options.map((opt, idx) => {
                      let cls = 'option-btn';
                      if (isAnswered && idx === q.answerIndex) cls += ' is-correct';
                      else if (isAnswered && idx === picked) cls += ' is-wrong';
                      return (
                        <button
                          key={idx}
                          type="button"
                          className={cls}
                          aria-pressed={picked === idx}
                          onClick={() => {
                            const next = { ...answers, [q.id]: idx };
                            setAnswers(next);
                            const allCorrect = passage.questions.every(
                              (item) => next[item.id] === item.answerIndex
                            );
                            if (allCorrect) onMarkReadingDone(passage.id);
                          }}
                        >
                          <span>{String.fromCharCode(65 + idx)}.</span>
                          <span className="zh">{opt}</span>
                        </button>
                      );
                    })}
                  </div>
                  {isAnswered && (
                    <div className={ok ? 'notice notice-ok' : 'notice notice-err'}>
                      <strong>{ok ? 'Đúng.' : 'Chưa đúng.'}</strong> {q.explanation}
                    </div>
                  )}
                </div>
              );
            })}
          </section>
        </aside>
      </div>
    </div>
  );
}
