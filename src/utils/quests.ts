import { GRAMMAR_BANK } from '../data/grammar';
import { getMockExams } from '../data/mocks';
import { READING_PASSAGES } from '../data/reading';
import { VOCAB_BANK } from '../data/vocab';
import type { CurriculumStandard, HskLevel, OnboardingProfile, StudyModuleId } from '../types';

export interface QuestQuestion {
  id: string;
  prompt: string;
  promptSub?: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

export interface QuestGradeResult {
  correct: number;
  total: number;
  scorePercent: number;
  passed: boolean; // >= 70%
  wrongIndices: number[];
}

export const QUEST_PASS_THRESHOLD = 70;

export function gradeQuestSubmission(
  questions: QuestQuestion[],
  pickedByQuestionId: Record<string, number>
): QuestGradeResult {
  if (questions.length === 0) {
    return { correct: 0, total: 0, scorePercent: 100, passed: true, wrongIndices: [] };
  }
  let correct = 0;
  const wrongIndices: number[] = [];
  questions.forEach((q, idx) => {
    if (pickedByQuestionId[q.id] === q.answerIndex) {
      correct += 1;
    } else {
      wrongIndices.push(idx);
    }
  });
  const scorePercent = Math.round((correct / questions.length) * 100);
  return {
    correct,
    total: questions.length,
    scorePercent,
    passed: scorePercent >= QUEST_PASS_THRESHOLD,
    wrongIndices,
  };
}

/** Build a 4-question interactive micro-test tailored to the task tab and HSK level. */
export function buildMicroTestForTask(
  taskTab: StudyModuleId | 'overview' | string,
  level: HskLevel,
  standard: CurriculumStandard
): QuestQuestion[] {
  if (taskTab === 'vocab') {
    const pool = VOCAB_BANK.filter((v) => v.level === level);
    const slice = pool.slice(0, 4);
    return slice.map((item, idx) => {
      const distractors = pool
        .filter((other) => other.id !== item.id)
        .slice(0, 2)
        .map((d) => d.meaning);
      const options = [item.meaning, ...distractors];
      const answerIndex = idx % options.length;
      if (answerIndex !== 0) {
        const tmp = options[0];
        options[0] = options[answerIndex];
        options[answerIndex] = tmp;
      }
      return {
        id: `q-v-${item.id}`,
        prompt: `Nghĩa đúng của từ “${item.hanzi}” (${item.pinyin}) là gì?`,
        promptSub: item.exampleZh ? `Ví dụ: ${item.exampleZh}` : undefined,
        options,
        answerIndex,
        explanation: `${item.hanzi} (${item.pinyin}) có nghĩa là: ${item.meaning}.`,
      };
    });
  }

  if (taskTab === 'grammar') {
    const gList = GRAMMAR_BANK.filter((g) => g.level === level).slice(0, 4);
    return gList.map((g) => ({
      id: `q-g-${g.id}`,
      prompt: `${g.title}: ${g.quiz.prompt}`,
      promptSub: g.pattern,
      options: g.quiz.options,
      answerIndex: g.quiz.answerIndex,
      explanation: g.quiz.explanation,
    }));
  }

  if (taskTab === 'reading') {
    const passages = READING_PASSAGES.filter((r) => r.level === level);
    const out: QuestQuestion[] = [];
    for (const p of passages) {
      const textPreview = p.sentences.map((s) => s.zh).join(' ');
      for (const q of p.questions) {
        out.push({
          id: `q-r-${q.id}`,
          prompt: q.promptZh,
          promptSub: `Đoạn đọc: ${textPreview.slice(0, 110)}${textPreview.length > 110 ? '…' : ''}`,
          options: q.options,
          answerIndex: q.answerIndex,
          explanation: q.explanation,
        });
        if (out.length >= 4) return out;
      }
    }
    return out;
  }

  // Speaking / Writing / Mock fallback: use real objective questions from mock exams of this level & standard
  const exams = getMockExams(level, standard);
  const objQs = exams
    .flatMap((ex) => ex.questions)
    .filter((q) => q.section !== 'writing' && q.options && q.answerIndex !== undefined)
    .slice(0, 4);

  return objQs.map((q) => ({
    id: `q-m-${q.id}`,
    prompt: q.promptZh,
    promptSub: q.audioZh ? `Nội dung nghe: ${q.audioZh}` : undefined,
    options: q.options ?? [],
    answerIndex: q.answerIndex ?? 0,
    explanation: q.explanation,
  }));
}

export interface ScheduledDayPlan {
  dayOffset: number;
  dateLabel: string;
  focusTitle: string;
  tasksSummary: string;
  targetMinutes: number;
}

/** Generate a 7-day preview roadmap based on user's onboarding goal and level. */
export function buildUpcomingSchedule(
  level: HskLevel,
  standard: CurriculumStandard,
  onboarding: OnboardingProfile,
  baseDateIso: string
): ScheduledDayPlan[] {
  const [y, m, d] = baseDateIso.split('-').map(Number);
  const goalLabels: Record<OnboardingProfile['goalType'], string> = {
    certificate: 'Luyện thi chứng chỉ',
    communication: 'Phản xạ giao tiếp',
    work: 'Ứng dụng công việc',
  };
  const themes = [
    `Từ vựng nền tảng HSK ${level} (${standard})`,
    `Mẫu câu & Ngữ pháp trọng tâm`,
    `Đọc hiểu & Tra từ ngữ cảnh`,
    `Nghe hiểu & Phát âm chuẩn thanh điệu`,
    `Luyện viết & Ghép câu 方格纸`,
    `Ôn tập tổng hợp giữa tuần`,
    `Kiểm tra thử & Củng cố lỗ hổng`,
  ];

  return themes.map((theme, idx) => {
    const dt = new Date(y, m - 1, d + idx);
    const label =
      idx === 0
        ? 'Hôm nay'
        : idx === 1
        ? 'Ngày mai'
        : `${String(dt.getDate()).padStart(2, '0')}/${String(dt.getMonth() + 1).padStart(2, '0')}`;
    return {
      dayOffset: idx,
      dateLabel: label,
      focusTitle: theme,
      tasksSummary: `${goalLabels[onboarding.goalType]} · Hoàn thành Micro-test đạt ≥70%`,
      targetMinutes: onboarding.dailyMinutes || 30,
    };
  });
}
