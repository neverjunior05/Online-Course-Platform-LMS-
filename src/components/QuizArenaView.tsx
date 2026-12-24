import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, Reorder } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Flame,
  GripVertical,
  RotateCcw,
  Timer,
  XCircle,
  Zap,
} from 'lucide-react';
import { ALL_FLASHCARDS, COURSES } from '../data/courses';
import {
  FillBlankQuestion,
  MatchPairsQuestion,
  MultipleChoiceQuestion,
  OrderSequenceQuestion,
  QuizAttempt,
  QuizQuestion,
  StudentState,
} from '../types/lms';
import { AnimatedRing } from './MotionPrimitives';

type ArenaMode = 'hub' | 'quiz' | 'flashcards' | 'results';
type QuizFormatMode = 'practice' | 'blitz' | 'daily';

interface ReviewEntry {
  question: QuizQuestion;
  correct: boolean;
}

function buildDailyQuestions(): QuizQuestion[] {
  const pool: QuizQuestion[] = [];
  COURSES.forEach((c) => {
    if (c.quiz[0]) pool.push(c.quiz[0]);
    if (c.quiz[1]) pool.push(c.quiz[1]);
  });
  return pool.slice(0, 5);
}

export function QuizArenaView({
  state,
  initialCourseId,
  initialAutoDaily,
  onClearInitialQuiz,
  onRecordAttempt,
  onToggleFlashcardMastered,
  onComboBurst,
}: {
  state: StudentState;
  initialCourseId: string | null;
  initialAutoDaily: boolean;
  onClearInitialQuiz: () => void;
  onRecordAttempt: (attempt: QuizAttempt) => void;
  onToggleFlashcardMastered: (cardId: string, mastered: boolean) => void;
  onComboBurst: (combo: number, bonusXp: number) => void;
}) {
  const [arenaMode, setArenaMode] = useState<ArenaMode>('hub');
  const [formatMode, setFormatMode] = useState<QuizFormatMode>('practice');
  const [activeCourseId, setActiveCourseId] = useState<string>('daily');
  const [activeCourseTitle, setActiveCourseTitle] = useState<string>('Daily Challenge');
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [qIdx, setQIdx] = useState(0);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [earnedXp, setEarnedXp] = useState(0);
  const [results, setResults] = useState<ReviewEntry[]>([]);
  const [answeredState, setAnsweredState] = useState<{
    checked: boolean;
    correct: boolean;
  }>({ checked: false, correct: false });
  const [timeLeft, setTimeLeft] = useState(25);

  // Per-question interactive state
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [orderItems, setOrderItems] = useState<{ id: string; label: string }[]>([]);
  const [selectedTermId, setSelectedTermId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [pairShake, setPairShake] = useState(false);
  const [shuffledDefs, setShuffledDefs] = useState<{ id: string; definition: string }[]>([]);
  const [placedTokens, setPlacedTokens] = useState<string[]>([]);

  // Flashcard state
  const [cardIdx, setCardIdx] = useState(0);
  const [cardFlipped, setCardFlipped] = useState(false);
  const [cardCourseFilter, setCardCourseFilter] = useState<string>('all');

  const initQuestionState = useCallback((q: QuizQuestion | undefined) => {
    setAnsweredState({ checked: false, correct: false });
    setSelectedOption(null);
    setSelectedTermId(null);
    setMatchedIds([]);
    setPlacedTokens([]);
    setTimeLeft(25);
    if (!q) return;
    if (q.type === 'order-sequence') {
      setOrderItems([...q.items]);
    } else if (q.type === 'match-pairs') {
      const defs = q.pairs.map((p) => ({ id: p.id, definition: p.definition }));
      setShuffledDefs([...defs].reverse());
    }
  }, []);

  const launchQuiz = useCallback(
    (courseId: string, mode: QuizFormatMode, customQuestions?: QuizQuestion[]) => {
      if (courseId === 'daily' || mode === 'daily') {
        const list = customQuestions || buildDailyQuestions();
        setActiveCourseId('daily');
        setActiveCourseTitle('Daily 5-Question Challenge');
        setFormatMode('daily');
        setQuestions(list);
        setQIdx(0);
        setCombo(0);
        setBestCombo(0);
        setEarnedXp(0);
        setResults([]);
        initQuestionState(list[0]);
        setArenaMode('quiz');
        return;
      }
      const course = COURSES.find((c) => c.id === courseId) || COURSES[0];
      const list = customQuestions || course.quiz;
      setActiveCourseId(course.id);
      setActiveCourseTitle(course.title);
      setFormatMode(mode);
      setQuestions(list);
      setQIdx(0);
      setCombo(0);
      setBestCombo(0);
      setEarnedXp(0);
      setResults([]);
      initQuestionState(list[0]);
      setArenaMode('quiz');
    },
    [initQuestionState]
  );

  // Handle direct entry from course card or hero CTA
  useEffect(() => {
    if (initialAutoDaily) {
      launchQuiz('daily', 'daily');
      onClearInitialQuiz();
    } else if (initialCourseId) {
      launchQuiz(initialCourseId, formatMode === 'daily' ? 'practice' : formatMode);
      onClearInitialQuiz();
    }
  }, [initialCourseId, initialAutoDaily, launchQuiz, onClearInitialQuiz, formatMode]);

  const currentQ = questions[qIdx];

  const finalizeAnswer = useCallback(
    (correct: boolean) => {
      if (!currentQ || answeredState.checked) return;
      setAnsweredState({ checked: true, correct });
      setResults((prev) => [...prev, { question: currentQ, correct }]);

      if (correct) {
        const nextCombo = combo + 1;
        setCombo(nextCombo);
        setBestCombo((b) => Math.max(b, nextCombo));
        const comboBonus = nextCombo >= 2 ? (nextCombo - 1) * 15 : 0;
        const speedBonus = formatMode === 'blitz' && timeLeft > 12 ? 15 : 0;
        setEarnedXp((xp) => xp + currentQ.xp + comboBonus + speedBonus);
        if (nextCombo >= 2) {
          onComboBurst(nextCombo, comboBonus);
        }
      } else {
        setCombo(0);
      }
    },
    [currentQ, answeredState.checked, combo, formatMode, timeLeft, onComboBurst]
  );

  // Countdown timer for Timed Blitz mode
  useEffect(() => {
    if (arenaMode !== 'quiz' || formatMode !== 'blitz' || answeredState.checked) return;
    if (timeLeft <= 0) {
      finalizeAnswer(false);
      return;
    }
    const id = window.setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => window.clearTimeout(id);
  }, [arenaMode, formatMode, answeredState.checked, timeLeft, finalizeAnswer]);

  // Keyboard shortcuts for MCQs and flashcards
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;

      if (arenaMode === 'quiz' && currentQ) {
        if (currentQ.type === 'multiple-choice' && !answeredState.checked) {
          const map: Record<string, number> = { a: 0, b: 1, c: 2, d: 3, '1': 0, '2': 1, '3': 2, '4': 3 };
          const idx = map[e.key.toLowerCase()];
          if (idx !== undefined && idx < currentQ.options.length) {
            setSelectedOption(idx);
            finalizeAnswer(idx === currentQ.correctIndex);
          }
        } else if (e.key === 'Enter' && answeredState.checked) {
          handleNext();
        }
      } else if (arenaMode === 'flashcards') {
        if (e.code === 'Space') {
          e.preventDefault();
          setCardFlipped((f) => !f);
        } else if (e.key === 'ArrowRight') {
          setCardFlipped(false);
          setCardIdx((i) => i + 1);
        } else if (e.key === 'ArrowLeft') {
          setCardFlipped(false);
          setCardIdx((i) => Math.max(0, i - 1));
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const handleNext = () => {
    if (qIdx + 1 >= questions.length) {
      const correctCount = results.filter((r) => r.correct).length;
      const accuracy = Math.round((correctCount / Math.max(1, questions.length)) * 100);
      const attempt: QuizAttempt = {
        id: `attempt-${Date.now()}`,
        courseId: activeCourseId,
        courseTitle: activeCourseTitle,
        mode: formatMode,
        score: correctCount,
        total: questions.length,
        accuracy,
        bestCombo,
        xpEarned: earnedXp,
        completedAt: new Date().toISOString(),
      };
      onRecordAttempt(attempt);
      if (accuracy >= 70) {
        confetti({
          particleCount: 90,
          spread: 75,
          origin: { y: 0.6 },
          colors: ['#1D4ED8', '#059669', '#D97706', '#60A5FA'],
        });
      }
      setArenaMode('results');
      return;
    }
    const nextIdx = qIdx + 1;
    setQIdx(nextIdx);
    initQuestionState(questions[nextIdx]);
  };

  // Filtered flashcards
  const deckCards = useMemo(() => {
    const list =
      cardCourseFilter === 'all'
        ? ALL_FLASHCARDS
        : ALL_FLASHCARDS.filter((f) => f.courseId === cardCourseFilter);
    return list;
  }, [cardCourseFilter]);
  const safeCardIdx = deckCards.length > 0 ? ((cardIdx % deckCards.length) + deckCards.length) % deckCards.length : 0;
  const activeCard = deckCards[safeCardIdx];

  /* ------------------------------- HUB VIEW ------------------------------- */
  if (arenaMode === 'hub') {
    return (
      <div className="max-w-[1280px] mx-auto px-5 md:px-8 pt-10 pb-20 space-y-10">
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-200 dark:border-slate-800 pb-7">
          <div>
            <h1 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-slate-950 dark:text-white">
              Interactive Quizzes
            </h1>
            <p className="mt-2 text-base text-slate-600 dark:text-slate-400 max-w-[60ch]">
              Test mastery with multiple choice, sequence reordering, term matching, token
              builders, and 3D flip flashcards.
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800 rounded-lg shrink-0">
            {[
              { id: 'practice' as const, label: 'Practice mode' },
              { id: 'blitz' as const, label: 'Timed blitz (25s)' },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setFormatMode(m.id)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  formatMode === m.id
                    ? 'bg-white dark:bg-slate-950 text-slate-950 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </header>

        {/* Two prominent feature cards: Daily Challenge + 3D Flashcards */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <motion.div
            whileHover={{ y: -3 }}
            transition={{ duration: 0.18 }}
            className="p-7 rounded-2xl bg-slate-950 dark:bg-slate-900 border border-slate-800 text-white flex flex-col justify-between gap-6"
          >
            <div className="space-y-2">
              <p className="text-xs font-medium text-blue-300">Mixed recall · 5 questions</p>
              <h2 className="font-display text-2xl font-bold">Daily Challenge</h2>
              <p className="text-sm text-slate-300 leading-relaxed max-w-[46ch]">
                Cross-subject warm-up blending design systems, algorithms, waves, and decision
                science. Keep your streak alive and earn combo multipliers.
              </p>
            </div>
            <button
              type="button"
              onClick={() => launchQuiz('daily', 'daily')}
              className="self-start inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-colors cursor-pointer"
            >
              Start daily challenge
              <ArrowRight className="w-4 h-4" />
            </button>
          </motion.div>

          <motion.div
            whileHover={{ y: -3 }}
            transition={{ duration: 0.18 }}
            className="p-7 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-6"
          >
            <div className="space-y-2">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                Active deck · {state.masteredFlashcardIds.length} / {ALL_FLASHCARDS.length} mastered
              </p>
              <h2 className="font-display text-2xl font-bold text-slate-950 dark:text-white">
                3D Flip Flashcards
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-[46ch]">
                Rapid spaced-repetition review with keyboard controls (Space to flip, arrows to
                advance). Earn +10 XP for each concept you master.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setCardIdx(0);
                setCardFlipped(false);
                setArenaMode('flashcards');
              }}
              className="self-start inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-slate-900 hover:bg-blue-700 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-blue-400 text-white rounded-lg transition-colors cursor-pointer"
            >
              Open flashcard deck
              <ArrowRight className="w-4 h-4" />
            </button>
          </motion.div>
        </section>

        {/* Course Quiz Grid */}
        <section className="space-y-4">
          <h2 className="font-display text-xl font-semibold text-slate-950 dark:text-white">
            Course quizzes
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {COURSES.map((course) => {
              const best = state.quizAttempts
                .filter((a) => a.courseId === course.id)
                .reduce((max, a) => Math.max(max, a.accuracy), 0);
              const totalXp = course.quiz.reduce((s, q) => s + q.xp, 0);

              return (
                <div
                  key={course.id}
                  className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-4 hover:border-blue-300 dark:hover:border-blue-700 transition-colors"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                      <span>{course.category}</span>
                      <span className="font-mono tabular-nums">
                        {course.quiz.length} Qs · +{totalXp} XP
                      </span>
                    </div>
                    <h3 className="mt-2 font-display text-lg font-semibold text-slate-950 dark:text-white leading-snug">
                      {course.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      Best accuracy:{' '}
                      <span className="font-mono font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
                        {best > 0 ? `${best}%` : 'Not attempted'}
                      </span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      launchQuiz(course.id, formatMode === 'daily' ? 'practice' : formatMode)
                    }
                    className="w-full py-2.5 px-4 rounded-lg text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 transition-colors cursor-pointer"
                  >
                    Start {formatMode === 'blitz' ? 'timed blitz' : 'quiz'}
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    );
  }

  /* ---------------------------- FLASHCARDS VIEW --------------------------- */
  if (arenaMode === 'flashcards' && activeCard) {
    const isMastered = state.masteredFlashcardIds.includes(activeCard.id);

    return (
      <div className="max-w-[780px] mx-auto px-5 md:px-8 pt-8 pb-20 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setArenaMode('hub')}
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to quizzes
          </button>

          <select
            value={cardCourseFilter}
            onChange={(e) => {
              setCardCourseFilter(e.target.value);
              setCardIdx(0);
              setCardFlipped(false);
            }}
            aria-label="Filter flashcards by course"
            className="px-3 py-1.5 text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            <option value="all">All courses ({ALL_FLASHCARDS.length})</option>
            {COURSES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
        </div>

        <div className="text-center text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
          Card {safeCardIdx + 1} of {deckCards.length} · Press Space to flip
        </div>

        {/* 3D Flip Card */}
        <div className="perspective-1200">
          <motion.button
            type="button"
            onClick={() => setCardFlipped((f) => !f)}
            animate={{ rotateY: cardFlipped ? 180 : 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 24 }}
            className="relative w-full min-h-[300px] preserve-3d cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-2xl"
          >
            {/* Front */}
            <div className="absolute inset-0 backface-hidden rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 flex flex-col justify-between shadow-sm">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>{activeCard.category} · Question</span>
                {isMastered ? (
                  <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Mastered
                  </span>
                ) : null}
              </div>
              <p className="font-display text-2xl font-semibold text-slate-950 dark:text-white leading-snug text-center">
                {activeCard.front}
              </p>
              <p className="text-xs text-slate-400 text-center">
                Hint: {activeCard.hint}
              </p>
            </div>

            {/* Back */}
            <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-2xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 p-8 flex flex-col justify-between shadow-sm">
              <span className="text-xs font-medium text-blue-700 dark:text-blue-300">
                Answer · {activeCard.courseTitle}
              </span>
              <p className="text-lg leading-relaxed font-medium text-slate-900 dark:text-white text-center">
                {activeCard.back}
              </p>
              <p className="text-xs text-blue-700/70 dark:text-blue-300/70 text-center">
                Tap card to view question again
              </p>
            </div>
          </motion.button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <button
            type="button"
            onClick={() => {
              setCardFlipped(false);
              setCardIdx((i) => Math.max(0, i - 1));
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            Previous
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                onToggleFlashcardMastered(activeCard.id, false);
                setCardFlipped(false);
                setCardIdx((i) => i + 1);
              }}
              className="px-4 py-2 text-sm font-semibold rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              Review again
            </button>
            <button
              type="button"
              onClick={() => {
                onToggleFlashcardMastered(activeCard.id, true);
                setCardFlipped(false);
                setCardIdx((i) => i + 1);
              }}
              className="px-4 py-2 text-sm font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
            >
              Mastered
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setCardFlipped(false);
              setCardIdx((i) => i + 1);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            Next
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  /* ----------------------------- RESULTS VIEW ----------------------------- */
  if (arenaMode === 'results') {
    const correctCount = results.filter((r) => r.correct).length;
    const accuracy = Math.round((correctCount / Math.max(1, questions.length)) * 100);
    const wrongQuestions = results.filter((r) => !r.correct).map((r) => r.question);

    return (
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-[780px] mx-auto px-5 md:px-8 pt-10 pb-20 space-y-8"
      >
        <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center space-y-5">
          <div className="flex justify-center">
            <AnimatedRing
              progress={accuracy}
              size={112}
              strokeWidth={9}
              color={accuracy >= 70 ? '#059669' : '#D97706'}
            >
              <span className="font-display text-2xl font-bold tabular-nums text-slate-950 dark:text-white">
                {accuracy}%
              </span>
            </AnimatedRing>
          </div>
          <div>
            <h1 className="font-display text-3xl font-bold text-slate-950 dark:text-white">
              {accuracy >= 85
                ? 'Strong mastery!'
                : accuracy >= 60
                  ? 'Solid progress'
                  : 'Keep practicing'}
            </h1>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
              {activeCourseTitle} · {correctCount} of {questions.length} correct · Best combo{' '}
              {bestCombo}x ·{' '}
              <span className="font-mono font-semibold text-blue-700 dark:text-blue-400">
                +{earnedXp} XP
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            {wrongQuestions.length > 0 ? (
              <button
                type="button"
                onClick={() => launchQuiz(activeCourseId, formatMode, wrongQuestions)}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Retry {wrongQuestions.length} missed
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => launchQuiz(activeCourseId, formatMode)}
              className="px-5 py-2.5 text-sm font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              Retake full quiz
            </button>
            <button
              type="button"
              onClick={() => setArenaMode('hub')}
              className="px-5 py-2.5 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white cursor-pointer"
            >
              Back to quiz hub
            </button>
          </div>
        </div>

        <section className="space-y-3">
          <h2 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
            Answer breakdown
          </h2>
          {results.map((entry, idx) => (
            <div
              key={entry.question.id}
              className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-start gap-3"
            >
              {entry.correct ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
              )}
              <div className="space-y-1">
                <p className="text-sm font-medium text-slate-900 dark:text-white">
                  {idx + 1}. {entry.question.prompt}
                </p>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {entry.question.explanation}
                </p>
              </div>
            </div>
          ))}
        </section>
      </motion.div>
    );
  }

  /* --------------------------- ACTIVE QUIZ RUNNER ------------------------- */
  if (!currentQ) return null;

  const progressPct = Math.round(((qIdx + (answeredState.checked ? 1 : 0)) / questions.length) * 100);

  return (
    <div className="max-w-[820px] mx-auto px-5 md:px-8 pt-8 pb-20 space-y-6">
      {/* Top Quiz HUD */}
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => setArenaMode('hub')}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Exit quiz
        </button>

        <div className="flex items-center gap-4 text-xs font-mono tabular-nums">
          {combo >= 2 ? (
            <motion.span
              key={combo}
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              className="inline-flex items-center gap-1 font-semibold text-amber-600 dark:text-amber-400"
            >
              <Flame className="w-3.5 h-3.5" />
              {combo}x combo
            </motion.span>
          ) : null}
          <span className="inline-flex items-center gap-1 text-blue-700 dark:text-blue-400 font-semibold">
            <Zap className="w-3.5 h-3.5" />
            {earnedXp} XP
          </span>
          {formatMode === 'blitz' ? (
            <span
              className={`inline-flex items-center gap-1 font-semibold ${
                timeLeft <= 6
                  ? 'text-rose-600 dark:text-rose-400'
                  : 'text-slate-700 dark:text-slate-300'
              }`}
            >
              <Timer className="w-3.5 h-3.5" />
              {timeLeft}s
            </span>
          ) : null}
        </div>
      </div>

      {/* Smooth Progress Bar */}
      <div className="space-y-1.5">
        <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>{activeCourseTitle}</span>
          <span className="font-mono tabular-nums">
            Question {qIdx + 1} / {questions.length}
          </span>
        </div>
        <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-blue-700 dark:bg-blue-400"
            initial={false}
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          />
        </div>
      </div>

      {/* Question Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentQ.id}
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -24 }}
          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
          className="p-6 md:p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-6"
        >
          <div className="space-y-2">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {currentQ.type === 'multiple-choice'
                ? 'Multiple choice · Press A–D'
                : currentQ.type === 'order-sequence'
                  ? 'Drag or use arrows to reorder'
                  : currentQ.type === 'match-pairs'
                    ? 'Match each term to its definition'
                    : 'Click tokens to complete the statement'}{' '}
              · +{currentQ.xp} XP
            </p>
            <h2 className="font-display text-xl md:text-2xl font-semibold text-slate-950 dark:text-white leading-snug">
              {currentQ.prompt}
            </h2>
          </div>

          {/* 1. Multiple Choice */}
          {currentQ.type === 'multiple-choice' ? (
            <div className="space-y-2.5">
              {(currentQ as MultipleChoiceQuestion).options.map((opt, idx) => {
                const picked = selectedOption === idx;
                const isCorrectOpt = idx === currentQ.correctIndex;
                let style =
                  'border-slate-200 dark:border-slate-700 hover:border-blue-400 dark:hover:border-blue-500 hover:bg-slate-50 dark:hover:bg-slate-800/60';
                if (answeredState.checked) {
                  if (isCorrectOpt) {
                    style =
                      'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-100';
                  } else if (picked && !isCorrectOpt) {
                    style =
                      'border-rose-600 bg-rose-50 dark:bg-rose-950/40 text-rose-950 dark:text-rose-100';
                  } else {
                    style = 'border-slate-200 dark:border-slate-800 opacity-55';
                  }
                }
                return (
                  <motion.button
                    key={opt}
                    type="button"
                    whileTap={answeredState.checked ? undefined : { scale: 0.99 }}
                    animate={
                      answeredState.checked && picked && !isCorrectOpt
                        ? { x: [0, -6, 6, -4, 4, 0] }
                        : undefined
                    }
                    transition={{ duration: 0.28 }}
                    disabled={answeredState.checked}
                    onClick={() => {
                      setSelectedOption(idx);
                      finalizeAnswer(idx === currentQ.correctIndex);
                    }}
                    className={`w-full text-left flex items-center gap-3.5 px-4 py-3.5 rounded-xl border transition-colors cursor-pointer disabled:cursor-default ${style}`}
                  >
                    <span className="w-7 h-7 rounded-md bg-slate-100 dark:bg-slate-800 font-mono text-xs font-semibold flex items-center justify-center text-slate-700 dark:text-slate-300 shrink-0">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span className="text-sm font-medium flex-1">{opt}</span>
                    {answeredState.checked && isCorrectOpt ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    ) : null}
                    {answeredState.checked && picked && !isCorrectOpt ? (
                      <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                    ) : null}
                  </motion.button>
                );
              })}
            </div>
          ) : null}

          {/* 2. Drag-and-Drop Sequence Reorder */}
          {currentQ.type === 'order-sequence' ? (
            <div className="space-y-4">
              <Reorder.Group
                axis="y"
                values={orderItems}
                onReorder={(next) => {
                  if (!answeredState.checked) setOrderItems(next);
                }}
                className="space-y-2.5"
              >
                {orderItems.map((item, idx) => {
                  const correctPos =
                    (currentQ as OrderSequenceQuestion).correctOrder[idx] === item.id;
                  return (
                    <Reorder.Item
                      key={item.id}
                      value={item}
                      dragListener={!answeredState.checked}
                      className={`flex items-center gap-3 px-4 py-3 rounded-xl border bg-white dark:bg-slate-900 select-none ${
                        answeredState.checked
                          ? correctPos
                            ? 'border-emerald-600 bg-emerald-50/70 dark:bg-emerald-950/30'
                            : 'border-rose-600 bg-rose-50/70 dark:bg-rose-950/30'
                          : 'border-slate-200 dark:border-slate-700 cursor-grab active:cursor-grabbing'
                      }`}
                    >
                      <GripVertical className="w-4 h-4 text-slate-400 shrink-0" />
                      <span className="font-mono text-xs text-slate-500 w-5">{idx + 1}.</span>
                      <span className="text-sm font-medium text-slate-900 dark:text-slate-100 flex-1">
                        {item.label}
                      </span>
                      {!answeredState.checked ? (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            aria-label="Move item up"
                            disabled={idx === 0}
                            onClick={() => {
                              const next = [...orderItems];
                              [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                              setOrderItems(next);
                            }}
                            className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label="Move item down"
                            disabled={idx === orderItems.length - 1}
                            onClick={() => {
                              const next = [...orderItems];
                              [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
                              setOrderItems(next);
                            }}
                            className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : null}
                    </Reorder.Item>
                  );
                })}
              </Reorder.Group>
              {!answeredState.checked ? (
                <button
                  type="button"
                  onClick={() => {
                    const correct = (currentQ as OrderSequenceQuestion).correctOrder.every(
                      (id, i) => orderItems[i]?.id === id
                    );
                    finalizeAnswer(correct);
                  }}
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
                >
                  Check sequence
                </button>
              ) : null}
            </div>
          ) : null}

          {/* 3. Match Pairs Board */}
          {currentQ.type === 'match-pairs' ? (
            <motion.div
              animate={pairShake ? { x: [0, -6, 6, -4, 0] } : undefined}
              transition={{ duration: 0.28 }}
              className="grid grid-cols-1 sm:grid-cols-2 gap-4"
            >
              <div className="space-y-2.5">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Terms</p>
                {(currentQ as MatchPairsQuestion).pairs.map((pair) => {
                  const matched = matchedIds.includes(pair.id);
                  const selected = selectedTermId === pair.id;
                  return (
                    <button
                      key={pair.id}
                      type="button"
                      disabled={matched || answeredState.checked}
                      onClick={() => setSelectedTermId(pair.id)}
                      className={`w-full text-left px-4 py-3 rounded-xl border text-sm font-semibold transition-colors cursor-pointer disabled:cursor-default ${
                        matched
                          ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200'
                          : selected
                            ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/50 text-blue-900 dark:text-blue-100'
                            : 'border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      <span className="flex items-center justify-between gap-2">
                        {pair.term}
                        {matched ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : null}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="space-y-2.5">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Definitions
                </p>
                {shuffledDefs.map((def) => {
                  const matched = matchedIds.includes(def.id);
                  return (
                    <button
                      key={def.id}
                      type="button"
                      disabled={matched || !selectedTermId || answeredState.checked}
                      onClick={() => {
                        if (selectedTermId === def.id) {
                          const next = [...matchedIds, def.id];
                          setMatchedIds(next);
                          setSelectedTermId(null);
                          if (next.length === (currentQ as MatchPairsQuestion).pairs.length) {
                            finalizeAnswer(true);
                          }
                        } else {
                          setPairShake(true);
                          setSelectedTermId(null);
                          window.setTimeout(() => setPairShake(false), 320);
                        }
                      }}
                      className={`w-full text-left px-4 py-3 rounded-xl border text-sm transition-colors cursor-pointer disabled:cursor-default ${
                        matched
                          ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200'
                          : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-60'
                      }`}
                    >
                      {def.definition}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          ) : null}

          {/* 4. Fill-in-the-Blank Token Builder */}
          {currentQ.type === 'fill-blank' ? (
            <div className="space-y-5">
              <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-base leading-loose text-slate-900 dark:text-slate-100">
                {(currentQ as FillBlankQuestion).sentenceParts.map((part, i) => (
                  <span key={i}>
                    {part}{' '}
                    {i < (currentQ as FillBlankQuestion).correctTokens.length ? (
                      <button
                        type="button"
                        disabled={answeredState.checked}
                        onClick={() => {
                          if (placedTokens[i]) {
                            setPlacedTokens((prev) => prev.filter((_, idx) => idx !== i));
                          }
                        }}
                        className={`inline-flex items-center px-3 py-0.5 mx-1 rounded-md border font-mono text-sm min-w-[100px] justify-center transition-colors cursor-pointer ${
                          placedTokens[i]
                            ? answeredState.checked
                              ? placedTokens[i] ===
                                (currentQ as FillBlankQuestion).correctTokens[i]
                                ? 'border-emerald-600 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200'
                                : 'border-rose-600 bg-rose-50 text-rose-800 dark:bg-rose-950/50 dark:text-rose-200'
                              : 'border-blue-600 bg-blue-50 text-blue-900 dark:bg-blue-950/50 dark:text-blue-200'
                            : 'border-dashed border-slate-400 text-slate-400'
                        }`}
                      >
                        {placedTokens[i] || `slot ${i + 1}`}
                      </button>
                    ) : null}
                  </span>
                ))}
              </div>

              <div className="flex flex-wrap gap-2">
                {(currentQ as FillBlankQuestion).tokens.map((tok) => {
                  const used = placedTokens.includes(tok);
                  return (
                    <button
                      key={tok}
                      type="button"
                      disabled={
                        used ||
                        answeredState.checked ||
                        placedTokens.length >= (currentQ as FillBlankQuestion).correctTokens.length
                      }
                      onClick={() => setPlacedTokens((prev) => [...prev, tok])}
                      className={`px-3.5 py-2 rounded-lg text-sm font-mono font-medium border transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-default ${
                        'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-blue-500'
                      }`}
                    >
                      {tok}
                    </button>
                  );
                })}
              </div>

              {!answeredState.checked ? (
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    disabled={
                      placedTokens.length < (currentQ as FillBlankQuestion).correctTokens.length
                    }
                    onClick={() => {
                      const correct = (currentQ as FillBlankQuestion).correctTokens.every(
                        (tok, i) => placedTokens[i] === tok
                      );
                      finalizeAnswer(correct);
                    }}
                    className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-40 rounded-lg cursor-pointer"
                  >
                    Check answer
                  </button>
                  {placedTokens.length > 0 ? (
                    <button
                      type="button"
                      onClick={() => setPlacedTokens([])}
                      className="text-xs font-medium text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                    >
                      Clear slots
                    </button>
                  ) : null}
                </div>
              ) : null}
            </div>
          ) : null}

          {/* Explanation Feedback Reveal */}
          <AnimatePresence>
            {answeredState.checked ? (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  answeredState.correct
                    ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900'
                    : 'bg-rose-50/70 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  {answeredState.correct ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-5 h-5 text-rose-700 dark:text-rose-400 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <p className="text-sm font-semibold text-slate-950 dark:text-white">
                      {answeredState.correct ? 'Correct' : 'Not quite right'}
                    </p>
                    <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300 mt-0.5">
                      {currentQ.explanation}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 text-sm font-semibold text-white bg-slate-900 hover:bg-blue-700 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-blue-400 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {qIdx + 1 >= questions.length ? 'View results' : 'Next question'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
