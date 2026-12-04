export function canSpeakZh(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

let activeSessionId = 0;
let pendingTimer: number | null = null;
const activeUtterances = new Set<SpeechSynthesisUtterance>();
let voicesPrimed = false;

/** Prime browser voice list once so Chrome/Edge resolves zh-CN voices reliably. */
function primeVoices(): void {
  if (!canSpeakZh() || voicesPrimed) return;
  voicesPrimed = true;
  window.speechSynthesis.getVoices();
  window.speechSynthesis.addEventListener?.('voiceschanged', () => {
    window.speechSynthesis.getVoices();
  });
}

function pickZhVoice(): SpeechSynthesisVoice | null {
  if (!canSpeakZh()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  return (
    voices.find((v) => v.lang.toLowerCase() === 'zh-cn' && v.localService) ??
    voices.find((v) => v.lang.toLowerCase() === 'zh-cn') ??
    voices.find((v) => v.lang.toLowerCase().replace('_', '-') === 'zh-hans') ??
    voices.find((v) => v.lang.toLowerCase().startsWith('zh')) ??
    null
  );
}

/** Split long paragraphs into sentence-sized chunks so Chromium never stalls mid-paragraph. */
export function splitZhIntoChunks(text: string): string[] {
  const cleaned = text.replace(/\r/g, '').trim();
  if (!cleaned) return [];
  const raw = cleaned.match(/[^。！？；\n]+[。！？；]?/g) ?? [cleaned];
  const chunks: string[] = [];
  for (const part of raw) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    if (trimmed.length <= 70) {
      chunks.push(trimmed);
    } else {
      const sub = trimmed.match(/[^，,、；]+[，,、；]?/g) ?? [trimmed];
      for (const s of sub) {
        if (s.trim()) chunks.push(s.trim());
      }
    }
  }
  return chunks.length > 0 ? chunks : [cleaned];
}

export interface SpeakZhOptions {
  rate?: number;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (reason: string) => void;
}

export function stopSpeaking(): void {
  activeSessionId += 1;
  if (pendingTimer !== null && typeof window !== 'undefined') {
    window.clearTimeout(pendingTimer);
    pendingTimer = null;
  }
  activeUtterances.clear();
  if (canSpeakZh()) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore synthesis cancel exceptions on restricted contexts
    }
  }
}

export function speakZh(
  text: string,
  rateOrOptions: number | SpeakZhOptions = 0.92,
  onEndLegacy?: () => void
): boolean {
  if (!canSpeakZh()) return false;
  const opts: SpeakZhOptions =
    typeof rateOrOptions === 'number'
      ? { rate: rateOrOptions, onEnd: onEndLegacy }
      : rateOrOptions;

  const chunks = splitZhIntoChunks(text);
  if (chunks.length === 0) return false;

  primeVoices();
  stopSpeaking();
  const sessionId = activeSessionId;
  const rate = opts.rate ?? 0.92;

  const speakChunkAt = (idx: number) => {
    if (sessionId !== activeSessionId) return;
    if (idx >= chunks.length) {
      opts.onEnd?.();
      return;
    }

    const utter = new SpeechSynthesisUtterance(chunks[idx]);
    utter.lang = 'zh-CN';
    utter.rate = rate;
    utter.volume = 1;
    const voice = pickZhVoice();
    if (voice) utter.voice = voice;

    activeUtterances.add(utter);

    if (idx === 0) {
      utter.onstart = () => {
        if (sessionId === activeSessionId) opts.onStart?.();
      };
    }

    utter.onend = () => {
      activeUtterances.delete(utter);
      if (sessionId !== activeSessionId) return;
      speakChunkAt(idx + 1);
    };

    utter.onerror = (ev) => {
      activeUtterances.delete(utter);
      if (sessionId !== activeSessionId) return;
      if (ev.error === 'interrupted' || ev.error === 'canceled') {
        opts.onEnd?.();
        return;
      }
      opts.onError?.(ev.error || 'audio-failed');
      opts.onEnd?.();
    };

    try {
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }
      window.speechSynthesis.speak(utter);
    } catch {
      activeUtterances.delete(utter);
      opts.onError?.('speak-threw');
      opts.onEnd?.();
    }
  };

  // Defer 50ms after cancel() to avoid Chromium dropping the fresh utterance.
  pendingTimer = window.setTimeout(() => {
    pendingTimer = null;
    if (sessionId !== activeSessionId) return;
    speakChunkAt(0);
  }, 50);

  return true;
}

interface SpeechRecognitionEventLike {
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      0: { transcript: string };
    };
  };
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: ((ev: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function canRecognizeZh(): boolean {
  return getRecognitionCtor() !== null;
}

export function startZhRecognition(callbacks: {
  onTranscript: (text: string) => void;
  onError: (reason: string) => void;
  onEnd: () => void;
}): SpeechRecognitionLike | null {
  const Ctor = getRecognitionCtor();
  if (!Ctor) return null;
  const rec = new Ctor();
  rec.lang = 'zh-CN';
  rec.continuous = true;
  rec.interimResults = true;
  rec.onresult = (ev) => {
    let text = '';
    for (let i = 0; i < ev.results.length; i += 1) {
      text += ev.results[i][0].transcript;
    }
    callbacks.onTranscript(text);
  };
  rec.onerror = (ev) => callbacks.onError(ev.error || 'unknown');
  rec.onend = callbacks.onEnd;
  rec.start();
  return rec;
}
