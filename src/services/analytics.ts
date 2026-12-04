import type {
  ActivityAction,
  ActivityEvent,
  AppTab,
  HskLevel,
  LeaderboardEntry,
  StudyStore,
  UserAccount,
  VisitEvent,
} from '../types';
import { loadStoreForUid } from '../utils/storage';
import { pushActivityToCloud, pushLeaderboardToCloud, pushVisitToCloud } from './firebase';

const VISITS_KEY = 'butmac_hsk_visits_v1';
const ACTIVITIES_KEY = 'butmac_hsk_activities_v1';
const MAX_VISITS = 2000;
const MAX_ACTIVITIES = 500;

export function toDayBucket(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function toMonthBucket(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

/** Compute ISO-8601 week key YYYY-Www (Monday-based). */
export function toWeekBucket(date: Date): string {
  const tmp = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = tmp.getUTCDay() || 7;
  tmp.setUTCDate(tmp.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(tmp.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((tmp.getTime() - yearStart.getTime()) / 86_400_000 + 1) / 7);
  return `${tmp.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

export function loadVisits(): VisitEvent[] {
  try {
    const raw = localStorage.getItem(VISITS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as VisitEvent[]) : [];
  } catch {
    return [];
  }
}

export function recordVisit(input: {
  uid: string;
  displayName: string;
  tab: AppTab;
  level: HskLevel;
}): VisitEvent {
  const now = new Date();
  const event: VisitEvent = {
    id: `v-${now.getTime().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: now.toISOString(),
    day: toDayBucket(now),
    week: toWeekBucket(now),
    month: toMonthBucket(now),
    uid: input.uid,
    displayName: input.displayName,
    tab: input.tab,
    level: input.level,
  };
  const next = [event, ...loadVisits()].slice(0, MAX_VISITS);
  try {
    localStorage.setItem(VISITS_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
  void pushVisitToCloud(event);
  return event;
}

export function loadActivities(): ActivityEvent[] {
  try {
    const raw = localStorage.getItem(ACTIVITIES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ActivityEvent[]) : [];
  } catch {
    return [];
  }
}

export function recordActivity(input: {
  uid: string;
  displayName: string;
  action: ActivityAction;
  detail: string;
  level?: HskLevel;
}): ActivityEvent {
  const now = new Date();
  const event: ActivityEvent = {
    id: `a-${now.getTime().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: now.toISOString(),
    uid: input.uid,
    displayName: input.displayName,
    action: input.action,
    detail: input.detail,
    level: input.level,
  };
  const next = [event, ...loadActivities()].slice(0, MAX_ACTIVITIES);
  try {
    localStorage.setItem(ACTIVITIES_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  void pushActivityToCloud(event);
  return event;
}

export interface TrafficBucket {
  key: string;
  label: string;
  visits: number;
  uniqueUsers: number;
}

export type TrafficPeriod = 'daily' | 'weekly' | 'monthly';

export function aggregateTraffic(
  visits: VisitEvent[],
  period: TrafficPeriod,
  referenceDate = new Date()
): TrafficBucket[] {
  const buckets: { key: string; label: string }[] = [];

  if (period === 'daily') {
    for (let i = 13; i >= 0; i -= 1) {
      const d = new Date(
        referenceDate.getFullYear(),
        referenceDate.getMonth(),
        referenceDate.getDate() - i
      );
      const key = toDayBucket(d);
      buckets.push({ key, label: `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}` });
    }
  } else if (period === 'weekly') {
    for (let i = 7; i >= 0; i -= 1) {
      const d = new Date(
        referenceDate.getFullYear(),
        referenceDate.getMonth(),
        referenceDate.getDate() - i * 7
      );
      const key = toWeekBucket(d);
      buckets.push({ key, label: key.replace(/^\d{4}-/, '') });
    }
  } else {
    for (let i = 5; i >= 0; i -= 1) {
      const d = new Date(referenceDate.getFullYear(), referenceDate.getMonth() - i, 1);
      const key = toMonthBucket(d);
      buckets.push({ key, label: `T${d.getMonth() + 1}/${String(d.getFullYear()).slice(-2)}` });
    }
  }

  const byKey = new Map<string, { visits: number; users: Set<string> }>();
  for (const b of buckets) byKey.set(b.key, { visits: 0, users: new Set() });

  for (const v of visits) {
    const key = period === 'daily' ? v.day : period === 'weekly' ? v.week : v.month;
    const hit = byKey.get(key);
    if (hit) {
      hit.visits += 1;
      hit.users.add(v.uid);
    }
  }

  return buckets.map((b) => {
    const stats = byKey.get(b.key)!;
    return {
      key: b.key,
      label: b.label,
      visits: stats.visits,
      uniqueUsers: stats.users.size,
    };
  });
}

/** Transparent deterministic study score formula computed strictly from real recorded learning actions. */
export function computeStudyScore(store: StudyStore, levelFilter?: HskLevel) {
  const vocabMastered = Object.entries(store.vocabMastery).filter(([id, state]) => {
    if (state !== 'mastered') return false;
    if (!levelFilter) return true;
    return (
      id.startsWith(`hsk3-${levelFilter}-`) ||
      id.startsWith(`hsk2-${levelFilter}-`) ||
      id.startsWith(`v${levelFilter}-`)
    );
  }).length;

  const grammarDone = Object.entries(store.grammarDone).filter(([id, done]) => {
    if (!done) return false;
    if (!levelFilter) return true;
    return id.startsWith(`g${levelFilter}-`);
  }).length;

  const readingDone = Object.entries(store.readingDone).filter(([id, done]) => {
    if (!done) return false;
    if (!levelFilter) return true;
    return id.startsWith(`r${levelFilter}-`);
  }).length;

  const writingsSaved = store.savedWritings.filter(
    (w) => !levelFilter || w.level === levelFilter
  ).length;

  const mocks = store.mockAttempts.filter((m) => !levelFilter || m.level === levelFilter);
  const mockCount = mocks.length;
  const avgMockScore = mockCount
    ? Math.round(mocks.reduce((sum, m) => sum + m.scorePercent, 0) / mockCount)
    : 0;
  const mockBonus = mocks.reduce((sum, m) => sum + 30 + Math.round(m.scorePercent / 2), 0);

  const totalPoints =
    vocabMastered * 2 +
    grammarDone * 15 +
    readingDone * 20 +
    writingsSaved * 25 +
    mockBonus;

  return {
    vocabMastered,
    grammarDone,
    readingDone,
    writingsSaved,
    mockCount,
    avgMockScore,
    totalPoints,
  };
}

export function buildLeaderboard(
  accounts: UserAccount[],
  activeAccount: UserAccount | null,
  activeStore: StudyStore,
  levelFilter?: HskLevel
): LeaderboardEntry[] {
  const rows: LeaderboardEntry[] = [];

  for (const acc of accounts) {
    if (acc.status === 'suspended') continue;
    const st = activeAccount?.uid === acc.uid ? activeStore : loadStoreForUid(acc.uid);
    const score = computeStudyScore(st, levelFilter);
    rows.push({
      uid: acc.uid,
      displayName: acc.displayName,
      provider: acc.provider,
      ...score,
      lastActiveAt: acc.lastLoginAt,
    });
  }

  // Include current guest session honestly if user has not signed in
  if (!activeAccount) {
    const score = computeStudyScore(activeStore, levelFilter);
    rows.push({
      uid: 'guest',
      displayName: 'Khách (phiên hiện tại)',
      provider: 'guest',
      ...score,
      lastActiveAt: new Date().toISOString(),
    });
  }

  rows.sort(
    (a, b) =>
      b.totalPoints - a.totalPoints ||
      b.avgMockScore - a.avgMockScore ||
      b.vocabMastered - a.vocabMastered
  );

  if (activeAccount) {
    const me = rows.find((r) => r.uid === activeAccount.uid);
    if (me && !levelFilter) void pushLeaderboardToCloud(me);
  }

  return rows;
}
