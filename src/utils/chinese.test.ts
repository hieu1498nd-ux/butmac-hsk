import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { HSK2_LEVEL_COUNTS, HSK2_TOTAL_WORDS } from '../data/vocabLoader';
import { getMockExams, MOCK_EXAMS } from '../data/mocks';
import { buildFullOfficialExam, OFFICIAL_EXAM_BLUEPRINTS } from '../data/mockExamAssembler';
import { gradeWritingHanbanLocal } from '../services/aiGrader';
import { splitZhIntoChunks } from './speech';
import type { VocabItem } from '../types';
import { GRAMMAR_BANK } from '../data/grammar';
import { READING_PASSAGES } from '../data/reading';
import { WRITING_PROMPTS } from '../data/writing';
import { SPEAKING_PROMPTS } from '../data/speaking';
import { ADMIN_ACCOUNT_UID, evaluatePasswordStrength, validateRegistrationInput } from '../services/auth';
import { getLevelMeta } from '../data/levels';
import { gradeQuestSubmission, QUEST_PASS_THRESHOLD } from './quests';
import { defaultStreak, evaluateStreakOnLoad, recordDailyCompletion } from './streak';
import { aggregateTraffic, computeStudyScore, toDayBucket, toMonthBucket, toWeekBucket } from '../services/analytics';
import { generateStudyPlan } from './studyPlan';
import { defaultStore } from './storage';
import {
  analyzeSpeakingPronunciation,
  autoFormatComposition,
  buildGridRows,
  checkCompositionLayout,
  countHanzi,
  detectPinyinTone,
  foldText,
  FULLWIDTH_SPACE,
  sanitizeText,
  scoreChineseSimilarity,
} from './chinese';

