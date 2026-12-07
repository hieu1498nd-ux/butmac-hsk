import { GRAMMAR_BANK } from '../data/grammar';
import { getMockExams, MOCK_EXAMS } from '../data/mocks';
import { READING_PASSAGES } from '../data/reading';
import { SPEAKING_PROMPTS } from '../data/speaking';
import type {
  CmsOverrides,
  CurriculumStandard,
  GrammarPoint,
  HskLevel,
  MockExam,
  MockQuestion,
  ReadingPassage,
  SpeakingPrompt,
  VocabItem,
} from '../types';

const CMS_KEY = 'butmac_hsk_cms_v1';

export function defaultCmsOverrides(): CmsOverrides {
  return {
    vocab: [],
    grammar: [],
    reading: [],
    speaking: [],
    mockQuestions: [],
    deletedIds: [],
  };
}

export function loadCmsOverrides(): CmsOverrides {
  try {
    const raw = localStorage.getItem(CMS_KEY);
    if (!raw) return defaultCmsOverrides();
    const parsed = JSON.parse(raw) as Partial<CmsOverrides>;
    return {
      vocab: Array.isArray(parsed.vocab) ? parsed.vocab : [],
      grammar: Array.isArray(parsed.grammar) ? parsed.grammar : [],
      reading: Array.isArray(parsed.reading) ? parsed.reading : [],
      speaking: Array.isArray(parsed.speaking) ? parsed.speaking : [],
      mockQuestions: Array.isArray(parsed.mockQuestions) ? parsed.mockQuestions : [],
      deletedIds: Array.isArray(parsed.deletedIds) ? parsed.deletedIds : [],
    };
  } catch {
    return defaultCmsOverrides();
  }
}

export function saveCmsOverrides(next: CmsOverrides): void {
  try {
    localStorage.setItem(CMS_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
}

export function upsertCmsVocab(item: VocabItem): CmsOverrides {
  const cms = loadCmsOverrides();
  const vocab = [item, ...cms.vocab.filter((v) => v.id !== item.id)];
  const next = { ...cms, vocab, deletedIds: cms.deletedIds.filter((id) => id !== item.id) };
  saveCmsOverrides(next);
  return next;
}

export function upsertCmsGrammar(item: GrammarPoint): CmsOverrides {
  const cms = loadCmsOverrides();
  const grammar = [item, ...cms.grammar.filter((g) => g.id !== item.id)];
  const next = { ...cms, grammar, deletedIds: cms.deletedIds.filter((id) => id !== item.id) };
  saveCmsOverrides(next);
  return next;
}

export function upsertCmsReading(item: ReadingPassage): CmsOverrides {
  const cms = loadCmsOverrides();
  const reading = [item, ...cms.reading.filter((r) => r.id !== item.id)];
  const next = { ...cms, reading, deletedIds: cms.deletedIds.filter((id) => id !== item.id) };
  saveCmsOverrides(next);
  return next;
}

export function upsertCmsSpeaking(item: SpeakingPrompt): CmsOverrides {
  const cms = loadCmsOverrides();
  const speaking = [item, ...cms.speaking.filter((s) => s.id !== item.id)];
  const next = { ...cms, speaking, deletedIds: cms.deletedIds.filter((id) => id !== item.id) };
  saveCmsOverrides(next);
  return next;
}

export function upsertCmsMockQuestion(examId: string, question: MockQuestion): CmsOverrides {
  const cms = loadCmsOverrides();
  const filtered = cms.mockQuestions.filter((m) => m.question.id !== question.id);
  const next = {
    ...cms,
    mockQuestions: [{ examId, question }, ...filtered],
    deletedIds: cms.deletedIds.filter((id) => id !== question.id),
  };
  saveCmsOverrides(next);
  return next;
}

export function deleteCmsItem(id: string): CmsOverrides {
  const cms = loadCmsOverrides();
  const next: CmsOverrides = {
    vocab: cms.vocab.filter((v) => v.id !== id),
    grammar: cms.grammar.filter((g) => g.id !== id),
    reading: cms.reading.filter((r) => r.id !== id),
    speaking: cms.speaking.filter((s) => s.id !== id),
    mockQuestions: cms.mockQuestions.filter((m) => m.question.id !== id),
    deletedIds: cms.deletedIds.includes(id) ? cms.deletedIds : [...cms.deletedIds, id],
  };
  saveCmsOverrides(next);
  return next;
}

export function getCustomVocabForLevel(level: HskLevel): VocabItem[] {
  const cms = loadCmsOverrides();
  const deleted = new Set(cms.deletedIds);
  return cms.vocab.filter((v) => v.level === level && !deleted.has(v.id));
}

export function getMergedGrammar(level: HskLevel): GrammarPoint[] {
  const cms = loadCmsOverrides();
  const deleted = new Set(cms.deletedIds);
  const customIds = new Set(cms.grammar.map((g) => g.id));
  const base = GRAMMAR_BANK.filter((g) => g.level === level && !deleted.has(g.id) && !customIds.has(g.id));
  const custom = cms.grammar.filter((g) => g.level === level && !deleted.has(g.id));
  return [...custom, ...base];
}

export function getMergedReading(level: HskLevel): ReadingPassage[] {
  const cms = loadCmsOverrides();
  const deleted = new Set(cms.deletedIds);
  const customIds = new Set(cms.reading.map((r) => r.id));
  const base = READING_PASSAGES.filter((r) => r.level === level && !deleted.has(r.id) && !customIds.has(r.id));
  const custom = cms.reading.filter((r) => r.level === level && !deleted.has(r.id));
  return [...custom, ...base];
}

export function getMergedSpeaking(level: HskLevel): SpeakingPrompt[] {
  const cms = loadCmsOverrides();
  const deleted = new Set(cms.deletedIds);
  const customIds = new Set(cms.speaking.map((s) => s.id));
  const base = SPEAKING_PROMPTS.filter((s) => s.level === level && !deleted.has(s.id) && !customIds.has(s.id));
  const custom = cms.speaking.filter((s) => s.level === level && !deleted.has(s.id));
  return [...custom, ...base];
}

export function getMergedMocks(level: HskLevel, standard?: CurriculumStandard): MockExam[] {
  const cms = loadCmsOverrides();
  const deleted = new Set(cms.deletedIds);
  const exams = standard ? getMockExams(level, standard) : MOCK_EXAMS.filter((m) => m.level === level);
  return exams.map((ex) => {
    const added = cms.mockQuestions
      .filter((mq) => mq.examId === ex.id && !deleted.has(mq.question.id))
      .map((mq) => mq.question);
    const addedIds = new Set(added.map((q) => q.id));
    const baseQs = ex.questions.filter((q) => !deleted.has(q.id) && !addedIds.has(q.id));
    return { ...ex, questions: [...baseQs, ...added] };
  });
}
