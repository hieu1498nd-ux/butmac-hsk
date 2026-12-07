import type { CurriculumStandard, HskLevel, OnboardingProfile, StudyStore } from '../types';
import { defaultStreak } from './streak';

const GUEST_STORE_KEY = 'butmac_hsk_store_v1';

function keyForUid(uid: string | null): string {
  return uid ? `butmac_hsk_store_u_${uid}` : GUEST_STORE_KEY;
}

export function defaultOnboarding(): OnboardingProfile {
  return {
    completed: false,
    currentLevel: 1,
    goalType: 'certificate',
    dailyMinutes: 30,
    standard: 'HSK 3.0',
  };
}

export function defaultStore(): StudyStore {
  return {
    standard: 'HSK 3.0',
    examDate: '',
    examDates: {},
    examLevel: 1,
    onboarding: defaultOnboarding(),
    moduleGoals: {},
    dailyChecks: {},
    questResults: {},
    streak: defaultStreak(),
    voiceGender: 'female',
    speechRate: 1,
    vocabMastery: {},
    grammarDone: {},
    readingDone: {},
    writingDrafts: {},
    savedWritings: [],
    mockAttempts: [],
    speakingDone: {},
  };
}

export function isValidStandard(value: unknown): value is CurriculumStandard {
  return value === 'HSK 2.0' || value === 'HSK 3.0';
}

export function loadStoreForUid(uid: string | null): StudyStore {
  try {
    const raw = localStorage.getItem(keyForUid(uid));
    if (!raw) return defaultStore();
    const parsed = JSON.parse(raw) as Partial<StudyStore>;
    const base = defaultStore();
    const examLevel = isValidLevel(parsed.examLevel) ? parsed.examLevel : 1;
    const examDates: Partial<Record<HskLevel, string>> = { ...(parsed.examDates ?? {}) };
    if (parsed.examDate && !examDates[examLevel]) {
      examDates[examLevel] = parsed.examDate;
    }
    return {
      ...base,
      ...parsed,
      standard: isValidStandard(parsed.standard) ? parsed.standard : 'HSK 3.0',
      examLevel,
      examDates,
      examDate: examDates[examLevel] ?? parsed.examDate ?? '',
      onboarding: { ...base.onboarding, ...(parsed.onboarding ?? {}) },
      streak: { ...base.streak, ...(parsed.streak ?? {}) },
      voiceGender: parsed.voiceGender === 'male' ? 'male' : 'female',
      speechRate:
        parsed.speechRate === 0.75 || parsed.speechRate === 1 || parsed.speechRate === 1.25
          ? parsed.speechRate
          : 1,
    };
  } catch {
    return defaultStore();
  }
}

export function saveStoreForUid(uid: string | null, store: StudyStore): void {
  try {
    localStorage.setItem(keyForUid(uid), JSON.stringify(store));
  } catch {
    // Storage quota or private browsing restriction; state remains in memory.
  }
}

export function loadStore(): StudyStore {
  return loadStoreForUid(null);
}

export function saveStore(store: StudyStore): void {
  saveStoreForUid(null, store);
}

export function isValidLevel(value: unknown): value is HskLevel {
  return value === 1 || value === 2 || value === 3 || value === 4 || value === 5 || value === 6;
}
