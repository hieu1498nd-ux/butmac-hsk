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
import {
  DEFAULT_ADMIN_EMAIL,
  evaluatePasswordStrength,
  quickContinueWithProvider,
  validateRegistrationInput,
} from '../services/auth';
import { aggregateTraffic, computeStudyScore, toDayBucket, toMonthBucket, toWeekBucket } from '../services/analytics';
import { generateStudyPlan } from './studyPlan';
import { defaultStore } from './storage';
import {
  autoFormatComposition,
  buildGridRows,
  checkCompositionLayout,
  countHanzi,
  detectPinyinTone,
  foldText,
  FULLWIDTH_SPACE,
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
    expect(DEFAULT_ADMIN_EMAIL).toBe('admin@butmachsk.io');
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

  it('provides 100% Vietnamese meanings for all 6,979 vocabulary entries across HSK 1–6', () => {
    for (const lv of [1, 2, 3, 4, 5, 6] as const) {
      const filePath = path.resolve(process.cwd(), 'public', 'data', `hsk-${lv}.json`);
      const list = JSON.parse(fs.readFileSync(filePath, 'utf8')) as VocabItem[];
      const missing = list.filter((w) => !w.meaningVi || !w.meaningVi.trim());
      expect(missing.length).toBe(0);
    }
  });

  it('expands every HSK 1–6 mock exam to exact official Hanban question counts (40–101)', () => {
    for (const lv of [1, 2, 3, 4, 5, 6] as const) {
      const filePath = path.resolve(process.cwd(), 'public', 'data', `hsk-${lv}.json`);
      const vocab = JSON.parse(fs.readFileSync(filePath, 'utf8')) as VocabItem[];
      const base = getMockExams(lv, 'HSK 3.0')[0];
      const full = buildFullOfficialExam(base, vocab);
      expect(full.questions.length).toBe(OFFICIAL_EXAM_BLUEPRINTS[lv].total);
      expect(full.durationMinutes).toBe(OFFICIAL_EXAM_BLUEPRINTS[lv].durationMinutes);
    }
  });

  it('grades HSK writing with official Hanban criteria and penalizes HSK 6 subjective comments', () => {
    const q = {
      id: 'w6-test',
      section: 'writing' as const,
      promptZh: '缩写练习',
      writingMinChars: 40,
      writingKeywords: ['老周', '修表', '手表'],
      explanation: '缩写',
    };
    const objectiveEssay =
      '　　老周经营修表铺多年，一位女孩带着外公的老手表前来修理。因为零件停产，老周连续三晚手工打磨适配，最终修好了手表，因此赢得大家尊重。';
    const subjectiveEssay = `${objectiveEssay}我认为这个故事告诉我们很多道理。`;
    const gObj = gradeWritingHanbanLocal(6, [q], { 'w6-test': objectiveEssay });
    const gSub = gradeWritingHanbanLocal(6, [q], { 'w6-test': subjectiveEssay });
    expect(gObj.totalScore).toBeGreaterThan(gSub.totalScore);
    expect(gSub.improvements.some((m) => m.includes('chủ quan'))).toBe(true);
  });

  it('splits long Chinese speaking paragraphs into clean sentence chunks for reliable TTS', () => {
    const chunks = splitZhIntoChunks('你好，我每天学习汉语。周末我常去图书馆看书！你喜欢喝茶吗？');
    expect(chunks.length).toBe(3);
    expect(chunks[0]).toBe('你好，我每天学习汉语。');
  });

  it('allows direct Gmail/Apple ID sign-up with consent and instant return login', async () => {
    const bag = new Map<string, string>();
    const prevStorage = globalThis.localStorage;
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      value: {
        getItem: (k: string) => bag.get(k) ?? null,
        setItem: (k: string, v: string) => {
          bag.set(k, v);
        },
        removeItem: (k: string) => {
          bag.delete(k);
        },
      },
    });
    try {
      await expect(quickContinueWithProvider('google', 'not-an-email', true)).rejects.toThrow();
      await expect(quickContinueWithProvider('google', 'hocvien@gmail.com', false)).rejects.toThrow();
      const first = await quickContinueWithProvider('google', 'hocvien@gmail.com', true);
      expect(first.isNew).toBe(true);
      expect(first.account.provider).toBe('google');
      const second = await quickContinueWithProvider('google', 'hocvien@gmail.com', false);
      expect(second.isNew).toBe(false);
      expect(second.account.uid).toBe(first.account.uid);
    } finally {
      Object.defineProperty(globalThis, 'localStorage', {
        configurable: true,
        value: prevStorage,
      });
    }
  });
});
