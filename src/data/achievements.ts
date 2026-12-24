import { AchievementDef } from '../types/lms';

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first-lesson',
    title: 'First Step',
    description: 'Complete your first interactive lesson in any course.',
    xpBonus: 50,
    icon: 'book',
    criteriaLabel: '1 lesson completed',
    getProgress: (state) => {
      const current = Math.min(state.completedLessonIds.length, 1);
      return { current, target: 1, unlocked: current >= 1 };
    },
  },
  {
    id: 'lab-tinkerer',
    title: 'Hands-On Explorer',
    description: 'Experiment with controls inside 3 different interactive lesson labs.',
    xpBonus: 80,
    icon: 'layers',
    criteriaLabel: '3 interactive labs explored',
    getProgress: (state) => {
      const current = Math.min(state.labsExploredIds.length, 3);
      return { current, target: 3, unlocked: current >= 3 };
    },
  },
  {
    id: 'combo-master',
    title: 'Unbroken Rhythm',
    description: 'Answer 4 quiz questions correctly in a row during a single session.',
    xpBonus: 120,
    icon: 'zap',
    criteriaLabel: '4x answer combo',
    getProgress: (state) => {
      const current = Math.min(state.bestCombo, 4);
      return { current, target: 4, unlocked: current >= 4 };
    },
  },
  {
    id: 'quiz-ace',
    title: 'Sharp Recall',
    description: 'Score 85% or higher on any course quiz or daily challenge.',
    xpBonus: 150,
    icon: 'target',
    criteriaLabel: '85%+ quiz accuracy',
    getProgress: (state) => {
      const best = state.quizAttempts.reduce((max, a) => Math.max(max, a.accuracy), 0);
      return { current: Math.min(best, 85), target: 85, unlocked: best >= 85 };
    },
  },
  {
    id: 'streak-builder',
    title: 'Consistent Cadence',
    description: 'Maintain an active study streak of 5 consecutive days.',
    xpBonus: 140,
    icon: 'flame',
    criteriaLabel: '5-day study streak',
    getProgress: (state) => {
      const current = Math.min(state.streakDays, 5);
      return { current, target: 5, unlocked: current >= 5 };
    },
  },
  {
    id: 'note-taker',
    title: 'Active Annotator',
    description: 'Save personal study notes across 2 different lessons.',
    xpBonus: 70,
    icon: 'compass',
    criteriaLabel: '2 lesson notes saved',
    getProgress: (state) => {
      const count = Object.values(state.notesByLessonId).filter((n) => n.trim().length >= 8).length;
      return { current: Math.min(count, 2), target: 2, unlocked: count >= 2 };
    },
  },
  {
    id: 'deep-scholar',
    title: 'Dedicated Learner',
    description: 'Complete 8 lessons across any combination of subjects.',
    xpBonus: 200,
    icon: 'sparkles',
    criteriaLabel: '8 lessons completed',
    getProgress: (state) => {
      const current = Math.min(state.completedLessonIds.length, 8);
      return { current, target: 8, unlocked: current >= 8 };
    },
  },
  {
    id: 'multi-discipline',
    title: 'Broad Perspective',
    description: 'Enroll in at least 3 courses to build a cross-disciplinary path.',
    xpBonus: 100,
    icon: 'award',
    criteriaLabel: '3 courses enrolled',
    getProgress: (state, totalCourses) => {
      const target = Math.min(3, totalCourses);
      const current = Math.min(state.enrolledCourseIds.length, target);
      return { current, target, unlocked: current >= target };
    },
  },
];

export function computeLevel(xp: number): {
  level: number;
  title: string;
  currentXp: number;
  nextLevelXp: number;
  progressPct: number;
} {
  const step = 300;
  const level = Math.floor(xp / step) + 1;
  const currentXp = xp % step;
  const progressPct = Math.round((currentXp / step) * 100);
  const titles = [
    'Curious Beginner',
    'Active Learner',
    'Steady Builder',
    'Systems Thinker',
    'Applied Practitioner',
    'Master Scholar',
  ];
  const title = titles[Math.min(level - 1, titles.length - 1)];
  return { level, title, currentXp, nextLevelXp: step, progressPct };
}