describe('chinese study utilities', () => {
  it('counts Hanzi characters excluding punctuation and whitespace', () => {
    expect(countHanzi('　　我每天学习汉语，效果很好！')).toBe(11);
  });

  it('detects Pinyin tones 1-4 and neutral tone 0', () => {
    expect(detectPinyinTone('mā')).toBe(1);
    expect(detectPinyinTone('má')).toBe(2);
    expect(detectPinyinTone('mǎ')).toBe(3);
    expect(detectPinyinTone('mà')).toBe(4);
    expect(detectPinyinTone('ma')).toBe(0);
  });

  it('folds Vietnamese and Pinyin diacritics for accent-insensitive search', () => {
    expect(foldText('Luyện viết Đọc hiểu')).toBe('luyen viet doc hieu');
    expect(foldText('xuéxí')).toBe('xuexi');
  });

  it('validates 方格纸 2-cell indentation, punctuation, and keyword coverage', () => {
    const raw = '我坚持每天积累,效果很好.';
    const bad = checkCompositionLayout(raw, { minChars: 10, keywords: ['坚持', '积累', '态度'] });
    expect(bad.lines[0].ok).toBe(false);
    expect(bad.warnings.some((w) => w.includes('ASCII'))).toBe(true);
    expect(bad.keywordsMatched).toEqual(['坚持', '积累']);
    expect(bad.keywordsMissing).toEqual(['态度']);

    const formatted = autoFormatComposition(raw);
    expect(formatted.startsWith(`${FULLWIDTH_SPACE}${FULLWIDTH_SPACE}`)).toBe(true);
    expect(formatted).toContain('，');
    expect(formatted).toContain('。');

    const good = checkCompositionLayout(formatted, { minChars: 10, keywords: ['坚持', '积累'] });
    expect(good.lines[0].ok).toBe(true);
    expect(good.warnings).toHaveLength(0);
  });

  it('builds 20-column grid paper rows preserving indents and punctuation flags', () => {
    const rows = buildGridRows(`${FULLWIDTH_SPACE}${FULLWIDTH_SPACE}你好。`, 20, 4);
    expect(rows.length).toBe(4);
    expect(rows[0].length).toBe(20);
    expect(rows[0][0].isIndent).toBe(true);
    expect(rows[0][1].isIndent).toBe(true);
    expect(rows[0][2].char).toBe('你');
    expect(rows[0][4].isPunct).toBe(true);
  });

  it('scores Chinese speaking transcript similarity against reference text', () => {
    const res = scoreChineseSimilarity('你好，我每天学习汉语。', '你好，我叫小明，我每天学习汉语。');
    expect(res.matchedChars).toBe(9);
    expect(res.totalChars).toBe(13);
    expect(res.percent).toBe(69);
  });

  it('ships complete valid HSK 3.0 (1–4) and HSK 2.0 (5–6) JSON datasets matching manifest counts', () => {
    let total = 0;
    for (const lv of [1, 2, 3, 4, 5, 6] as const) {
      const filePath = path.resolve(process.cwd(), 'public', 'data', `hsk-${lv}.json`);
      const list = JSON.parse(fs.readFileSync(filePath, 'utf8')) as Array<{
        id: string;
        hanzi: string;
        pinyin: string;
        lesson: number;
        standard?: string;
      }>;
      expect(list.length).toBe(HSK2_LEVEL_COUNTS[lv]);
      expect(list[0].hanzi.length).toBeGreaterThan(0);
      expect(list[0].pinyin.length).toBeGreaterThan(0);
      expect(list[0].lesson).toBeGreaterThan(0);
      if (lv <= 4) {
        expect(list[0].standard).toBe('HSK 3.0');
      } else {
        expect(list[0].standard).toBe('HSK 2.0');
      }
      total += list.length;
    }
    expect(total).toBe(HSK2_TOTAL_WORDS);

    // Verify fixed polyphonic readings in HSK 1 (3.0)
    const hsk1 = JSON.parse(
      fs.readFileSync(path.resolve(process.cwd(), 'public', 'data', 'hsk-1.json'), 'utf8')
    ) as Array<{ hanzi: string; pinyin: string }>;
    expect(hsk1.find((w) => w.hanzi === '读')?.pinyin).toBe('dú');
    expect(hsk1.find((w) => w.hanzi === '听')?.pinyin).toBe('tīng');
    expect(hsk1.find((w) => w.hanzi === '看')?.pinyin).toBe('kàn');
  });

  it('provides at least 2 HSK 2.0 and 2 HSK 3.0 mock exams for every level 1–6', () => {
    expect(MOCK_EXAMS.length).toBeGreaterThanOrEqual(24);
    for (const lv of [1, 2, 3, 4, 5, 6] as const) {
      expect(getMockExams(lv, 'HSK 2.0').length).toBeGreaterThanOrEqual(2);
      expect(getMockExams(lv, 'HSK 3.0').length).toBeGreaterThanOrEqual(2);
      expect(GRAMMAR_BANK.filter((g) => g.level === lv).length).toBeGreaterThanOrEqual(5);
      expect(READING_PASSAGES.filter((r) => r.level === lv).length).toBeGreaterThanOrEqual(4);
      expect(WRITING_PROMPTS.filter((w) => w.level === lv).length).toBeGreaterThanOrEqual(4);
      expect(SPEAKING_PROMPTS.filter((s) => s.level === lv).length).toBeGreaterThanOrEqual(5);
    }
  });

  it('generates structured 3-phase study plans for goal setup gate', () => {
    const plan = generateStudyPlan(4, 'vocab', 250, 60, 45);
    expect(plan.phases).toHaveLength(3);
    expect(plan.dailyQuota.length).toBeGreaterThan(10);
    expect(plan.headline).toContain('HSK 4');
    expect(plan.headline).toContain('250/300');
  });

  it('enforces Vietnam legal consent, age confirmation, and password complexity on registration', () => {
    const blockedPrivacy = validateRegistrationInput({
      displayName: 'Minh Anh',
      email: 'minh@example.com',
      password: 'Secret123',
      confirmPassword: 'Secret123',
      consentAccepted: false,
      termsAccepted: true,
      ageConfirmed: true,
    });
    expect(blockedPrivacy).toContain('Chính sách bảo vệ dữ liệu cá nhân');

    const blockedTerms = validateRegistrationInput({
      displayName: 'Minh Anh',
      email: 'minh@example.com',
      password: 'Secret123',
      confirmPassword: 'Secret123',
      consentAccepted: true,
      termsAccepted: false,
      ageConfirmed: true,
    });
    expect(blockedTerms).toContain('Điều khoản sử dụng');

    const blockedAge = validateRegistrationInput({
      displayName: 'Minh Anh',
      email: 'minh@example.com',
      password: 'Secret123',
      confirmPassword: 'Secret123',
      consentAccepted: true,
      termsAccepted: true,
      ageConfirmed: false,
    });
    expect(blockedAge).toContain('16 tuổi');

    const weakPw = evaluatePasswordStrength('123456');
    expect(weakPw.meetsPolicy).toBe(false);

    const ok = validateRegistrationInput({
      displayName: 'Minh Anh',
      email: 'minh@example.com',
      password: 'Secret123',
      confirmPassword: 'Secret123',
      consentAccepted: true,
      termsAccepted: true,
      ageConfirmed: true,
    });
    expect(ok).toBeNull();
    expect(ADMIN_ACCOUNT_UID).toBe('admin-butmac-root');
    const authSource = fs.readFileSync(
      path.resolve(process.cwd(), 'src', 'services', 'auth.ts'),
      'utf8'
    );
    expect(authSource).not.toContain('ButMac@Admin2026!');
  });

  it('configures Vercel deployment for butmachsk.vercel.app without GitHub username in web links', () => {
    const vercelCfg = JSON.parse(
      fs.readFileSync(path.resolve(process.cwd(), 'vercel.json'), 'utf8')
    ) as { framework: string; outputDirectory: string };
    expect(vercelCfg.framework).toBe('vite');
    expect(vercelCfg.outputDirectory).toBe('dist');
    const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
    expect(html).toContain('https://butmachsk.vercel.app/');
    expect(html).not.toContain('hieu1498nd-ux');
    const readme = fs.readFileSync(path.resolve(process.cwd(), 'README.md'), 'utf8');
    expect(readme).toContain('butmachsk.vercel.app');
    expect(readme).not.toContain('hieu1498nd-ux.github.io');
  });

  it('aggregates daily, weekly, and monthly traffic buckets accurately', () => {
    const ref = new Date(2026, 11, 4); // 2026-12-04
    const day = toDayBucket(ref);
    const week = toWeekBucket(ref);
    const month = toMonthBucket(ref);
    const visits = [
      { id: '1', timestamp: ref.toISOString(), day, week, month, uid: 'u1', displayName: 'A', tab: 'overview' as const, level: 1 as const },
      { id: '2', timestamp: ref.toISOString(), day, week, month, uid: 'u1', displayName: 'A', tab: 'vocab' as const, level: 1 as const },
      { id: '3', timestamp: ref.toISOString(), day, week, month, uid: 'u2', displayName: 'B', tab: 'mock' as const, level: 2 as const },
    ];
    const daily = aggregateTraffic(visits, 'daily', ref);
    expect(daily.at(-1)?.visits).toBe(3);
    expect(daily.at(-1)?.uniqueUsers).toBe(2);

    const weekly = aggregateTraffic(visits, 'weekly', ref);
    expect(weekly.at(-1)?.visits).toBe(3);

    const monthly = aggregateTraffic(visits, 'monthly', ref);
    expect(monthly.at(-1)?.visits).toBe(3);
  });

  it('computes deterministic study score from real learning progress', () => {
    const st = defaultStore();
    st.vocabMastery['hsk2-1-1'] = 'mastered';
    st.vocabMastery['hsk2-1-2'] = 'mastered';
    st.grammarDone['g1-1'] = true;
    st.readingDone['r1-1'] = true;
    st.mockAttempts.push({
      id: 'm1',
      examId: 'mock-hsk1',
      level: 1,
      title: 'HSK 1',
      objectiveCorrect: 4,
      objectiveTotal: 4,
      scorePercent: 100,
      writingChars: 20,
      completedAt: new Date().toISOString(),
    });
    const res = computeStudyScore(st, 1);
    // 2*2 + 15 + 20 + (30 + 50) = 119
    expect(res.totalPoints).toBe(119);
    expect(res.avgMockScore).toBe(100);
  });

  it('matches official Hanban HSK 2.0 and HSK 3.0 word counts & passing scores', () => {
    expect(getLevelMeta(1, 'HSK 2.0').cumulativeWords).toBe(150);
    expect(getLevelMeta(1, 'HSK 2.0').passingScore).toBe(120);
    expect(getLevelMeta(1, 'HSK 2.0').totalScore).toBe(200);
    expect(getLevelMeta(6, 'HSK 2.0').cumulativeWords).toBe(5000);

    expect(getLevelMeta(1, 'HSK 3.0').cumulativeWords).toBe(500);
    expect(getLevelMeta(1, 'HSK 3.0').passingScore).toBe(180);
    expect(getLevelMeta(1, 'HSK 3.0').totalScore).toBe(300);
    expect(getLevelMeta(2, 'HSK 3.0').cumulativeWords).toBe(1272);
    expect(getLevelMeta(3, 'HSK 3.0').cumulativeWords).toBe(2245);
    expect(getLevelMeta(4, 'HSK 3.0').cumulativeWords).toBe(3245);
    expect(getLevelMeta(5, 'HSK 3.0').cumulativeWords).toBe(4316);
    expect(getLevelMeta(6, 'HSK 3.0').cumulativeWords).toBe(5456);
  });

  it('enforces 70% threshold on Daily Quest micro-tests and Duolingo-style streak reset', () => {
    const qs = [
      { id: 'q1', prompt: 'A', options: ['x', 'y'], answerIndex: 0, explanation: '' },
      { id: 'q2', prompt: 'B', options: ['x', 'y'], answerIndex: 0, explanation: '' },
      { id: 'q3', prompt: 'C', options: ['x', 'y'], answerIndex: 0, explanation: '' },
      { id: 'q4', prompt: 'D', options: ['x', 'y'], answerIndex: 0, explanation: '' },
    ];
    const fail = gradeQuestSubmission(qs, { q1: 0, q2: 0, q3: 1, q4: 1 });
    expect(fail.scorePercent).toBe(50);
    expect(fail.passed).toBe(false);
    expect(fail.wrongIndices).toEqual([2, 3]);

    const pass = gradeQuestSubmission(qs, { q1: 0, q2: 0, q3: 0, q4: 1 });
    expect(pass.scorePercent).toBe(75);
    expect(pass.passed).toBe(QUEST_PASS_THRESHOLD <= 75);

    const s0 = defaultStreak();
    const s1 = recordDailyCompletion(s0, '2026-12-01');
    expect(s1.current).toBe(1);
    const s2 = recordDailyCompletion(s1, '2026-12-02');
    expect(s2.current).toBe(2);
    // Missed 2026-12-03, open on 2026-12-04 -> resets to 0
    const sMissed = evaluateStreakOnLoad(s2, '2026-12-04');
    expect(sMissed.current).toBe(0);
    expect(sMissed.missedResetFlag).toBe(true);
  });

  it('analyzes pronunciation tokens, sanitizes XSS input, and excludes /api/ from Vercel SPA rewrite', () => {
    const pron = analyzeSpeakingPronunciation('你好我叫小明', '你好我叫大明', 'nǐ hǎo wǒ jiào dà míng');
    expect(pron.tokens.length).toBe(6);
    expect(pron.tokens[4].status).toBe('mismatch');
    expect(pron.percent).toBeGreaterThan(70);

    expect(sanitizeText('<script>alert(1)</script>Minh')).toBe('scriptalert(1)/scriptMinh');

    const vercelCfg = JSON.parse(
      fs.readFileSync(path.resolve(process.cwd(), 'vercel.json'), 'utf8')
    ) as { rewrites: Array<{ source: string }> };
    expect(vercelCfg.rewrites[0].source).toContain('api/');
  });
});
