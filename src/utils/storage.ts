import type { HskLevel, StudyStore } from '../types';

const GUEST_STORE_KEY = 'butmac_hsk_store_v1';

function keyForUid(uid: string | null): string {
  return uid ? `butmac_hsk_store_u_${uid}` : GUEST_STORE_KEY;
}

export function defaultStore(): StudyStore {
  return {
    examDate: '',
    examLevel: 1,
    moduleGoals: {},
    dailyChecks: {},
    vocabMastery: {},
    grammarDone: {},
    readingDone: {},
    writingDrafts: {},
    savedWritings: [],
    mockAttempts: [],
    speakingDone: {},
    savedPracticeSessions: [],
  };
}

export function loadStoreForUid(uid: string | null): StudyStore {
  try {
    const raw = localStorage.getItem(keyForUid(uid));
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
