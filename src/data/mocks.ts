import type { CurriculumStandard, HskLevel, MockExam } from '../types';
import { MOCK_EXAMS_HSK2 } from './mocksHsk2';
import { MOCK_EXAMS_HSK3 } from './mocksHsk3';

export { MOCK_EXAMS_HSK2, MOCK_EXAMS_HSK3 };

// All 24 mock exams: 12 HSK 3.0 (2 per level 1–6) + 12 HSK 2.0 (2 per level 1–6)
export const MOCK_EXAMS: MockExam[] = [...MOCK_EXAMS_HSK3, ...MOCK_EXAMS_HSK2];

export function getMockExams(level: HskLevel, standard?: CurriculumStandard): MockExam[] {
  return MOCK_EXAMS.filter(
    (m) => m.level === level && (!standard || m.standard === standard)
  );
}
