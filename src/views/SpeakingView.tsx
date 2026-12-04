import { useEffect, useRef, useState } from 'react';
import { SPEAKING_PROMPTS } from '../data/speaking';
import type { HskLevel, StudyStore } from '../types';
import { TonePinyin } from '../components/TonePinyin';
import { MicIcon, VolumeIcon } from '../components/Icons';
import { scoreChineseSimilarity } from '../utils/chinese';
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
  initialPromptId?: string;
  onContextChange?: (label: string, itemId?: string) => void;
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
  initialPromptId,
  onContextChange,
  onRecordSpeakingScore,
}: SpeakingViewProps) {
  const prompts = SPEAKING_PROMPTS.filter((p) => p.level === level);
  const [selectedId, setSelectedId] = useState(
    (initialPromptId && prompts.some((p) => p.id === initialPromptId)
      ? initialPromptId
      : prompts[0]?.id) ?? ''
  );
  const [rate, setRate] = useState(0.9);
  const [textSize, setTextSize] = useState<'md' | 'lg' | 'xl'>('lg');
  const [recording, setRecording] = useState(false);
  const [playingTarget, setPlayingTarget] = useState<'prompt' | 'ref' | null>(null);
  const [audioError, setAudioError] = useState('');
  const [transcript, setTranscript] = useState('');
  const [speechError, setSpeechError] = useState('');
  const [showRef, setShowRef] = useState(false);
  const recRef = useRef<{ stop: () => void } | null>(null);

  useEffect(() => {
    const target =
      (initialPromptId && prompts.some((p) => p.id === initialPromptId)
        ? initialPromptId
        : prompts[0]?.id) ?? '';
    setSelectedId(target);
    setTranscript('');
    setSpeechError('');
    setAudioError('');
    setShowRef(false);
    recRef.current?.stop();
    setRecording(false);
    stopSpeaking();
    setPlayingTarget(null);
  }, [level, initialPromptId]);

  useEffect(() => {
    return () => {
      recRef.current?.stop();
      stopSpeaking();
    };
  }, []);

  const prompt = prompts.find((p) => p.id === selectedId) ?? prompts[0];

  useEffect(() => {
    if (prompt) onContextChange?.(prompt.title, prompt.id);
  }, [prompt?.id]);

  if (!prompt) return null;

  const speechApiReady = canRecognizeZh();
  const similarity = scoreChineseSimilarity(transcript, prompt.referenceZh);

  const playSegment = (text: string, customRate: number, target: 'prompt' | 'ref') => {
    if (playingTarget === target) {
      stopSpeaking();
      setPlayingTarget(null);
      return;
    }
    if (!canSpeakZh()) {
      setAudioError('Trình duyệt hiện tại không hỗ trợ phát giọng đọc tiếng Trung (Web SpeechSynthesis).');
      return;
    }
    // Stop mic recognition before speaking so audio output is not muted by mic capture
    if (recording) {
      recRef.current?.stop();
      setRecording(false);
    }
    setAudioError('');
    setPlayingTarget(target);
    const ok = speakZh(text, {
      rate: customRate,
      onEnd: () => setPlayingTarget(null),
      onError: (reason) => {
        setPlayingTarget(null);
        setAudioError(
          `Không phát được đoạn đọc tiếng Trung (${reason}). Hãy kiểm tra loa thiết bị hoặc cài gói giọng đọc Chinese (zh-CN) trên Windows/Chrome.`
        );
      },
    });
    if (!ok) {
      setPlayingTarget(null);
      setAudioError('Không có nội dung đoạn văn để phát âm thanh.');
    }
  };

  const toggleRecording = () => {
    if (recording) {
      recRef.current?.stop();
      setRecording(false);
      if (transcript.trim()) {
        onRecordSpeakingScore(prompt.id, similarity.percent);
      }
      return;
    }

    stopSpeaking();
    setPlayingTarget(null);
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
        'Trình duyệt này không hỗ trợ Web Speech Recognition (khuyên dùng Chrome hoặc Edge). Bạn vẫn có thể nghe mẫu và tự gõ câu trả lời để đối chiếu.'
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
            Nghe trước trọn đoạn văn tiếng Trung theo từng câu rõ ràng, điều chỉnh tốc độ và thu âm đối chiếu độ khớp chữ Hán.
          </p>
        </div>
        <div className="row" role="group" aria-label="Điều chỉnh cỡ chữ câu đọc">
          <span className="page-meta" style={{ margin: 0 }}>
            Cỡ chữ:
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
              stopSpeaking();
              setPlayingTarget(null);
              setRecording(false);
              setSelectedId(p.id);
              setTranscript('');
              setSpeechError('');
              setAudioError('');
              setShowRef(false);
            }}
          >
            {p.title}
            {store.speakingDone[p.id] !== undefined && ` (${store.speakingDone[p.id]}%)`}
          </button>
        ))}
      </div>

      {/* Prominent full-width reading & listening spotlight */}
      <section
        className={`speaking-spotlight size-${textSize}`}
        aria-label="Khung đoạn văn nghe và đọc nổi bật"
      >
        <div className="row-between">
          <div className="row">
            <span className="tag tag-seal">{KIND_LABELS[prompt.kind] ?? 'Luyện Nghe & Nói'}</span>
            {prompt.lessonRef && <span className="tag tag-slate">{prompt.lessonRef}</span>}
            {playingTarget === 'prompt' && <span className="tag tag-jade">Đang phát đoạn mẫu…</span>}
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

        {audioError && <div className="notice notice-err">{audioError}</div>}

        <div className="row" style={{ paddingTop: 12, borderTop: '1px solid var(--rule)' }}>
          <button
            type="button"
            className="btn btn-primary"
            disabled={!canSpeakZh()}
            onClick={() => playSegment(prompt.audioZh, rate, 'prompt')}
          >
            <VolumeIcon size={17} />{' '}
            {playingTarget === 'prompt' ? 'Dừng phát đoạn mẫu' : 'Nghe trước đoạn văn mẫu'}
          </button>
          <button
            type="button"
            className="btn"
            disabled={!canSpeakZh()}
            onClick={() => playSegment(prompt.audioZh, 0.72, 'prompt')}
          >
            <VolumeIcon size={16} /> Nghe chậm (0.72x)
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
            <option value={0.9}>0.9x rõ ràng</option>
            <option value={1.0}>1.0x chuẩn thi</option>
            <option value={1.12}>1.12x nhanh</option>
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
              Trình duyệt hiện tại không có API nhận diện giọng nói. Bạn vẫn có thể nghe đoạn mẫu và tự gõ câu trả lời vào ô bên dưới để chấm độ khớp chữ Hán.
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
            <h3 style={{ margin: 0, fontSize: '1.02rem' }}>Đánh giá độ khớp câu mẫu</h3>
            <p className="page-meta" style={{ margin: 0 }}>
              Chỉ số so khớp đếm số chữ Hán trùng với câu tham khảo để phản hồi tức thì tốc độ và độ đầy đủ ý.
            </p>
            <dl className="spec-grid">
              <div>
                <dt>Khớp lần này</dt>
                <dd>{similarity.percent}%</dd>
              </div>
              <div>
                <dt>Số chữ Hán trùng</dt>
                <dd>
                  {similarity.matchedChars}/{similarity.totalChars} chữ
                </dd>
              </div>
              <div>
                <dt>Mức tốt nhất đã lưu</dt>
                <dd>{bestScore !== undefined ? `${bestScore}%` : 'Chưa có'}</dd>
              </div>
            </dl>
          </section>

          {showRef && (
            <section className="band stack-sm speaking-ref-box">
              <div className="row-between">
                <h3 style={{ margin: 0, fontSize: '1.04rem' }}>Câu trả lời tham khảo chuẩn</h3>
                <button
                  type="button"
                  className="btn btn-sm btn-primary"
                  onClick={() => playSegment(prompt.referenceZh, rate, 'ref')}
                >
                  <VolumeIcon size={14} />{' '}
                  {playingTarget === 'ref' ? 'Dừng phát' : 'Nghe mẫu'}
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
