import { useEffect, useState } from 'react';
import { getMergedReading } from '../services/cms';
import type { HskLevel, SpeechSpeed, StudyStore, VoiceGender } from '../types';
import { TonePinyin } from '../components/TonePinyin';
import { VolumeIcon } from '../components/Icons';
import { canSpeakZh, speakZh, stopSpeaking } from '../utils/speech';

interface ReadingViewProps {
  level: HskLevel;
  store: StudyStore;
  showPinyin: boolean;
  voiceGender?: VoiceGender;
  speechRate?: SpeechSpeed;
  onMarkReadingDone: (id: string) => void;
}

export function ReadingView({
  level,
  store,
  showPinyin,
  voiceGender = 'female',
  speechRate = 1,
  onMarkReadingDone,
}: ReadingViewProps) {
  const passages = getMergedReading(level);
  const [selectedId, setSelectedId] = useState(passages[0]?.id ?? '');
  const [localPinyin, setLocalPinyin] = useState(showPinyin);
  const [showTranslation, setShowTranslation] = useState(false);
  const [rate, setRate] = useState<number>(speechRate);
  const [gender, setGender] = useState<VoiceGender>(voiceGender);
  const [lookupChar, setLookupChar] = useState<{
    char: string;
    hanzi: string;
    pinyin: string;
    meaning: string;
  } | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [answers, setAnswers] = useState<Record<string, number>>({});

  useEffect(() => {
    setSelectedId(passages[0]?.id ?? '');
    setShowTranslation(false);
    setAnswers({});
    stopSpeaking();
    setIsPlaying(false);
  }, [level]);

  useEffect(() => {
    setLocalPinyin(showPinyin);
  }, [showPinyin]);

  const passage = passages.find((p) => p.id === selectedId) ?? passages[0];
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
    speakZh(fullZh, { rate, gender, onEnd: () => setIsPlaying(false) });
  };

  const handleLookupChar = (ch: string) => {
    if (!/[\u4e00-\u9fff]/.test(ch)) return;
    const matchedKw = passage.keyWords.find((kw) => kw.hanzi.includes(ch));
    if (matchedKw) {
      setLookupChar({
        char: ch,
        hanzi: matchedKw.hanzi,
        pinyin: matchedKw.pinyin,
        meaning: matchedKw.meaning,
      });
    } else {
      setLookupChar({
        char: ch,
        hanzi: ch,
        pinyin: 'Bấm nghe để luyện phát âm',
        meaning: 'Từ xuất hiện trong đoạn đọc — bấm nút Nghe để kiểm tra âm đọc.',
      });
    }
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
              <option value={1}>1.0x chuẩn</option>
              <option value={1.25}>1.25x nhanh</option>
            </select>
            <select
              aria-label="Giọng đọc"
              className="select"
              value={gender}
              onChange={(e) => setGender(e.target.value as VoiceGender)}
            >
              <option value="female">Giọng Nữ</option>
              <option value="male">Giọng Nam</option>
            </select>
          </div>

          {lookupChar && (
            <div className="lookup-popover" role="status">
              <div className="row-between">
                <div>
                  <span className="zh" style={{ fontSize: '1.3rem', fontWeight: 700 }}>
                    {lookupChar.hanzi}
                  </span>{' '}
                  <span className="muted small">({lookupChar.pinyin})</span>
                </div>
                <div className="row" style={{ gap: 6 }}>
                  <button
                    type="button"
                    className="btn btn-sm btn-primary"
                    onClick={() => speakZh(lookupChar.hanzi, { rate, gender })}
                  >
                    <VolumeIcon size={13} /> Nghe
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => setLookupChar(null)}
                  >
                    ✕
                  </button>
                </div>
              </div>
              <p className="small" style={{ margin: '4px 0 0' }}>
                {lookupChar.meaning}
              </p>
            </div>
          )}

          <div>
            {passage.sentences.map((s, idx) => (
              <div key={idx} className="sentence-block">
                <div className="row-between" style={{ alignItems: 'flex-start' }}>
                  <p className="sentence-zh" title="Bấm vào chữ Hán để tra nhanh">
                    {Array.from(s.zh).map((ch, ci) =>
                      /[\u4e00-\u9fff]/.test(ch) ? (
                        <button
                          key={ci}
                          type="button"
                          className="hanzi-lookup-btn"
                          onClick={() => handleLookupChar(ch)}
                        >
                          {ch}
                        </button>
                      ) : (
                        <span key={ci}>{ch}</span>
                      )
                    )}
                  </p>
                  <button
                    type="button"
                    className="btn btn-sm"
                    aria-label={`Nghe câu ${idx + 1}`}
                    onClick={() => speakZh(s.zh, { rate, gender })}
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
