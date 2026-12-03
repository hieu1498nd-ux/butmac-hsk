import type { HskLevel, StudyStore } from '../types';

const STORE_KEY = 'butmac_hsk_store_v1';

export function defaultStore(): StudyStore {
  return {
    examDate: '',
    examLevel: 1,
    dailyChecks: {},
    vocabMastery: {},
    grammarDone: {},
    readingDone: {},
    writingDrafts: {},
    savedWritings: [],
    mockAttempts: [],
    speakingDone: {},
  };
}

export function loadStore(): StudyStore {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return defaultStore();
    const parsed = JSON.parse(raw) as Partial<StudyStore>;
    return {
      ...defaultStore(),
      ...parsed,
      examLevel: isValidLevel(parsed.examLevel) ? parsed.examLevel : 1,
    };
  } catch {
    return defaultStore();
  }
}

export function saveStore(store: StudyStore): void {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(store));
  } catch {
    // Storage quota or private browsing restriction; state remains in memory.
  }
}

export function isValidLevel(value: unknown): value is HskLevel {
  return value === 1 || value === 2 || value === 3 || value === 4 || value === 5 || value === 6;
}
