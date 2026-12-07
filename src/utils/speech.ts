import type { SpeechSpeed, VoiceGender } from '../types';

export type { SpeechSpeed, VoiceGender };

export function canSpeakZh(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

const FEMALE_HINTS = ['tingting', 'xiaoxiao', 'meijia', 'lili', 'xiaoyi', 'yaoyao', 'huihui', 'sin-ji', 'female', 'woman'];
const MALE_HINTS = ['yunjian', 'yunxi', 'yunyang', 'kangkang', 'sinji', 'zhiwei', 'dann', 'male', 'man'];

function pickChineseVoice(voices: SpeechSynthesisVoice[], gender: VoiceGender): SpeechSynthesisVoice | null {
  const zhVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('zh'));
  if (!zhVoices.length) return null;

  const hints = gender === 'male' ? MALE_HINTS : FEMALE_HINTS;
  const matched = zhVoices.find((v) =>
    hints.some((h) => v.name.toLowerCase().includes(h))
  );
  if (matched) return matched;

  const zhCn = zhVoices.find((v) => v.lang.toLowerCase() === 'zh-cn');
  return zhCn ?? zhVoices[0];
}

export interface SpeakOptions {
  rate?: number;
  gender?: VoiceGender;
  onEnd?: () => void;
}

export function speakZh(
  text: string,
  rateOrOptions: number | SpeakOptions = 1,
  onEndLegacy?: () => void
): boolean {
  if (!canSpeakZh()) return false;
  window.speechSynthesis.cancel();

  const opts: SpeakOptions =
    typeof rateOrOptions === 'number'
      ? { rate: rateOrOptions, gender: 'female', onEnd: onEndLegacy }
      : rateOrOptions;

  const rate = opts.rate ?? 1;
  const gender = opts.gender ?? 'female';
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = 'zh-CN';
  utter.rate = rate;
  // Subtle pitch distinction so Nam/Nữ toggle always sounds distinct even when browser has only one zh-CN voice
  utter.pitch = gender === 'male' ? 0.84 : 1.06;

  const voices = window.speechSynthesis.getVoices();
  const zhVoice = pickChineseVoice(voices, gender);
  if (zhVoice) utter.voice = zhVoice;

  if (opts.onEnd) {
    utter.onend = opts.onEnd;
    utter.onerror = opts.onEnd;
  }
  window.speechSynthesis.speak(utter);
  return true;
}

export function stopSpeaking(): void {
  if (canSpeakZh()) window.speechSynthesis.cancel();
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
