import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { HSK2_LEVEL_COUNTS, HSK2_TOTAL_WORDS } from '../data/vocabLoader';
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

  it('ships complete valid HSK 2.0 per-level JSON datasets matching manifest counts', () => {
    let total = 0;
    for (const lv of [1, 2, 3, 4, 5, 6] as const) {
      const filePath = path.resolve(process.cwd(), 'public', 'data', `hsk-${lv}.json`);
      const list = JSON.parse(fs.readFileSync(filePath, 'utf8')) as Array<{
        id: string;
        hanzi: string;
        pinyin: string;
        lesson: number;
      }>;
      expect(list.length).toBe(HSK2_LEVEL_COUNTS[lv]);
      expect(list[0].hanzi.length).toBeGreaterThan(0);
      expect(list[0].pinyin.length).toBeGreaterThan(0);
      expect(list[0].lesson).toBeGreaterThan(0);
      total += list.length;
    }
    expect(total).toBe(HSK2_TOTAL_WORDS);
  });
});
