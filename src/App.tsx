import { useCallback, useRef, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { COURSES, getCourseById, getLessonById } from './data/courses';
import { useLmsStore } from './hooks/useLmsStore';
import { Lesson, NavTab, QuizAttempt, SimulationKind, XpToastMessage } from './types/lms';
import { TopNav } from './components/TopNav';
import { DiscoverView } from './components/DiscoverView';
import { MyLearningView } from './components/MyLearningView';
import { CourseLessonView } from './components/CourseLessonView';
import { QuizArenaView } from './components/QuizArenaView';
import { AchievementsView } from './components/AchievementsView';
import { XpToastStack } from './components/MotionPrimitives';

type ViewMode = NavTab | 'lesson';

export default function App() {
  const {
    state,
    toggleEnroll,
    openLesson,
    completeLesson,
    saveNote,
    recordLabExplored,
    recordQuizAttempt,
    toggleFlashcardMastered,
    setDailyGoal,
    toggleTheme,
    resetProgress,
  } = useLmsStore();

  const [view, setView] = useState<ViewMode>('discover');
  const [quizCourseRequest, setQuizCourseRequest] = useState<string | null>(null);
  const [quizDailyRequest, setQuizDailyRequest] = useState(false);
  const [toasts, setToasts] = useState<XpToastMessage[]>([]);
  const toastCounterRef = useRef(0);

  const pushToast = useCallback((toast: Omit<XpToastMessage, 'id'>) => {
    toastCounterRef.current += 1;
    const id = `toast-${toastCounterRef.current}`;
    setToasts((prev) => [...prev.slice(-2), { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 2900);
  }, []);

  const handleSelectTab = (tab: NavTab) => {
    setView(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenLesson = (courseId: string, lessonId: string) => {
    openLesson(courseId, lessonId);
    setView('lesson');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleContinueLearning = () => {
    const course = getCourseById(state.activeCourseId) || COURSES[0];
    const lesson =
      course.lessons.find((l) => !state.completedLessonIds.includes(l.id)) ||
      getLessonById(course, state.activeLessonId);
    handleOpenLesson(course.id, lesson.id);
  };

  const handleStartCourseQuiz = (courseId: string) => {
    setQuizDailyRequest(false);
    setQuizCourseRequest(courseId);
    setView('quizzes');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartDailyQuiz = () => {
    setQuizCourseRequest(null);
    setQuizDailyRequest(true);
    setView('quizzes');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCompleteLesson = (lesson: Lesson) => {
    const awarded = completeLesson(lesson.id, lesson.xpReward, lesson.durationMin);
    if (awarded) {
      pushToast({
        label: 'Lesson completed',
        amount: lesson.xpReward,
        tone: 'complete',
      });
    }
    return awarded;
  };

  const handleLabInteract = (labId: SimulationKind) => {
    const isNew = recordLabExplored(labId);
    if (isNew) {
      pushToast({
        label: 'Lab explored',
        amount: 25,
        tone: 'xp',
      });
    }
  };

  const handleRecordQuizAttempt = (attempt: QuizAttempt) => {
    recordQuizAttempt(attempt);
    pushToast({
      label: `Quiz finished (${attempt.accuracy}%)`,
      amount: attempt.xpEarned,
      tone: 'badge',
    });
  };

  const handleComboBurst = (combo: number, bonusXp: number) => {
    pushToast({
      label: `${combo}x answer streak`,
      amount: bonusXp,
      tone: 'combo',
    });
  };

  const activeCourse = getCourseById(state.activeCourseId) || COURSES[0];
  const activeLesson = getLessonById(activeCourse, state.activeLessonId);
  const activeNavTab: NavTab = view === 'lesson' ? 'learning' : view;

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#F7F8FA] dark:bg-[#0B1120] text-[#111827] dark:text-[#F1F5F9] transition-colors duration-200">
        <TopNav
          activeTab={activeNavTab}
          onSelectTab={handleSelectTab}
          onContinueLearning={handleContinueLearning}
        />

        <main className="flex-1">
          <AnimatePresence mode="wait">
            {view === 'discover' ? (
              <motion.div
                key="discover"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              >
                <DiscoverView
                  state={state}
                  onToggleEnroll={toggleEnroll}
                  onOpenLesson={handleOpenLesson}
                  onStartQuiz={handleStartCourseQuiz}
                  onStartDailyQuiz={handleStartDailyQuiz}
                  onToggleTheme={toggleTheme}
                  onNavigateAchievements={() => handleSelectTab('achievements')}
                />
              </motion.div>
            ) : null}

            {view === 'learning' ? (
              <motion.div
                key="learning"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              >
                <MyLearningView
                  state={state}
                  onOpenLesson={handleOpenLesson}
                  onStartQuiz={handleStartCourseQuiz}
                  onSetDailyGoal={setDailyGoal}
                  onNavigateDiscover={() => handleSelectTab('discover')}
                />
              </motion.div>
            ) : null}

            {view === 'lesson' ? (
              <motion.div
                key={`lesson-${activeCourse.id}-${activeLesson.id}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              >
                <CourseLessonView
                  course={activeCourse}
                  lesson={activeLesson}
                  completedLessonIds={state.completedLessonIds}
                  initialNote={state.notesByLessonId[activeLesson.id] || ''}
                  onSelectLesson={(lessonId) => handleOpenLesson(activeCourse.id, lessonId)}
                  onCompleteLesson={handleCompleteLesson}
                  onSaveNote={saveNote}
                  onLabInteract={handleLabInteract}
                  onBack={() => handleSelectTab('discover')}
                  onStartQuiz={handleStartCourseQuiz}
                />
              </motion.div>
            ) : null}

            {view === 'quizzes' ? (
              <motion.div
                key="quizzes"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              >
                <QuizArenaView
                  state={state}
                  initialCourseId={quizCourseRequest}
                  initialAutoDaily={quizDailyRequest}
                  onClearInitialQuiz={() => {
                    setQuizCourseRequest(null);
                    setQuizDailyRequest(false);
                  }}
                  onRecordAttempt={handleRecordQuizAttempt}
                  onToggleFlashcardMastered={(cardId, mastered) => {
                    const wasMastered = state.masteredFlashcardIds.includes(cardId);
                    toggleFlashcardMastered(cardId, mastered);
                    if (mastered && !wasMastered) {
                      pushToast({ label: 'Flashcard mastered', amount: 10, tone: 'xp' });
                    }
                  }}
                  onComboBurst={handleComboBurst}
                />
              </motion.div>
            ) : null}

            {view === 'achievements' ? (
              <motion.div
                key="achievements"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              >
                <AchievementsView
                  state={state}
                  onToggleTheme={toggleTheme}
                  onResetProgress={() => {
                    resetProgress();
                    pushToast({ label: 'Local progress reset', amount: 0, tone: 'xp' });
                  }}
                />
              </motion.div>
            ) : null}
          </AnimatePresence>
        </main>

        <footer className="border-t border-slate-200/80 dark:border-slate-800/80 py-8 mt-auto">
          <div className="max-w-[1280px] mx-auto px-5 md:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-display font-semibold text-sm text-slate-800 dark:text-slate-200">
              Cadence
            </span>
            <div className="flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => handleSelectTab('discover')}
                className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
              >
                Discover
              </button>
              <button
                type="button"
                onClick={() => handleSelectTab('learning')}
                className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
              >
                My Learning
              </button>
              <button
                type="button"
                onClick={() => handleSelectTab('quizzes')}
                className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
              >
                Quizzes
              </button>
              <button
                type="button"
                onClick={() => handleSelectTab('achievements')}
                className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
              >
                Achievements
              </button>
            </div>
            <span>Progress saved locally on your device</span>
          </div>
        </footer>

        <XpToastStack toasts={toasts} />
      </div>
    </MotionConfig>
  );
}
