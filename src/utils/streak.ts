import type { HskLevel, StreakState, StudyStore } from '../types';
import { countMasteredForLevel, LEVEL_WORD_COUNTS } from '../data/vocabLoader';
import { GRAMMAR_BANK } from '../data/grammar';
import { READING_PASSAGES } from '../data/reading';
import { SPEAKING_PROMPTS } from '../data/speaking';

export function defaultStreak(): StreakState {
  return {
    current: 0,
    longest: 0,
    lastCompletedDate: null,
    xp: 0,
    activityDates: {},
    missedResetFlag: false,
  };
}

function addDaysIso(isoDate: string, deltaDays: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, m - 1, d + deltaDays);
  const yy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const dd = String(dt.getDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

/**
 * Evaluate streak on app open:
 * - If user missed >= 1 full day (lastCompletedDate is neither today nor yesterday),
 *   reset current streak to 0 and flag missedResetFlag so the UI prompts a fresh weekly restart.
 */
export function evaluateStreakOnLoad(streak: StreakState, today: string): StreakState {
  if (!streak.lastCompletedDate || streak.current === 0) {
    return streak;
  }
  const yesterday = addDaysIso(today, -1);
  if (streak.lastCompletedDate === today || streak.lastCompletedDate === yesterday) {
    return streak;
  }
  return {
    ...streak,
    current: 0,
    missedResetFlag: true,
    weekStartDate: today,
  };
}

/** Record an individual study action for Heatmap & XP without yet completing all daily quests. */
export function recordStudyActivity(
  streak: StreakState,
  today: string,
  xpEarned = 10
): StreakState {
  return {
    ...streak,
    xp: streak.xp + xpEarned,
    activityDates: {
      ...streak.activityDates,
      [today]: (streak.activityDates[today] ?? 0) + 1,
    },
  };
}

/** Called when 100% of daily quests for today are passed (>= 70% each). */
export function recordDailyCompletion(
  streak: StreakState,
  today: string,
  bonusXp = 50
): StreakState {
  if (streak.lastCompletedDate === today) {
    return {
      ...streak,
      missedResetFlag: false,
    };
  }
  const yesterday = addDaysIso(today, -1);
  const nextCurrent = streak.lastCompletedDate === yesterday ? streak.current + 1 : 1;
  return {
    ...streak,
    current: nextCurrent,
    longest: Math.max(streak.longest, nextCurrent),
    lastCompletedDate: today,
    xp: streak.xp + bonusXp,
    missedResetFlag: false,
    activityDates: {
      ...streak.activityDates,
      [today]: Math.max(2, (streak.activityDates[today] ?? 0) + 1),
    },
  };
}

export interface SkillRadarPoint {
  skill: string;
  value: number; // 0..100
}

/** Compute 5-skill radar metrics (Nghe, Nói, Đọc, Viết, Từ vựng) from real learner data. */
export function computeSkillRadar(store: StudyStore, level: HskLevel): SkillRadarPoint[] {
  const vocabTotal = Math.max(1, LEVEL_WORD_COUNTS[level]);
  const vocabDone = countMasteredForLevel(store.vocabMastery, level);
  const vocabPct = Math.min(100, Math.round((vocabDone / Math.min(vocabTotal, 120)) * 100));

  const levelReading = READING_PASSAGES.filter((r) => r.level === level);
  const readingDone = levelReading.filter((r) => store.readingDone[r.id]).length;
  const readingPct = levelReading.length
    ? Math.round((readingDone / levelReading.length) * 100)
    : 0;

  const levelGrammar = GRAMMAR_BANK.filter((g) => g.level === level);
  const grammarDone = levelGrammar.filter((g) => store.grammarDone[g.id]).length;
  const writingCount = store.savedWritings.filter((w) => w.level === level).length;
  const writingPct = Math.min(
    100,
    Math.round(((writingCount * 20 + grammarDone * 12) / 100) * 100)
  );

  const levelSpeaking = SPEAKING_PROMPTS.filter((s) => s.level === level);
  const speakingScores = levelSpeaking
    .map((s) => store.speakingDone[s.id] ?? 0)
    .filter((v) => v > 0);
  const speakingPct = speakingScores.length
    ? Math.round(speakingScores.reduce((a, b) => a + b, 0) / levelSpeaking.length)
    : 0;

  const levelMocks = store.mockAttempts.filter((m) => m.level === level);
  const listeningScores = levelMocks
    .filter((m) => (m.listeningTotal ?? 0) > 0)
    .map((m) => Math.round(((m.listeningCorrect ?? 0) / (m.listeningTotal ?? 1)) * 100));
  const listeningPct = listeningScores.length
    ? Math.round(listeningScores.reduce((a, b) => a + b, 0) / listeningScores.length)
    : Math.min(100, Math.round(speakingPct * 0.7));

  return [
    { skill: 'Nghe', value: listeningPct },
    { skill: 'Nói', value: speakingPct },
    { skill: 'Đọc', value: readingPct },
    { skill: 'Viết', value: writingPct },
    { skill: 'Từ vựng', value: vocabPct },
  ];
}
