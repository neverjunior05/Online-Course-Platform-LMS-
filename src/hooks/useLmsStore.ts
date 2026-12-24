import { useCallback, useEffect, useState } from 'react';
import { ActivityDay, QuizAttempt, StudentState } from '../types/lms';

const STORAGE_KEY = 'cadence_lms_state_v1';

function getDayKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function buildInitialWeeklyActivity(): ActivityDay[] {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const seedXp = [0, 75, 110, 45, 95, 140, 60];
  const seedMin = [0, 16, 24, 11, 20, 28, 12];
  const result: ActivityDay[] = [];
  const today = new Date();

  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const isToday = i === 0;
    result.push({
      dayKey: getDayKey(d),
      label: isToday ? 'Today' : days[d.getDay()],
      xp: isToday ? 60 : seedXp[6 - i],
      minutes: isToday ? 12 : seedMin[6 - i],
    });
  }
  return result;
}

export function createInitialState(): StudentState {
  const todayKey = getDayKey(new Date());
  return {
    enrolledCourseIds: ['design-systems', 'visual-algorithms'],
    completedLessonIds: ['ds-1'],
    masteredFlashcardIds: ['ds-f1'],
    notesByLessonId: {
      'ds-1': 'Major Third (1.250) pairs cleanly with 16px body prose. Keep WCAG AA >= 4.5:1 for all standard labels.',
    },
    quizAttempts: [
      {
        id: 'seed-attempt-1',
        courseId: 'design-systems',
        courseTitle: 'Design Systems & Visual Hierarchy',
        mode: 'practice',
        score: 4,
        total: 5,
        accuracy: 80,
        bestCombo: 3,
        xpEarned: 210,
        completedAt: new Date(Date.now() - 1000 * 60 * 60 * 18).toISOString(),
      },
    ],
    labsExploredIds: ['contrast-scale'],
    xp: 270,
    streakDays: 3,
    bestCombo: 3,
    dailyGoalMinutes: 30,
    todayMinutes: 12,
    lastActiveDate: todayKey,
    weeklyActivity: buildInitialWeeklyActivity(),
    theme: 'light',
    activeCourseId: 'design-systems',
    activeLessonId: 'ds-2',
  };
}

function loadState(): StudentState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<StudentState>;
    const fallback = createInitialState();
    return {
      ...fallback,
      ...parsed,
      enrolledCourseIds: Array.isArray(parsed.enrolledCourseIds)
        ? parsed.enrolledCourseIds
        : fallback.enrolledCourseIds,
      completedLessonIds: Array.isArray(parsed.completedLessonIds)
        ? parsed.completedLessonIds
        : fallback.completedLessonIds,
      masteredFlashcardIds: Array.isArray(parsed.masteredFlashcardIds)
        ? parsed.masteredFlashcardIds
        : fallback.masteredFlashcardIds,
      labsExploredIds: Array.isArray(parsed.labsExploredIds)
        ? parsed.labsExploredIds
        : fallback.labsExploredIds,
      quizAttempts: Array.isArray(parsed.quizAttempts)
        ? parsed.quizAttempts
        : fallback.quizAttempts,
      weeklyActivity:
        Array.isArray(parsed.weeklyActivity) && parsed.weeklyActivity.length === 7
          ? parsed.weeklyActivity
          : fallback.weeklyActivity,
      notesByLessonId:
        parsed.notesByLessonId && typeof parsed.notesByLessonId === 'object'
          ? parsed.notesByLessonId
          : fallback.notesByLessonId,
    };
  } catch {
    return createInitialState();
  }
}

function addActivityToday(
  state: StudentState,
  xpDelta: number,
  minutesDelta: number
): Pick<StudentState, 'weeklyActivity' | 'todayMinutes' | 'streakDays' | 'lastActiveDate'> {
  const todayKey = getDayKey(new Date());
  const nextActivity = state.weeklyActivity.map((day, idx) =>
    idx === state.weeklyActivity.length - 1
      ? {
          ...day,
          dayKey: todayKey,
          label: 'Today',
          xp: Math.max(0, day.xp + xpDelta),
          minutes: Math.max(0, day.minutes + minutesDelta),
        }
      : day
  );
  const streakDays = state.lastActiveDate === todayKey ? state.streakDays : state.streakDays + 1;
  return {
    weeklyActivity: nextActivity,
    todayMinutes: state.todayMinutes + minutesDelta,
    streakDays: Math.max(1, streakDays),
    lastActiveDate: todayKey,
  };
}

