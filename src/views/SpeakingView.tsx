import { useEffect, useRef, useState } from 'react';
import { getMergedSpeaking } from '../services/cms';
import type { HskLevel, SpeechSpeed, StudyStore, VoiceGender } from '../types';
import { TonePinyin } from '../components/TonePinyin';
import { MicIcon, VolumeIcon } from '../components/Icons';
import { analyzeSpeakingPronunciation, scoreChineseSimilarity } from '../utils/chinese';
import {
  canRecognizeZh,
  canSpeakZh,
  speakZh,
  startZhRecognition,
  stopSpeaking,
} from '../utils/speech';

interface SpeakingViewProps {
  level: HskLevel;
  store: StudyStore;
  showPinyin: boolean;
  voiceGender?: VoiceGender;
  speechRate?: SpeechSpeed;
  onRecordSpeakingScore: (promptId: string, accuracy: number) => void;
}

const KIND_LABELS: Record<string, string> = {
  repeat: 'Nghe & Nhắc lại',
  'read-aloud': 'Đọc to diễn cảm',
  answer: 'Nghe hỏi & Trả lời',
  'listening-dialogue': 'Nghe hội thoại HSK 3.0',
};

export function SpeakingView({
  level,
  store,
  showPinyin,
  voiceGender = 'female',
  speechRate = 1,
  onRecordSpeakingScore,
}: SpeakingViewProps) {
  const prompts = getMergedSpeaking(level);
  const [selectedId, setSelectedId] = useState(prompts[0]?.id ?? '');
  const [rate, setRate] = useState<number>(speechRate);
  const [gender, setGender] = useState<VoiceGender>(voiceGender);
  const [textSize, setTextSize] = useState<'md' | 'lg' | 'xl'>('lg');
  const [recording, setRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [speechError, setSpeechError] = useState('');
  const [showRef, setShowRef] = useState(false);
  const recRef = useRef<{ stop: () => void } | null>(null);

  useEffect(() => {
    setSelectedId(prompts[0]?.id ?? '');
    setTranscript('');
    setSpeechError('');
    setShowRef(false);
    recRef.current?.stop();
    setRecording(false);
    stopSpeaking();
  }, [level]);

  const prompt = prompts.find((p) => p.id === selectedId) ?? prompts[0];
  if (!prompt) return null;

  const speechApiReady = canRecognizeZh();
  const similarity = scoreChineseSimilarity(transcript, prompt.referenceZh);
  const pronunciation = analyzeSpeakingPronunciation(
    transcript,
    prompt.referenceZh,
    prompt.referencePy
  );

  const toggleRecording = () => {
    if (recording) {
      recRef.current?.stop();
      setRecording(false);
      if (transcript.trim()) {
        onRecordSpeakingScore(prompt.id, similarity.percent);
      }
      return;
    }

    setSpeechError('');
    const rec = startZhRecognition({
      onTranscript: (text) => {
        setTranscript(text);
        const s = scoreChineseSimilarity(text, prompt.referenceZh);
        if (s.percent > 0) onRecordSpeakingScore(prompt.id, s.percent);
      },
      onError: (reason) => {
        setSpeechError(
          `Không nhận được giọng nói (${reason}). Kiểm tra quyền micro của trình duyệt hoặc gõ câu trả lời vào ô bên dưới để tự đối chiếu.`
        );
        setRecording(false);
      },
      onEnd: () => setRecording(false),
    });

    if (!rec) {
      setSpeechError(
        'Trình duyệt hiện tại chưa hỗ trợ thu âm trực tiếp (khuyên dùng Chrome hoặc Edge). Bạn vẫn có thể nghe mẫu và gõ câu trả lời để tự đối chiếu.'
      );
      return;
    }

    recRef.current = rec;
    setRecording(true);
  };

  const bestScore = store.speakingDone[prompt.id];

  return (
    <div className="stack-lg">
      <div className="page-head">
        <div>
          <h1>Nghe &amp; Nói chuẩn HSK / HSKK — Cấp độ HSK {level}</h1>
          <p className="page-meta">
            Câu đọc hiển thị cỡ chữ lớn, nổi bật kèm phiên âm màu thanh điệu giúp bạn dễ nhìn, dễ đọc to và luyện phát âm chính xác.
          </p>
        </div>
        <div className="row" role="group" aria-label="Điều chỉnh cỡ chữ câu đọc">
          <span className="page-meta" style={{ margin: 0 }}>
            Cỡ chữ câu đọc:
          </span>
          {(
            [
              { id: 'md', label: 'Vừa' },
              { id: 'lg', label: 'To' },
              { id: 'xl', label: 'Rất to' },
            ] as const
          ).map((sz) => (
            <button
              key={sz.id}
              type="button"
              className={`btn btn-sm ${textSize === sz.id ? 'btn-primary' : ''}`}
              aria-pressed={textSize === sz.id}
              onClick={() => setTextSize(sz.id)}
            >
              {sz.label}
            </button>
          ))}
        </div>
      </div>

      <div className="passage-list" role="tablist" aria-label="Chọn bài luyện nghe nói">
        {prompts.map((p) => (
          <button
            key={p.id}
            type="button"
            role="tab"
            aria-selected={p.id === prompt.id}
            className={`btn ${p.id === prompt.id ? 'btn-primary' : ''}`}
            onClick={() => {
              recRef.current?.stop();
              setRecording(false);
              setSelectedId(p.id);
              setTranscript('');
              setSpeechError('');
              setShowRef(false);
            }}
          >
            {p.title}
            {store.speakingDone[p.id] !== undefined && ` (${store.speakingDone[p.id]}%)`}
          </button>
        ))}
      </div>

      {/* Prominent full-width reading & listening spotlight card */}
      <section
        className={`speaking-spotlight size-${textSize}`}
        aria-label="Khung câu đọc nổi bật"
      >
        <div className="row-between">
          <div className="row">
            <span className="tag tag-seal">{KIND_LABELS[prompt.kind] ?? 'Luyện Nghe & Nói'}</span>
            {prompt.lessonRef && <span className="tag tag-slate">{prompt.lessonRef}</span>}
          </div>
          <span className="tag">
            Chuẩn bị {prompt.prepSeconds}s · Nói {prompt.speakSeconds}s
          </span>
        </div>

        <p className="speaking-spotlight-zh zh">{prompt.audioZh}</p>

        {showPinyin && (
          <div className="speaking-spotlight-py">
            <TonePinyin text={prompt.audioPy} />
          </div>
        )}

        <p className="speaking-spotlight-vi">{prompt.promptVi}</p>

        <div className="row" style={{ paddingTop: 12, borderTop: '1px solid var(--rule)' }}>
          <button
            type="button"
            className="btn btn-primary"
            disabled={!canSpeakZh()}
            onClick={() => speakZh(prompt.audioZh, { rate, gender })}
          >
            <VolumeIcon size={17} /> Nghe câu đọc mẫu
          </button>
          <button
            type="button"
            className="btn"
            disabled={!canSpeakZh()}
            onClick={() => speakZh(prompt.audioZh, { rate: 0.75, gender })}
          >
            <VolumeIcon size={16} /> Nghe chậm (0.75x)
          </button>
          <label htmlFor="speak-rate" className="sr-only">
            Tốc độ đọc mẫu
          </label>
          <select
            id="speak-rate"
            className="select"
            value={rate}
            onChange={(e) => setRate(Number(e.target.value))}
          >
            <option value={0.75}>0.75x chậm</option>
            <option value={1}>1.0x chuẩn</option>
            <option value={1.25}>1.25x nhanh</option>
          </select>
          <select
            aria-label="Giọng đọc mẫu"
            className="select"
            value={gender}
            onChange={(e) => setGender(e.target.value as VoiceGender)}
          >
            <option value="female">Giọng Nữ</option>
            <option value="male">Giọng Nam</option>
          </select>
          <button
            type="button"
            className={`btn ${recording ? 'btn-primary' : 'btn-jade'}`}
            onClick={toggleRecording}
          >
            <MicIcon size={17} /> {recording ? 'Dừng thu âm' : 'Bắt đầu nói (zh-CN)'}
          </button>
          <button
            type="button"
            className="btn"
            aria-pressed={showRef}
            onClick={() => setShowRef((v) => !v)}
          >
            {showRef ? 'Ẩn câu mẫu trả lời' : 'Xem gợi ý trả lời chuẩn'}
          </button>
        </div>
      </section>

      <div className="split-2">
        <section className="band stack-md">
          <div>
            <h2 style={{ margin: 0, fontSize: '1.1rem' }}>{prompt.title}</h2>
            <p className="page-meta" style={{ marginTop: 4 }}>
              {prompt.instruction}
            </p>
          </div>

          {!speechApiReady && (
            <div className="notice notice-warn">
              Trình duyệt hiện tại chưa hỗ trợ thu âm tự động. Bạn vẫn có thể nghe câu mẫu và gõ nội dung vừa đọc vào ô bên dưới để chấm độ chính xác từng chữ.
            </div>
          )}
          {speechError && <div className="notice notice-err">{speechError}</div>}

          <div className="field">
            <label htmlFor="speaking-transcript">
              Nội dung nhận diện từ giọng nói (hoặc tự nhập để đối chiếu)
            </label>
            <textarea
              id="speaking-transcript"
              className="writing-textarea"
              style={{ minHeight: 120, fontSize: '1.25rem' }}
              value={transcript}
              onChange={(e) => {
                setTranscript(e.target.value);
                const s = scoreChineseSimilarity(e.target.value, prompt.referenceZh);
                if (s.percent > 0) onRecordSpeakingScore(prompt.id, s.percent);
              }}
              placeholder="Bấm 'Bắt đầu nói' để trình duyệt ghi lại tiếng Trung của bạn..."
            />
          </div>
        </section>

        <aside className="stack-md">
          <section className="band stack-sm">
            <h3 style={{ margin: 0, fontSize: '1.02rem' }}>Chấm điểm phát âm & Thanh điệu</h3>
            <p className="page-meta" style={{ margin: 0 }}>
              Hệ thống đối chiếu từng chữ Hán bạn đọc với câu mẫu để chỉ ra âm tiết cần luyện thêm.
            </p>
            <dl className="spec-grid">
              <div>
                <dt>Độ chính xác lần này</dt>
                <dd>{pronunciation.percent}%</dd>
              </div>
              <div>
                <dt>Số chữ Hán khớp</dt>
                <dd>
                  {similarity.matchedChars}/{similarity.totalChars} chữ
                </dd>
              </div>
              <div>
                <dt>Điểm cao nhất</dt>
                <dd>{bestScore !== undefined ? `${bestScore}%` : 'Chưa có'}</dd>
              </div>
            </dl>
            {transcript.trim() && (
              <div className="stack-xs" style={{ marginTop: 6 }}>
                <div className="pronunciation-tokens">
                  {pronunciation.tokens.map((tk, i) => (
                    <span
                      key={i}
                      className={`pron-token ${tk.status === 'match' ? 'is-ok' : 'is-miss'}`}
                      title={
                        tk.status === 'match'
                          ? `Phát âm khớp (${tk.pinyin})`
                          : `Chưa khớp (${tk.pinyin}) — cần đọc rõ lại`
                      }
                    >
                      {tk.char}
                    </span>
                  ))}
                </div>
                {pronunciation.feedbackTips.map((tip, i) => (
                  <p key={i} className="muted small" style={{ margin: 0 }}>
                    • {tip}
                  </p>
                ))}
              </div>
            )}
          </section>

          {showRef && (
            <section className="band stack-sm speaking-ref-box">
              <div className="row-between">
                <h3 style={{ margin: 0, fontSize: '1.04rem' }}>Câu trả lời tham khảo chuẩn</h3>
                <button
                  type="button"
                  className="btn btn-sm btn-primary"
                  onClick={() => speakZh(prompt.referenceZh, { rate, gender })}
                >
                  <VolumeIcon size={14} /> Nghe mẫu
                </button>
              </div>
              <div className="zh speaking-ref-zh">{prompt.referenceZh}</div>
              {showPinyin && (
                <div style={{ fontSize: '1.08rem' }}>
                  <TonePinyin text={prompt.referencePy} />
                </div>
              )}
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}
