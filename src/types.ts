export type HskLevel = 1 | 2 | 3 | 4 | 5 | 6;

export type CurriculumStandard = 'HSK 3.0' | 'HSK 2.0';

export type StudyModuleId = 'vocab' | 'grammar' | 'reading' | 'writing' | 'speaking' | 'mock';

export type AppTab =
  | 'overview'
  | 'vocab'
  | 'grammar'
  | 'reading'
  | 'writing'
  | 'speaking'
  | 'mock'
  | 'progress'
  | 'ranking'
  | 'analytics'
  | 'admin'
  | 'auth'
  | 'privacy';

export type MasteryState = 'new' | 'learning' | 'mastered';

export type UserRole = 'admin' | 'learner';

export interface ModuleGoal {
  targetScore: number; // e.g., 160 / 200 or 240 / 300
  totalScore: number; // 200 or 300
  durationDays: number; // e.g., 30, 60, 90 days
  dailyMinutes: number; // e.g., 30, 45, 60, 90 mins/day
  confirmedAt: string;
}

export interface LevelMeta {
  level: HskLevel;
  standard: CurriculumStandard;
  textbookName: string;
  title: string;
  cefr: string;
  officialWordTarget: number;
  cumulativeWords: number;
  examMinutes: number;
  passingScore: number;
  totalScore: number;
  sectionsSummary: string;
  focusDescription: string;
  dailyTasks: { id: string; label: string; tab: AppTab }[];
}

export interface VocabItem {
  id: string;
  level: HskLevel;
  lesson: number;
  hanzi: string;
  traditional?: string;
  pinyin: string;
  pos: string;
  radical: string;
  hanViet: string;
  meaningVi: string;
  meaningEn: string;
  standard?: CurriculumStandard;
  classifiers?: string[];
  exampleZh?: string;
  examplePy?: string;
  exampleVi?: string;
}

export interface GrammarPoint {
  id: string;
  level: HskLevel;
  lessonRef?: string;
  pattern: string;
  title: string;
  explanation: string;
  examples: { zh: string; py: string; vi: string }[];
  commonMistake: { wrong: string; right: string; note: string };
  quiz: {
    prompt: string;
    options: string[];
    answerIndex: number;
    explanation: string;
  };
}

export interface ReadingSentence {
  zh: string;
  py: string;
  vi: string;
}

export interface ReadingPassage {
  id: string;
  level: HskLevel;
  lessonRef?: string;
  titleZh: string;
  titlePy: string;
  titleVi: string;
  topic: string;
  sentences: ReadingSentence[];
  keyWords: { hanzi: string; pinyin: string; meaning: string }[];
  questions: {
    id: string;
    promptZh: string;
    promptVi: string;
    options: string[];
    answerIndex: number;
    explanation: string;
  }[];
}

export type WritingKind = 'order' | 'sentence' | 'paragraph' | 'summary';

export interface WritingPrompt {
  id: string;
  level: HskLevel;
  lessonRef?: string;
  kind: WritingKind;
  title: string;
  instruction: string;
  sourceText?: string;
  scrambledParts?: string[];
  keywords?: string[];
  minChars: number;
  maxChars: number;
  suggestedMinutes: number;
  sampleAnswer: string;
  sampleNote: string;
  rubricChecks: string[];
}

export interface SpeakingPrompt {
  id: string;
  level: HskLevel;
  lessonRef?: string;
  kind: 'repeat' | 'read-aloud' | 'answer' | 'listening-dialogue';
  title: string;
  instruction: string;
  audioZh: string;
  audioPy: string;
  promptVi: string;
  referenceZh: string;
  referencePy: string;
  prepSeconds: number;
  speakSeconds: number;
}

export interface MockQuestion {
  id: string;
  section: 'listening' | 'reading' | 'writing';
  partTitle?: string;
  promptZh: string;
  promptPy?: string;
  audioZh?: string;
  options?: string[];
  answerIndex?: number;
  writingMinChars?: number;
  writingKeywords?: string[];
  sampleAnswer?: string;
  explanation: string;
}

export interface MockExam {
  id: string;
  level: HskLevel;
  standard: CurriculumStandard;
  examNumber: number;
  title: string;
  description?: string;
  durationMinutes: number;
  questions: MockQuestion[];
}

export interface SavedWriting {
  id: string;
  promptId: string;
  level: HskLevel;
  title: string;
  content: string;
  charCount: number;
  layoutIssues: number;
  selfChecksDone: number;
  selfChecksTotal: number;
  savedAt: string;
}

export interface SavedMockAttempt {
  id: string;
  examId: string;
  standard?: CurriculumStandard;
  level: HskLevel;
  title: string;
  objectiveCorrect: number;
  objectiveTotal: number;
  listeningCorrect?: number;
  listeningTotal?: number;
  readingCorrect?: number;
  readingTotal?: number;
  scorePercent: number;
  writingScore?: number;
  writingChars: number;
  writingMinChars?: number;
  completedAt: string;
}

export interface SavedPracticeSession {
  id: string;
  tab: Exclude<StudyModuleId, 'mock'>;
  level: HskLevel;
  label: string;
  itemId?: string;
  savedAt: string;
}

export type AuthProviderKind = 'email' | 'google' | 'apple';

export interface UserAccount {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  provider: AuthProviderKind;
  passwordHash?: string;
  privacyConsentVersion: string;
  privacyConsentAt: string;
  termsAcceptedVersion?: string;
  dataProcessingAccepted?: boolean;
  ageConfirmed?: boolean;
  marketingOptIn?: boolean;
  createdAt: string;
  lastLoginAt: string;
  status: 'active' | 'suspended';
  loginCount: number;
}

export interface VisitEvent {
  id: string;
  timestamp: string;
  day: string; // YYYY-MM-DD
  week: string; // YYYY-Www
  month: string; // YYYY-MM
  uid: string;
  displayName: string;
  tab: AppTab;
  level: HskLevel;
}

export type ActivityAction =
  | 'register'
  | 'login'
  | 'logout'
  | 'consent_accepted'
  | 'status_changed'
  | 'role_changed'
  | 'account_deleted'
  | 'data_exported'
  | 'goal_set'
  | 'admin_action'
  | 'grammar_done'
  | 'reading_done'
  | 'writing_saved'
  | 'mock_completed'
  | 'level_switch';

export interface ActivityEvent {
  id: string;
  timestamp: string;
  uid: string;
  displayName: string;
  action: ActivityAction;
  detail: string;
  level?: HskLevel;
}

export interface LeaderboardEntry {
  uid: string;
  displayName: string;
  provider: AuthProviderKind | 'guest';
  vocabMastered: number;
  grammarDone: number;
  readingDone: number;
  writingsSaved: number;
  mockCount: number;
  avgMockScore: number;
  totalPoints: number;
  lastActiveAt: string;
}

export interface StudyStore {
  examDate: string;
  examLevel: HskLevel;
  moduleGoals: Record<string, ModuleGoal>; // key: `${level}:${module}`
  dailyChecks: Record<string, string[]>; // key: "YYYY-MM-DD:lv" -> task ids
  vocabMastery: Record<string, MasteryState>;
  grammarDone: Record<string, boolean>;
  readingDone: Record<string, boolean>;
  writingDrafts: Record<string, string>;
  savedWritings: SavedWriting[];
  mockAttempts: SavedMockAttempt[];
  speakingDone: Record<string, number>; // promptId -> best accuracy %
  savedPracticeSessions?: SavedPracticeSession[];
}
