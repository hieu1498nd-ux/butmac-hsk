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
  onRecordSpeakingScore: (promptId: string, accuracy: number) => void;
}

export function SpeakingView({
  level,
  store,
  showPinyin,
  onRecordSpeakingScore,
}: SpeakingViewProps) {
  const prompts = SPEAKING_PROMPTS.filter((p) => p.level === level);
  const [selectedId, setSelectedId] = useState(prompts[0]?.id ?? '');
  const [rate, setRate] = useState(0.95);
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
          <h1>Nghe &amp; Nói chuẩn HSKK — Cấp độ HSK {level}</h1>
          <p className="page-meta">
            Nghe câu mẫu bằng giọng đọc tiếng Trung phổ thông, thu âm bằng micro trình duyệt và so khớp độ chính xác theo từng chữ Hán.
          </p>
        </div>
      </div>

      <div className="passage-list" role="tablist" aria-label="Chọn bài luyện nói">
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

      <div className="split-2">
        <section className="band stack-md">
          <div className="row-between">
            <h2 style={{ margin: 0, fontSize: '1.12rem' }}>{prompt.title}</h2>
            <span className="tag">
              Chuẩn bị {prompt.prepSeconds}s · Nói {prompt.speakSeconds}s
            </span>
          </div>

          <p className="page-meta" style={{ margin: 0 }}>
            {prompt.instruction}
          </p>

          <div className="row">
            <button
              type="button"
              className="btn btn-primary"
              disabled={!canSpeakZh()}
              onClick={() => speakZh(prompt.audioZh, rate)}
            >
              <VolumeIcon size={16} /> Nghe đề bài / câu mẫu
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
              <option value={0.95}>1.0x chuẩn</option>
              <option value={1.1}>1.1x nhanh</option>
            </select>
          </div>

          <div className="stack-sm" style={{ paddingTop: 10, borderTop: '1px solid var(--rule)' }}>
            <div className="zh" style={{ fontSize: '1.2rem' }}>
              {prompt.audioZh}
            </div>
            {showPinyin && <TonePinyin text={prompt.audioPy} />}
            <div className="page-meta" style={{ margin: 0 }}>
              {prompt.promptVi}
            </div>
          </div>

          <div className="row" style={{ paddingTop: 10, borderTop: '1px solid var(--rule)' }}>
            <button
              type="button"
              className={`btn ${recording ? 'btn-primary' : 'btn-jade'}`}
              onClick={toggleRecording}
            >
              <MicIcon size={16} /> {recording ? 'Dừng thu âm' : 'Bắt đầu nói (zh-CN)'}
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

          {!speechApiReady && (
            <div className="notice notice-warn">
              Trình duyệt hiện tại không có API nhận diện giọng nói. Bạn vẫn có thể gõ nội dung vừa nói vào ô bên dưới để chấm độ khớp chữ Hán.
            </div>
          )}
          {speechError && <div className="notice notice-err">{speechError}</div>}

          <div className="field">
            <label htmlFor="speaking-transcript">Nội dung nhận diện từ giọng nói (hoặc tự nhập để đối chiếu)</label>
            <textarea
              id="speaking-transcript"
              className="writing-textarea"
              style={{ minHeight: 110 }}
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
              Chỉ số so khớp đếm số chữ Hán trùng với câu tham khảo (không chấm thanh điệu vật lý nếu không có máy chấm âm thanh chuyên dụng).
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
            <section className="band stack-sm">
              <div className="row-between">
                <h3 style={{ margin: 0, fontSize: '1.02rem' }}>Câu trả lời tham khảo</h3>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => speakZh(prompt.referenceZh, rate)}
                >
                  <VolumeIcon size={14} /> Nghe mẫu
                </button>
              </div>
              <div className="zh" style={{ fontSize: '1.15rem' }}>
                {prompt.referenceZh}
              </div>
              {showPinyin && <TonePinyin text={prompt.referencePy} />}
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}