export function useLmsStore() {
  const [state, setState] = useState<StudentState>(() => loadState());

  // Persist to localStorage whenever state updates
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors gracefully
    }
  }, [state]);

  // Apply Tailwind v4 .dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.theme]);

  const toggleEnroll = useCallback((courseId: string) => {
    setState((prev) => {
      const exists = prev.enrolledCourseIds.includes(courseId);
      const enrolledCourseIds = exists
        ? prev.enrolledCourseIds.filter((id) => id !== courseId)
        : [...prev.enrolledCourseIds, courseId];
      return { ...prev, enrolledCourseIds };
    });
  }, []);

  const ensureEnrolled = useCallback((courseId: string) => {
    setState((prev) => {
      if (prev.enrolledCourseIds.includes(courseId)) return prev;
      return { ...prev, enrolledCourseIds: [...prev.enrolledCourseIds, courseId] };
    });
  }, []);

  const openLesson = useCallback((courseId: string, lessonId: string) => {
    setState((prev) => ({
      ...prev,
      enrolledCourseIds: prev.enrolledCourseIds.includes(courseId)
        ? prev.enrolledCourseIds
        : [...prev.enrolledCourseIds, courseId],
      activeCourseId: courseId,
      activeLessonId: lessonId,
    }));
  }, []);

  const completeLesson = useCallback((lessonId: string, xpReward: number, durationMin: number) => {
    let awarded = false;
    setState((prev) => {
      if (prev.completedLessonIds.includes(lessonId)) return prev;
      awarded = true;
      const activity = addActivityToday(prev, xpReward, Math.max(4, Math.round(durationMin * 0.6)));
      return {
        ...prev,
        ...activity,
        completedLessonIds: [...prev.completedLessonIds, lessonId],
        xp: prev.xp + xpReward,
      };
    });
    return awarded;
  }, []);

  const saveNote = useCallback((lessonId: string, note: string) => {
    setState((prev) => ({
      ...prev,
      notesByLessonId: {
        ...prev.notesByLessonId,
        [lessonId]: note,
      },
    }));
  }, []);

  const recordLabExplored = useCallback((labId: string) => {
    let isNew = false;
    setState((prev) => {
      if (prev.labsExploredIds.includes(labId)) return prev;
      isNew = true;
      const activity = addActivityToday(prev, 25, 2);
      return {
        ...prev,
        ...activity,
        labsExploredIds: [...prev.labsExploredIds, labId],
        xp: prev.xp + 25,
      };
    });
    return isNew;
  }, []);

  const recordQuizAttempt = useCallback((attempt: QuizAttempt) => {
    setState((prev) => {
      const activity = addActivityToday(prev, attempt.xpEarned, Math.max(3, attempt.total));
      return {
        ...prev,
        ...activity,
        quizAttempts: [attempt, ...prev.quizAttempts].slice(0, 25),
        xp: prev.xp + attempt.xpEarned,
        bestCombo: Math.max(prev.bestCombo, attempt.bestCombo),
      };
    });
  }, []);

  const toggleFlashcardMastered = useCallback((cardId: string, mastered: boolean) => {
    setState((prev) => {
      const has = prev.masteredFlashcardIds.includes(cardId);
      if (mastered && !has) {
        const activity = addActivityToday(prev, 10, 1);
        return {
          ...prev,
          ...activity,
          masteredFlashcardIds: [...prev.masteredFlashcardIds, cardId],
          xp: prev.xp + 10,
        };
      }
      if (!mastered && has) {
        return {
          ...prev,
          masteredFlashcardIds: prev.masteredFlashcardIds.filter((id) => id !== cardId),
        };
      }
      return prev;
    });
  }, []);

  const setDailyGoal = useCallback((minutes: number) => {
    setState((prev) => ({ ...prev, dailyGoalMinutes: minutes }));
  }, []);

  const toggleTheme = useCallback(() => {
    setState((prev) => ({ ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' }));
  }, []);

  const resetProgress = useCallback(() => {
    const fresh: StudentState = {
      ...createInitialState(),
      enrolledCourseIds: ['design-systems'],
      completedLessonIds: [],
      masteredFlashcardIds: [],
      notesByLessonId: {},
      quizAttempts: [],
      labsExploredIds: [],
      xp: 0,
      streakDays: 1,
      bestCombo: 0,
      todayMinutes: 0,
      weeklyActivity: buildInitialWeeklyActivity().map((day) => ({
        ...day,
        xp: 0,
        minutes: 0,
      })),
    };
    setState(fresh);
  }, []);

  return {
    state,
    toggleEnroll,
    ensureEnrolled,
    openLesson,
    completeLesson,
    saveNote,
    recordLabExplored,
    recordQuizAttempt,
    toggleFlashcardMastered,
    setDailyGoal,
    toggleTheme,
    resetProgress,
  };
}
