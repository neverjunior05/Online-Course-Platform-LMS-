import { motion } from 'framer-motion';
import { ArrowRight, BookOpen, Clock, FileText, Play } from 'lucide-react';
import { COURSES } from '../data/courses';
import { StudentState } from '../types/lms';
import { AnimatedRing, CourseImageFrame } from './MotionPrimitives';

const GOAL_OPTIONS = [15, 30, 45, 60];

export function MyLearningView({
  state,
  onOpenLesson,
  onStartQuiz,
  onSetDailyGoal,
  onNavigateDiscover,
}: {
  state: StudentState;
  onOpenLesson: (courseId: string, lessonId: string) => void;
  onStartQuiz: (courseId: string) => void;
  onSetDailyGoal: (minutes: number) => void;
  onNavigateDiscover: () => void;
}) {
  const enrolledCourses = COURSES.filter((c) => state.enrolledCourseIds.includes(c.id));
  const goalPct = Math.min(100, Math.round((state.todayMinutes / state.dailyGoalMinutes) * 100));

  const savedNotes = Object.entries(state.notesByLessonId)
    .filter(([, text]) => text.trim().length > 0)
    .map(([lessonId, text]) => {
      for (const course of COURSES) {
        const lesson = course.lessons.find((l) => l.id === lessonId);
        if (lesson) {
          return { course, lesson, text };
        }
      }
      return null;
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  return (
    <div className="max-w-[1280px] mx-auto px-5 md:px-8 pt-10 pb-20 space-y-12">
      {/* Header + Daily Goal Control */}
      <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-8 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-slate-950 dark:text-white">
            My Learning
          </h1>
          <p className="mt-2 text-base text-slate-600 dark:text-slate-400">
            Pick up your active lessons, adjust your daily pace, and revisit saved study notes.
          </p>
        </div>

        <div className="flex items-center gap-5 p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shrink-0">
          <AnimatedRing
            progress={goalPct}
            size={64}
            strokeWidth={6}
            color={goalPct >= 100 ? '#059669' : '#1D4ED8'}
          >
            <span className="font-mono text-xs font-semibold text-slate-900 dark:text-white tabular-nums">
              {goalPct}%
            </span>
          </AnimatedRing>
          <div className="space-y-1.5">
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              Daily goal · {state.todayMinutes} / {state.dailyGoalMinutes} min
            </p>
            <div className="flex items-center gap-1 p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg">
              {GOAL_OPTIONS.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => onSetDailyGoal(m)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors tabular-nums cursor-pointer ${
                    state.dailyGoalMinutes === m
                      ? 'bg-white dark:bg-slate-950 text-slate-950 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {m}m
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Enrolled Courses */}
      <section className="space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold text-slate-950 dark:text-white">
            Enrolled courses ({enrolledCourses.length})
          </h2>
          <button
            type="button"
            onClick={onNavigateDiscover}
            className="text-sm font-medium text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
          >
            Browse catalog
          </button>
        </div>

        {enrolledCourses.length === 0 ? (
          <div className="p-12 text-center rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <BookOpen className="w-8 h-8 mx-auto text-slate-400" />
            <p className="mt-3 font-display text-lg font-semibold text-slate-900 dark:text-white">
              No courses saved yet
            </p>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Bookmark any course from Discover to track your lessons and quiz progress here.
            </p>
            <button
              type="button"
              onClick={onNavigateDiscover}
              className="mt-5 px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
            >
              Explore courses
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {enrolledCourses.map((course, idx) => {
              const done = course.lessons.filter((l) =>
                state.completedLessonIds.includes(l.id)
              ).length;
              const pct = Math.round((done / course.lessons.length) * 100);
              const nextLesson =
                course.lessons.find((l) => !state.completedLessonIds.includes(l.id)) ||
                course.lessons[0];

              return (
                <motion.div
                  key={course.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: idx * 0.05 }}
                  className="group flex flex-col sm:flex-row bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden hover:shadow-sm transition-shadow"
                >
                  <div className="sm:w-44 shrink-0">
                    <CourseImageFrame
                      src={course.coverImage}
                      alt={course.title}
                      accentHex={course.accentHex}
                      variant={course.coverVariant}
                      className="h-40 sm:h-full w-full"
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {course.category} · {course.difficulty}
                        </p>
                        <h3 className="mt-1 font-display text-lg font-semibold text-slate-950 dark:text-white leading-snug">
                          {course.title}
                        </h3>
                        <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 shrink-0" />
                          Next: {nextLesson.title}
                        </p>
                      </div>
                      <AnimatedRing
                        progress={pct}
                        size={52}
                        strokeWidth={5}
                        color={pct === 100 ? '#059669' : course.accentHex}
                      >
                        <span className="font-mono text-[11px] font-semibold tabular-nums text-slate-900 dark:text-white">
                          {pct}%
                        </span>
                      </AnimatedRing>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => onOpenLesson(course.id, nextLesson.id)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5" />
                        {pct === 100 ? 'Review' : 'Continue'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onStartQuiz(course.id)}
                        className="px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                      >
                        Practice quiz
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </section>

      {/* Two-column lower grid: Quiz history + Saved Notes */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Recent Quiz Attempts */}
        <div className="lg:col-span-7 space-y-4">
          <h2 className="font-display text-xl font-semibold text-slate-950 dark:text-white">
            Recent quiz attempts
          </h2>
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-x-auto">
            {state.quizAttempts.length === 0 ? (
              <p className="p-8 text-sm text-slate-500 dark:text-slate-400 text-center">
                Complete your first quiz to see accuracy trends and earned XP here.
              </p>
            ) : (
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                    <th className="py-3 px-4 font-medium">Course</th>
                    <th className="py-3 px-3 font-medium">Mode</th>
                    <th className="py-3 px-3 font-medium text-right">Score</th>
                    <th className="py-3 px-3 font-medium text-right">Accuracy</th>
                    <th className="py-3 px-4 font-medium text-right">XP</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {state.quizAttempts.slice(0, 6).map((attempt) => (
                    <tr
                      key={attempt.id}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-3 px-4 font-medium text-slate-900 dark:text-slate-100 max-w-[210px] truncate">
                        {attempt.courseTitle}
                      </td>
                      <td className="py-3 px-3 text-xs text-slate-500 dark:text-slate-400 capitalize">
                        {attempt.mode}
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-xs text-slate-700 dark:text-slate-300 tabular-nums">
                        {attempt.score}/{attempt.total}
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-xs font-semibold tabular-nums text-slate-900 dark:text-white">
                        {attempt.accuracy}%
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-xs text-blue-700 dark:text-blue-400 tabular-nums">
                        +{attempt.xpEarned}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Saved Study Notes */}
        <div className="lg:col-span-5 space-y-4">
          <h2 className="font-display text-xl font-semibold text-slate-950 dark:text-white">
            Saved study notes
          </h2>
          <div className="space-y-3">
            {savedNotes.length === 0 ? (
              <div className="p-8 text-center rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <FileText className="w-6 h-6 mx-auto text-slate-400" />
                <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                  Jot down key insights inside any lesson to revisit them quickly.
                </p>
              </div>
            ) : (
              savedNotes.map(({ course, lesson, text }) => (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => onOpenLesson(course.id, lesson.id)}
                  className="w-full text-left p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-700 transition-colors cursor-pointer group"
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="truncate">{course.title}</span>
                    <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                  </div>
                  <p className="mt-1 font-medium text-sm text-slate-900 dark:text-white">
                    {lesson.title}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400 line-clamp-2">
                    {text}
                  </p>
                </button>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
