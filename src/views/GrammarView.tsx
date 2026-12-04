import { useEffect, useState } from 'react';
import { GRAMMAR_BANK } from '../data/grammar';
import type { HskLevel, StudyStore } from '../types';
import { TonePinyin } from '../components/TonePinyin';
import { VolumeIcon } from '../components/Icons';
import { speakZh, stopSpeaking } from '../utils/speech';

interface GrammarViewProps {
  level: HskLevel;
  store: StudyStore;
  showPinyin: boolean;
  onContextChange?: (label: string, itemId?: string) => void;
  onMarkGrammarDone: (id: string) => void;
}

export function GrammarView({
  level,
  store,
  showPinyin,
  onContextChange,
  onMarkGrammarDone,
}: GrammarViewProps) {
  const items = GRAMMAR_BANK.filter((g) => g.level === level);
  const [answers, setAnswers] = useState<Record<string, number>>({});

  useEffect(() => {
    const done = items.filter((g) => store.grammarDone[g.id]).length;
    onContextChange?.(`Ngữ pháp HSK ${level} (${done}/${items.length} mẫu đã hoàn thành)`);
  }, [level, items.length, store.grammarDone]);

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  return (
    <div className="stack-lg">
      <div className="page-head">
        <div>
          <h1>Ngữ pháp &amp; Mẫu câu chuẩn HSK {level}</h1>
          <p className="page-meta">
            Mỗi điểm ngữ pháp gồm công thức, ví dụ có phiên âm màu thanh điệu, lỗi thường gặp và câu kiểm tra nhanh.
          </p>
        </div>
      </div>

      <div className="stack-lg">
        {items.map((item, idx) => {
          const picked = answers[item.id];
          const isAnswered = picked !== undefined;
          const isCorrect = picked === item.quiz.answerIndex;
          const isDone = !!store.grammarDone[item.id];

          return (
            <article key={item.id} className="band stack-md">
              <div className="row-between">
                <div>
                  <h2 style={{ margin: 0, fontSize: '1.12rem' }}>
                    {idx + 1}. {item.title}
                  </h2>
                  <p style={{ margin: '4px 0 0', fontWeight: 600, color: 'var(--seal)' }}>
                    {item.pattern}
                  </p>
                </div>
                {isDone && <span className="tag tag-jade">Đã hoàn thành</span>}
              </div>

              <p style={{ margin: 0 }}>{item.explanation}</p>

              <div className="stack-sm">
                <strong>Ví dụ chuẩn:</strong>
                {item.examples.map((ex, i) => (
                  <div key={i} className="sentence-block">
                    <div className="row-between">
                      <p className="sentence-zh" style={{ fontSize: '1.12rem' }}>
                        {ex.zh}
                      </p>
                      <button
                        type="button"
                        className="btn btn-sm"
                        aria-label={`Nghe câu ví dụ ${i + 1}`}
                        onClick={() => speakZh(ex.zh, 0.9)}
                      >
                        <VolumeIcon size={14} /> Nghe
                      </button>
                    </div>
                    {showPinyin && (
                      <p className="sentence-py">
                        <TonePinyin text={ex.py} />
                      </p>
                    )}
                    <p className="sentence-vi">{ex.vi}</p>
                  </div>
                ))}
              </div>

              <div className="notice notice-warn">
                <div>
                  <strong>Lỗi hay gặp:</strong>{' '}
                  <span className="zh" style={{ textDecoration: 'line-through' }}>
                    {item.commonMistake.wrong}
                  </span>{' '}
                  → <strong className="zh">{item.commonMistake.right}</strong>
                </div>
                <div style={{ marginTop: 4 }}>{item.commonMistake.note}</div>
              </div>

              <div className="stack-sm" style={{ paddingTop: 10, borderTop: '1px solid var(--rule)' }}>
                <strong>Kiểm tra nhanh: {item.quiz.prompt}</strong>
                <div className="option-list">
                  {item.quiz.options.map((opt, optIdx) => {
                    let cls = 'option-btn';
                    if (isAnswered && optIdx === item.quiz.answerIndex) cls += ' is-correct';
                    else if (isAnswered && optIdx === picked) cls += ' is-wrong';
                    return (
                      <button
                        key={optIdx}
                        type="button"
                        className={cls}
                        aria-pressed={picked === optIdx}
                        onClick={() => {
                          setAnswers((prev) => ({ ...prev, [item.id]: optIdx }));
                          if (optIdx === item.quiz.answerIndex) onMarkGrammarDone(item.id);
                        }}
                      >
                        <span>{String.fromCharCode(65 + optIdx)}.</span>
                        <span className="zh">{opt}</span>
                      </button>
                    );
                  })}
                </div>
                {isAnswered && (
                  <div className={isCorrect ? 'notice notice-ok' : 'notice notice-err'}>
                    <strong>{isCorrect ? 'Chính xác.' : 'Chưa đúng.'}</strong> {item.quiz.explanation}
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
