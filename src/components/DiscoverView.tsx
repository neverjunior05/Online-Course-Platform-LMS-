import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Flame,
  Moon,
  Play,
  Search,
  Sun,
  Trophy,
} from 'lucide-react';
import { COURSES, HERO_STUDIO_IMAGE } from '../data/courses';
import { computeLevel } from '../data/achievements';
import { Course, CourseCategory, StudentState } from '../types/lms';
import {
  AnimatedRing,
  CountUpNumber,
  CourseImageFrame,
  MagneticCard,
} from './MotionPrimitives';

const CATEGORIES: CourseCategory[] = ['All', 'Design', 'Computer Science', 'Science', 'Strategy'];

type SortKey = 'recommended' | 'shortest' | 'rated';

export function DiscoverView({
  state,
  onToggleEnroll,
  onOpenLesson,
  onStartQuiz,
  onStartDailyQuiz,
  onToggleTheme,
  onNavigateAchievements,
}: {
  state: StudentState;
  onToggleEnroll: (courseId: string) => void;
  onOpenLesson: (courseId: string, lessonId: string) => void;
  onStartQuiz: (courseId: string) => void;
  onStartDailyQuiz: () => void;
  onToggleTheme: () => void;
  onNavigateAchievements: () => void;
}) {
  const [category, setCategory] = useState<CourseCategory>('All');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<SortKey>('recommended');

  const levelInfo = useMemo(() => computeLevel(state.xp), [state.xp]);
  const totalLessons = useMemo(
    () => COURSES.reduce((sum, c) => sum + c.lessons.length, 0),
    []
  );
  const averageAccuracy = useMemo(() => {
    if (state.quizAttempts.length === 0) return 0;
    const sum = state.quizAttempts.reduce((acc, a) => acc + a.accuracy, 0);
    return Math.round(sum / state.quizAttempts.length);
  }, [state.quizAttempts]);

  const filteredCourses = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = COURSES.filter((course) => {
      const catMatch = category === 'All' || course.category === category;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        course.title.toLowerCase().includes(q) ||
        course.subtitle.toLowerCase().includes(q) ||
        course.instructor.toLowerCase().includes(q) ||
        course.category.toLowerCase().includes(q)
      );
    });
    if (sortBy === 'shortest') return [...list].sort((a, b) => a.totalMinutes - b.totalMinutes);
    if (sortBy === 'rated') return [...list].sort((a, b) => b.rating - a.rating);
    return list;
  }, [category, search, sortBy]);

  const getCourseProgress = (course: Course) => {
    const done = course.lessons.filter((l) => state.completedLessonIds.includes(l.id)).length;
    return {
      done,
      total: course.lessons.length,
      pct: Math.round((done / course.lessons.length) * 100),
      nextLesson:
        course.lessons.find((l) => !state.completedLessonIds.includes(l.id)) || course.lessons[0],
    };
  };

  return (
    <div className="max-w-[1280px] mx-auto px-5 md:px-8 pt-8 pb-20 space-y-12">
      {/* Hero Split — balanced 2-column items-stretch */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-6 flex flex-col justify-between py-2 md:py-4"
        >
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-4">
              <p className="text-sm font-medium text-blue-700 dark:text-blue-400">
                Interactive learning studio
              </p>
              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={
                  state.theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {state.theme === 'dark' ? (
                  <>
                    <Sun className="w-3.5 h-3.5" />
                    Light
                  </>
                ) : (
                  <>
                    <Moon className="w-3.5 h-3.5" />
                    Dark
                  </>
                )}
              </button>
            </div>

            <h1 className="font-display text-[clamp(2.2rem,4vw,3.6rem)] font-bold leading-[1.06] tracking-[-0.025em] text-slate-950 dark:text-white text-balance">
              Learn through movement, labs, and sharp recall
            </h1>

            <p className="text-[16px] leading-[1.65] text-slate-600 dark:text-slate-300 max-w-[56ch]">
              Explore visual courses with live interactive simulations, four-format practice
              quizzes, and real-time mastery tracking saved locally on your device.
            </p>
          </div>

          <div className="pt-8 flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => {
                const target =
                  COURSES.find((c) => c.id === state.activeCourseId) || COURSES[0];
                const prog = getCourseProgress(target);
                onOpenLesson(target.id, prog.nextLesson.id);
              }}
              className="group inline-flex items-center gap-2.5 px-6 py-3 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-all shadow-sm cursor-pointer whitespace-nowrap shrink-0"
            >
              Start interactive lesson
              <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5" />
            </button>

            <button
              type="button"
              onClick={onStartDailyQuiz}
              className="inline-flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-200 hover:text-blue-700 dark:hover:text-blue-400 underline underline-offset-4 decoration-slate-300 dark:decoration-slate-600 hover:decoration-blue-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Play className="w-3.5 h-3.5" />
              Take daily 5-question quiz
            </button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-6 relative rounded-2xl overflow-hidden bg-slate-200 dark:bg-slate-800 min-h-[280px] lg:min-h-[380px] shadow-sm"
        >
          <img
            src={HERO_STUDIO_IMAGE}
            alt="Sunlit architectural study table with geometric drawings and light prism"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/20 to-transparent" />
          <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4 text-white">
            <div>
              <p className="text-xs font-medium text-slate-200/90">
                Up next · Interactive Lab
              </p>
              <p className="font-display text-lg font-semibold leading-snug mt-0.5">
                {
                  COURSES.find((c) => c.id === (state.activeCourseId || 'design-systems'))
                    ?.title
                }
              </p>
            </div>
            <AnimatedRing
              progress={Math.round(
                (state.completedLessonIds.length / Math.max(1, totalLessons)) * 100
              )}
              size={52}
              strokeWidth={5}
              color="#60A5FA"
              trackColor="rgba(255,255,255,0.22)"
            >
              <span className="font-mono text-xs font-semibold tabular-nums">
                {Math.round((state.completedLessonIds.length / Math.max(1, totalLessons)) * 100)}%
              </span>
            </AnimatedRing>
          </div>
        </motion.div>
      </section>

      {/* Full-width 4-column Momentum Strip directly below Hero */}
      <section
        aria-label="Learning momentum summary"
        className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-slate-200 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden"
      >
        <button
          type="button"
          onClick={onNavigateAchievements}
          className="bg-white dark:bg-slate-900 p-5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            <Flame className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            Active streak
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-slate-950 dark:text-white">
            <CountUpNumber value={state.streakDays} suffix=" days" />
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {state.todayMinutes} / {state.dailyGoalMinutes} min today
          </p>
        </button>

        <button
          type="button"
          onClick={onNavigateAchievements}
          className="bg-white dark:bg-slate-900 p-5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            <Trophy className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />
            Level {levelInfo.level} · {levelInfo.title}
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-slate-950 dark:text-white">
            <CountUpNumber value={state.xp} suffix=" XP" />
          </p>
          <div className="mt-2 h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <motion.div
              className="h-full rounded-full bg-blue-700 dark:bg-blue-400"
              initial={{ width: 0 }}
              animate={{ width: `${levelInfo.progressPct}%` }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            />
          </div>
        </button>

        <div className="bg-white dark:bg-slate-900 p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Lessons completed
          </p>
          <p className="mt-2 font-display text-2xl font-bold text-slate-950 dark:text-white tabular-nums">
            <CountUpNumber value={state.completedLessonIds.length} />
            <span className="text-base font-medium text-slate-400 dark:text-slate-500">
              {' '}
              / {totalLessons}
            </span>
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {state.labsExploredIds.length} interactive labs tried
          </p>
        </div>

        <button
          type="button"
          onClick={onStartDailyQuiz}
          className="bg-white dark:bg-slate-900 p-5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors cursor-pointer"
        >
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Quiz accuracy
          </p>
          <p className="mt-2 font-display text-2xl font-bold text-slate-950 dark:text-white">
            {state.quizAttempts.length > 0 ? (
              <CountUpNumber value={averageAccuracy} suffix="%" />
            ) : (
              '—'
            )}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            Best combo {state.bestCombo}x · {state.quizAttempts.length} attempts
          </p>
        </button>
      </section>

      {/* Catalog Toolbar */}
      <section className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800/80 rounded-lg overflow-x-auto no-scrollbar">
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`relative px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'text-slate-950 dark:text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {active ? (
                    <motion.span
                      layoutId="category-segment-bg"
                      transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                      className="absolute inset-0 bg-white dark:bg-slate-950 rounded-md shadow-xs"
                    />
                  ) : null}
                  <span className="relative z-10">{cat}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 sm:flex-none sm:w-60">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search courses or topics"
                aria-label="Search courses or topics"
                className="w-full pl-9 pr-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              aria-label="Sort courses"
              className="px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer"
            >
              <option value="recommended">Recommended</option>
              <option value="shortest">Shortest first</option>
              <option value="rated">Highest rated</option>
            </select>
          </div>
        </div>

        {/* Course Grid */}
        {filteredCourses.length === 0 ? (
          <div className="py-16 text-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            <p className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              No matching courses found
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Try clearing your search term or switching to All categories.
            </p>
            <button
              type="button"
              onClick={() => {
                setCategory('All');
                setSearch('');
              }}
              className="mt-4 px-4 py-2 text-sm font-medium text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredCourses.map((course, idx) => {
              const enrolled = state.enrolledCourseIds.includes(course.id);
              const prog = getCourseProgress(course);

              return (
                <motion.article
                  key={course.id}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.38,
                    delay: idx * 0.05,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                >
                  <MagneticCard className="group h-full flex flex-col bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-shadow">
                    <div
                      onClick={() => onOpenLesson(course.id, prog.nextLesson.id)}
                      className="cursor-pointer"
                    >
                      <CourseImageFrame
                        src={course.coverImage}
                        alt={course.title}
                        accentHex={course.accentHex}
                        variant={course.coverVariant}
                        className="aspect-[4/3] w-full"
                      />
                    </div>

                    <div className="p-5 flex flex-col flex-1">
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <div className="flex items-center gap-1.5 min-w-0 truncate">
                          <span className="font-medium text-slate-700 dark:text-slate-300">
                            {course.category}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{course.difficulty}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{course.totalMinutes} min</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => onToggleEnroll(course.id)}
                          aria-label={
                            enrolled
                              ? `Remove ${course.title} from My Learning`
                              : `Save ${course.title} to My Learning`
                          }
                          className={`p-1.5 rounded-md transition-colors shrink-0 cursor-pointer ${
                            enrolled
                              ? 'text-blue-700 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/50'
                              : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                          }`}
                        >
                          {enrolled ? (
                            <BookmarkCheck className="w-4 h-4" />
                          ) : (
                            <Bookmark className="w-4 h-4" />
                          )}
                        </button>
                      </div>

                      <h2
                        onClick={() => onOpenLesson(course.id, prog.nextLesson.id)}
                        className="mt-2 font-display text-lg font-semibold leading-snug text-slate-950 dark:text-white group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors cursor-pointer"
                      >
                        {course.title}
                      </h2>

                      <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400 line-clamp-2">
                        {course.subtitle}
                      </p>

                      <div className="mt-auto pt-5 space-y-3">
                        {/* Subtle instructor & rating meta */}
                        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                          <span className="truncate">{course.instructor}</span>
                          <span className="tabular-nums shrink-0">
                            {course.rating.toFixed(1)} rating · {course.lessons.length} lessons
                          </span>
                        </div>

                        {/* Animated progress bar when enrolled or started */}
                        {enrolled || prog.done > 0 ? (
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-medium text-slate-700 dark:text-slate-300">
                                {prog.done === prog.total ? 'Completed' : 'In progress'}
                              </span>
                              <span className="font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                                {prog.done}/{prog.total}
                              </span>
                            </div>
                            <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                              <motion.div
                                className="h-full rounded-full"
                                style={{
                                  backgroundColor:
                                    prog.done === prog.total ? '#059669' : course.accentHex,
                                }}
                                initial={{ width: 0 }}
                                animate={{ width: `${prog.pct}%` }}
                                transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                              />
                            </div>
                          </div>
                        ) : null}

                        <div className="pt-1 flex items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => onOpenLesson(course.id, prog.nextLesson.id)}
                            className="flex-1 px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-blue-700 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-blue-400 dark:hover:text-slate-950 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                          >
                            {prog.done > 0 && prog.done < prog.total
                              ? 'Resume lesson'
                              : prog.done === prog.total
                                ? 'Review course'
                                : 'Open lesson'}
                          </button>
                          <button
                            type="button"
                            onClick={() => onStartQuiz(course.id)}
                            className="px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                          >
                            Quiz
                          </button>
                        </div>
                      </div>
                    </div>
                  </MagneticCard>
                </motion.article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
