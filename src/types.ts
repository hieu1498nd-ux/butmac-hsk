export type HskLevel = 1 | 2 | 3 | 4 | 5 | 6;

export type CurriculumStandard = 'HSK 3.0' | 'HSK 2.0';

export type UiLanguage = 'vi' | 'en' | 'ko' | 'ja';

export type VoiceGender = 'female' | 'male';

export type SpeechSpeed = 0.75 | 1 | 1.25;

export type StudyModuleId = 'vocab' | 'grammar' | 'reading' | 'writing' | 'speaking' | 'mock';

export type AppTab =
  | 'overview'
  | 'vocab'
  | 'grammar'
  | 'reading'
  | 'writing'
  | 'speaking'
  | 'mock'
  | 'profile'
  | 'progress'
  | 'ranking'
  | 'analytics'
  | 'admin'
  | 'auth'
  | 'privacy';

export type MasteryState = 'new' | 'learning' | 'mastered';

export type UserRole = 'admin' | 'learner';

export interface OnboardingProfile {
  completed: boolean;
  currentLevel: HskLevel;
  goalType: 'certificate' | 'communication' | 'work';
  dailyMinutes: number;
  standard: CurriculumStandard;
  completedAt?: string;
}

export interface QuestAttempt {
  questId: string;
  date: string;
  scorePercent: number;
  passed: boolean;
  attempts: number;
  lastAttemptAt: string;
}

export interface StreakState {
  current: number;
  longest: number;
  lastCompletedDate: string | null;
  xp: number;
  activityDates: Record<string, number>;
  missedResetFlag?: boolean;
  weekStartDate?: string;
}

export interface SystemSettings {
  learnerIdleMinutes: number;
  adminIdleMinutes: number;
  requireAdminPasswordChange: boolean;
}

export interface ModuleGoal {
  targetScore: number;
  totalScore: number;
  durationDays: number;
  dailyMinutes: number;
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
  mustChangePassword?: boolean;
  sessionExpiresAt?: string;
  rememberMe?: boolean;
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
  day: string;
  week: string;
  month: string;
  uid: string;
  displayName: string;
  tab: AppTab;
  level: HskLevel;
}

export type ActivityAction =
  | 'register'
  | 'login'
  | 'logout'
  | 'session_timeout'
  | 'consent_accepted'
  | 'status_changed'
  | 'role_changed'
  | 'account_deleted'
  | 'data_exported'
  | 'goal_set'
  | 'quest_completed'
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
  standard: CurriculumStandard;
  examDate: string;
  examDates: Partial<Record<HskLevel, string>>;
  examLevel: HskLevel;
  onboarding: OnboardingProfile;
  moduleGoals: Record<string, ModuleGoal>;
  dailyChecks: Record<string, string[]>;
  questResults: Record<string, QuestAttempt>;
  streak: StreakState;
  voiceGender: VoiceGender;
  speechRate: SpeechSpeed;
  vocabMastery: Record<string, MasteryState>;
  grammarDone: Record<string, boolean>;
  readingDone: Record<string, boolean>;
  writingDrafts: Record<string, string>;
  savedWritings: SavedWriting[];
  mockAttempts: SavedMockAttempt[];
  speakingDone: Record<string, number>;
}

export interface CmsOverrides {
  vocab: VocabItem[];
  grammar: GrammarPoint[];
  reading: ReadingPassage[];
  speaking: SpeakingPrompt[];
  mockQuestions: Array<{
    examId: string;
    question: MockQuestion;
  }>;
  deletedIds: string[];
}
