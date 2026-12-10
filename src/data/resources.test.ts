import { describe, expect, it } from 'vitest';
import { GRAMMAR_BANK } from './grammar';
import { READING_PASSAGES } from './reading';
import { SPEAKING_PROMPTS } from './speaking';
import { WRITING_PROMPTS } from './writing';
import type { HskLevel } from '../types';

const LEVELS: HskLevel[] = [1, 2, 3, 4, 5, 6];

describe('HSK 1–6 learning resource banks', () => {
  it('provides substantial coverage across every HSK level 1–6', () => {
    for (const lv of LEVELS) {
      expect(GRAMMAR_BANK.filter((g) => g.level === lv).length).toBeGreaterThanOrEqual(14);
      expect(READING_PASSAGES.filter((r) => r.level === lv).length).toBeGreaterThanOrEqual(10);
      expect(SPEAKING_PROMPTS.filter((s) => s.level === lv).length).toBeGreaterThanOrEqual(12);
      expect(WRITING_PROMPTS.filter((w) => w.level === lv).length).toBeGreaterThanOrEqual(10);
    }
  });

  it('has zero duplicate IDs across all banks', () => {
    const assertUnique = (ids: string[], label: string) => {
      const seen = new Set<string>();
      for (const id of ids) {
        expect(seen.has(id), `Duplicate ID in ${label}: ${id}`).toBe(false);
        seen.add(id);
      }
    };

    assertUnique(
      GRAMMAR_BANK.map((g) => g.id),
      'GRAMMAR_BANK'
    );
    assertUnique(
      READING_PASSAGES.map((r) => r.id),
      'READING_PASSAGES'
    );
    assertUnique(
      READING_PASSAGES.flatMap((r) => r.questions.map((q) => q.id)),
      'READING_PASSAGES.questions'
    );
    assertUnique(
      SPEAKING_PROMPTS.map((s) => s.id),
      'SPEAKING_PROMPTS'
    );
    assertUnique(
      WRITING_PROMPTS.map((w) => w.id),
      'WRITING_PROMPTS'
    );
  });

  it('has valid grammar quizzes and examples', () => {
    for (const item of GRAMMAR_BANK) {
      expect(item.pattern.trim().length).toBeGreaterThan(0);
      expect(item.title.trim().length).toBeGreaterThan(0);
      expect(item.explanation.trim().length).toBeGreaterThan(0);
      expect(item.examples.length).toBeGreaterThan(0);
      for (const ex of item.examples) {
        expect(ex.zh.trim().length).toBeGreaterThan(0);
        expect(ex.py.trim().length).toBeGreaterThan(0);
        expect(ex.vi.trim().length).toBeGreaterThan(0);
      }
      expect(item.quiz.options.length).toBeGreaterThanOrEqual(2);
      expect(item.quiz.answerIndex).toBeGreaterThanOrEqual(0);
      expect(item.quiz.answerIndex).toBeLessThan(item.quiz.options.length);
    }
  });

  it('has valid reading passages, sentences, and comprehension questions', () => {
    for (const passage of READING_PASSAGES) {
      expect(passage.titleZh.trim().length).toBeGreaterThan(0);
      expect(passage.titlePy.trim().length).toBeGreaterThan(0);
      expect(passage.titleVi.trim().length).toBeGreaterThan(0);
      expect(passage.sentences.length).toBeGreaterThan(0);
      for (const s of passage.sentences) {
        expect(s.zh.trim().length).toBeGreaterThan(0);
        expect(s.py.trim().length).toBeGreaterThan(0);
        expect(s.vi.trim().length).toBeGreaterThan(0);
      }
      expect(passage.questions.length).toBeGreaterThan(0);
      for (const q of passage.questions) {
        expect(q.options.length).toBeGreaterThanOrEqual(2);
        expect(q.answerIndex).toBeGreaterThanOrEqual(0);
        expect(q.answerIndex).toBeLessThan(q.options.length);
      }
    }
  });

  it('has valid speaking prompts and writing prompts', () => {
    for (const sp of SPEAKING_PROMPTS) {
      expect(sp.audioZh.trim().length).toBeGreaterThan(0);
      expect(sp.audioPy.trim().length).toBeGreaterThan(0);
      expect(sp.referenceZh.trim().length).toBeGreaterThan(0);
      expect(sp.referencePy.trim().length).toBeGreaterThan(0);
      expect(sp.prepSeconds).toBeGreaterThan(0);
      expect(sp.speakSeconds).toBeGreaterThan(0);
    }

    for (const wp of WRITING_PROMPTS) {
      expect(wp.sampleAnswer.trim().length).toBeGreaterThan(0);
      expect(wp.rubricChecks.length).toBeGreaterThan(0);
      expect(wp.minChars).toBeLessThanOrEqual(wp.maxChars);
      if (wp.kind === 'order') {
        expect(wp.scrambledParts?.length ?? 0).toBeGreaterThan(0);
      }
      if (wp.kind === 'summary') {
        expect(wp.sourceText?.trim().length ?? 0).toBeGreaterThan(0);
      }
    }
  });
});
