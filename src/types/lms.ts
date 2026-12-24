export type NavTab = 'discover' | 'learning' | 'quizzes' | 'achievements';

export type CourseCategory = 'All' | 'Design' | 'Computer Science' | 'Science' | 'Strategy';

export type Difficulty = 'Foundation' | 'Intermediate' | 'Advanced';

export type SimulationKind =
  | 'contrast-scale'
  | 'sorting-visualizer'
  | 'wave-interference'
  | 'neuron-activation'
  | 'balance-bias'
  | 'compound-growth';

export interface LessonConcept {
  heading: string;
  body: string;
  formula?: string;
}

export interface Lesson {
  id: string;
  title: string;
  durationMin: number;
  xpReward: number;
  summary: string;
  concepts: LessonConcept[];
  takeaway: string;
  simulation?: SimulationKind;
}

export interface MultipleChoiceQuestion {
  id: string;
  type: 'multiple-choice';
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  xp: number;
}

export interface OrderSequenceQuestion {
  id: string;
  type: 'order-sequence';
  prompt: string;
  items: { id: string; label: string }[];
  correctOrder: string[];
  explanation: string;
  xp: number;
}

export interface MatchPairsQuestion {
  id: string;
  type: 'match-pairs';
  prompt: string;
  pairs: { id: string; term: string; definition: string }[];
  explanation: string;
  xp: number;
}

export interface FillBlankQuestion {
  id: string;
  type: 'fill-blank';
  prompt: string;
  sentenceParts: string[];
  tokens: string[];
  correctTokens: string[];
  explanation: string;
  xp: number;
}

export type QuizQuestion =
  | MultipleChoiceQuestion
  | OrderSequenceQuestion
  | MatchPairsQuestion
  | FillBlankQuestion;

export interface Flashcard {
  id: string;
  front: string;
  back: string;
  hint: string;
}

export interface Course {
  id: string;
  title: string;
  subtitle: string;
  category: Exclude<CourseCategory, 'All'>;
  difficulty: Difficulty;
  instructor: string;
  instructorRole: string;
  rating: number;
  enrolledCount: number;
  totalMinutes: number;
  coverImage?: string;
  coverVariant?: 'compound-curve';
  accentHex: string;
  lessons: Lesson[];
  quiz: QuizQuestion[];
  flashcards: Flashcard[];
}

export interface QuizAttempt {
  id: string;
  courseId: string;
  courseTitle: string;
  mode: 'practice' | 'blitz' | 'daily';
  score: number;
  total: number;
  accuracy: number;
  bestCombo: number;
  xpEarned: number;
  completedAt: string;
}

export interface ActivityDay {
  dayKey: string; // e.g. '2026-12-24'
  label: string;  // e.g. 'Mon'
  xp: number;
  minutes: number;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  xpBonus: number;
  icon: 'compass' | 'flame' | 'zap' | 'award' | 'book' | 'target' | 'layers' | 'sparkles';
  criteriaLabel: string;
  getProgress: (state: StudentState, totalCourses: number) => { current: number; target: number; unlocked: boolean };
}

export interface StudentState {
  enrolledCourseIds: string[];
  completedLessonIds: string[];
  masteredFlashcardIds: string[];
  notesByLessonId: Record<string, string>;
  quizAttempts: QuizAttempt[];
  labsExploredIds: string[];
  xp: number;
  streakDays: number;
  bestCombo: number;
  dailyGoalMinutes: number;
  todayMinutes: number;
  lastActiveDate: string;
  weeklyActivity: ActivityDay[];
  theme: 'light' | 'dark';
  activeCourseId: string | null;
  activeLessonId: string | null;
}

export interface XpToastMessage {
  id: string;
  amount: number;
  label: string;
  tone: 'xp' | 'combo' | 'badge' | 'complete';
}
