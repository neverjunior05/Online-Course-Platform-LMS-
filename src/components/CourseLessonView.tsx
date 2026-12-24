import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  Clock,
  FileText,
  Sparkles,
  Zap,
} from 'lucide-react';
import { Course, Lesson, SimulationKind } from '../types/lms';
import { AnimatedRing, ScrollProgressBar } from './MotionPrimitives';
import { InteractiveLab } from './simulations/InteractiveLab';

export function CourseLessonView({
  course,
  lesson,
  completedLessonIds,
  initialNote,
  onSelectLesson,
  onCompleteLesson,
  onSaveNote,
  onLabInteract,
  onBack,
  onStartQuiz,
}: {
  course: Course;
  lesson: Lesson;
  completedLessonIds: string[];
  initialNote: string;
  onSelectLesson: (lessonId: string) => void;
  onCompleteLesson: (lesson: Lesson) => boolean;
  onSaveNote: (lessonId: string, note: string) => void;
  onLabInteract: (labId: SimulationKind) => void;
  onBack: () => void;
  onStartQuiz: (courseId: string) => void;
}) {
  const [noteDraft, setNoteDraft] = useState(initialNote);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setNoteDraft(initialNote);
  }, [lesson.id, initialNote]);

  // Debounced auto-save for lesson notes
  useEffect(() => {
    if (noteDraft === initialNote) return;
    const id = window.setTimeout(() => {
      onSaveNote(lesson.id, noteDraft);
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 1800);
    }, 550);
    return () => window.clearTimeout(id);
  }, [noteDraft, lesson.id, initialNote, onSaveNote]);

  const currentIdx = course.lessons.findIndex((l) => l.id === lesson.id);
  const isCompleted = completedLessonIds.includes(lesson.id);
  const doneCount = course.lessons.filter((l) => completedLessonIds.includes(l.id)).length;
  const pct = Math.round((doneCount / course.lessons.length) * 100);
  const nextLesson = course.lessons[currentIdx + 1];

  const handleCompleteAndAdvance = () => {
    const awarded = onCompleteLesson(lesson);
    if (awarded) {
      confetti({
        particleCount: 55,
        spread: 62,
        origin: { y: 0.65 },
        colors: [course.accentHex, '#1D4ED8', '#059669', '#D97706'],
      });
    }
    if (nextLesson) {
      window.setTimeout(() => onSelectLesson(nextLesson.id), awarded ? 350 : 80);
    }
  };

  return (
    <>
      <ScrollProgressBar color={course.accentHex} />
      <div className="max-w-[1280px] mx-auto px-5 md:px-8 pt-6 pb-20">
        {/* Breadcrumb / back */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to courses
          </button>

          <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
            <span>{course.category}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              Lesson {currentIdx + 1} of {course.lessons.length}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{pct}% complete</span>
          </div>
        </div>

        {/* Two-zone sandbox layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left / Main Stage */}
          <motion.article
            key={lesson.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-8 space-y-8"
          >
            <header className="space-y-3">
              <p className="text-xs font-medium text-blue-700 dark:text-blue-400">
                {course.title}
              </p>
              <h1 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-slate-950 dark:text-white text-balance">
                {lesson.title}
              </h1>
              <div className="flex flex-wrap items-center gap-3 text-sm text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5 tabular-nums">
                  <Clock className="w-4 h-4" />
                  {lesson.durationMin} min read
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 font-mono text-xs text-blue-700 dark:text-blue-400 tabular-nums">
                  <Zap className="w-3.5 h-3.5" />+{lesson.xpReward} XP
                </span>
                {isCompleted ? (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-medium">
                      <CheckCircle2 className="w-4 h-4" />
                      Completed
                    </span>
                  </>
                ) : null}
              </div>
              <p className="text-[16px] leading-[1.68] text-slate-600 dark:text-slate-300 max-w-[68ch] pt-1">
                {lesson.summary}
              </p>
            </header>

            {/* Interactive Simulation Stage */}
            {lesson.simulation ? (
              <InteractiveLab kind={lesson.simulation} onInteract={onLabInteract} />
            ) : null}

            {/* Bite-sized Concept Cards */}
            <div className="space-y-6">
              {lesson.concepts.map((concept, idx) => (
                <section
                  key={concept.heading}
                  className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3"
                >
                  <h2 className="font-display text-xl font-semibold text-slate-950 dark:text-white">
                    {String(idx + 1).padStart(2, '0')}. {concept.heading}
                  </h2>
                  <p className="text-[15.5px] leading-[1.7] text-slate-600 dark:text-slate-300 max-w-[68ch]">
                    {concept.body}
                  </p>
                  {concept.formula ? (
                    <div className="mt-3 px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 font-mono text-sm text-slate-900 dark:text-blue-300 overflow-x-auto">
                      {concept.formula}
                    </div>
                  ) : null}
                </section>
              ))}
            </div>

            {/* Key Takeaway */}
            <div className="p-6 rounded-2xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/70 dark:border-blue-900/60 flex items-start gap-3.5">
              <Sparkles className="w-5 h-5 text-blue-700 dark:text-blue-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-blue-800 dark:text-blue-300">
                  Key takeaway
                </p>
                <p className="mt-1 text-[15px] leading-relaxed text-slate-900 dark:text-slate-100">
                  {lesson.takeaway}
                </p>
              </div>
            </div>

            {/* Completion & Next Action Bar */}
            <div className="pt-2 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={handleCompleteAndAdvance}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 transition-colors cursor-pointer"
              >
                {isCompleted ? (
                  nextLesson ? (
                    <>
                      Next lesson
                      <ArrowRight className="w-4 h-4" />
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      All lessons finished
                    </>
                  )
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    {nextLesson ? 'Complete & continue' : 'Complete lesson'}
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => onStartQuiz(course.id)}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg text-sm font-semibold text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Test your recall ({course.quiz.length} questions)
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.article>

          {/* Right Deck: Syllabus & Study Notes */}
          <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
            {/* Syllabus Checklist */}
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-base font-semibold text-slate-950 dark:text-white">
                    Course syllabus
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                    {doneCount} of {course.lessons.length} lessons completed
                  </p>
                </div>
                <AnimatedRing
                  progress={pct}
                  size={48}
                  strokeWidth={5}
                  color={pct === 100 ? '#059669' : course.accentHex}
                >
                  <span className="font-mono text-[10.5px] font-semibold tabular-nums text-slate-900 dark:text-white">
                    {pct}%
                  </span>
                </AnimatedRing>
              </div>

              <div className="space-y-1.5">
                {course.lessons.map((item, i) => {
                  const active = item.id === lesson.id;
                  const done = completedLessonIds.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectLesson(item.id)}
                      className={`w-full text-left flex items-start gap-3 p-3 rounded-xl transition-colors cursor-pointer ${
                        active
                          ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-900 dark:text-blue-100'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {done ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      ) : (
                        <Circle
                          className={`w-4 h-4 shrink-0 mt-0.5 ${
                            active ? 'text-blue-600 dark:text-blue-400' : 'text-slate-300 dark:text-slate-600'
                          }`}
                        />
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium leading-snug">
                          {i + 1}. {item.title}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                          {item.durationMin} min{item.simulation ? ' · Interactive lab' : ''}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Study Notes Auto-Save */}
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-base font-semibold text-slate-950 dark:text-white inline-flex items-center gap-2">
                  <FileText className="w-4 h-4 text-slate-500" />
                  Study notes
                </h3>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {savedNotice ? 'Saved locally' : 'Auto-saves'}
                </span>
              </div>
              <textarea
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                rows={5}
                placeholder="Write a key formula, insight, or question to remember later..."
                aria-label="Lesson study notes"
                className="w-full rounded-xl p-3 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 resize-y"
              />
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
