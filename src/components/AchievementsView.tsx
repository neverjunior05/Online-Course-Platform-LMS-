import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Compass,
  Flame,
  Layers,
  Lock,
  Moon,
  RotateCcw,
  Sparkles,
  Sun,
  Target,
  Zap,
} from 'lucide-react';
import { ACHIEVEMENTS, computeLevel } from '../data/achievements';
import { COURSES } from '../data/courses';
import { AchievementDef, StudentState } from '../types/lms';
import { AnimatedRing, CountUpNumber } from './MotionPrimitives';

function BadgeIcon({ icon, unlocked }: { icon: AchievementDef['icon']; unlocked: boolean }) {
  const cls = `w-5 h-5 ${unlocked ? 'text-blue-700 dark:text-blue-400' : 'text-slate-400'}`;
  switch (icon) {
    case 'flame':
      return <Flame className={unlocked ? 'w-5 h-5 text-amber-600 dark:text-amber-400' : cls} />;
    case 'zap':
      return <Zap className={cls} />;
    case 'award':
      return <Award className={cls} />;
    case 'book':
      return <BookOpen className={cls} />;
    case 'target':
      return <Target className={cls} />;
    case 'layers':
      return <Layers className={cls} />;
    case 'sparkles':
      return <Sparkles className={cls} />;
    default:
      return <Compass className={cls} />;
  }
}

export function AchievementsView({
  state,
  onToggleTheme,
  onResetProgress,
}: {
  state: StudentState;
  onToggleTheme: () => void;
  onResetProgress: () => void;
}) {
  const [selectedDayIdx, setSelectedDayIdx] = useState(state.weeklyActivity.length - 1);
  const [confirmReset, setConfirmReset] = useState(false);

  const levelInfo = computeLevel(state.xp);
  const maxXp = Math.max(80, ...state.weeklyActivity.map((d) => d.xp));
  const selectedDay = state.weeklyActivity[selectedDayIdx] || state.weeklyActivity[state.weeklyActivity.length - 1];
  const weeklyTotalXp = state.weeklyActivity.reduce((s, d) => s + d.xp, 0);
  const unlockedCount = ACHIEVEMENTS.filter(
    (a) => a.getProgress(state, COURSES.length).unlocked
  ).length;

  return (
    <div className="max-w-[1280px] mx-auto px-5 md:px-8 pt-10 pb-20 space-y-10">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-200 dark:border-slate-800 pb-7">
        <div>
          <h1 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-slate-950 dark:text-white">
            Achievements & Activity
          </h1>
          <p className="mt-2 text-base text-slate-600 dark:text-slate-400">
            Track your level progression, weekly study cadence, and earned milestones.
          </p>
        </div>

        <button
          type="button"
          onClick={onToggleTheme}
          className="inline-flex items-center gap-2 self-start px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          {state.theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          {state.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        </button>
      </header>

      {/* Top Row: Level Card + Interactive 7-day Activity Chart */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-6">
          <div className="flex items-center gap-5">
            <AnimatedRing
              progress={levelInfo.progressPct}
              size={92}
              strokeWidth={8}
              color="#1D4ED8"
            >
              <span className="font-display text-2xl font-bold tabular-nums text-slate-950 dark:text-white">
                {levelInfo.level}
              </span>
            </AnimatedRing>
            <div>
              <p className="text-xs font-medium text-blue-700 dark:text-blue-400">
                Current rank
              </p>
              <h2 className="font-display text-2xl font-bold text-slate-950 dark:text-white">
                {levelInfo.title}
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 font-mono tabular-nums mt-0.5">
                {levelInfo.currentXp} / {levelInfo.nextLevelXp} XP to level {levelInfo.level + 1}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-100 dark:border-slate-800 text-center">
            <div>
              <p className="font-display text-xl font-bold text-slate-950 dark:text-white">
                <CountUpNumber value={state.xp} />
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Total XP</p>
            </div>
            <div>
              <p className="font-display text-xl font-bold text-slate-950 dark:text-white">
                <CountUpNumber value={state.streakDays} />
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Day streak</p>
            </div>
            <div>
              <p className="font-display text-xl font-bold text-slate-950 dark:text-white tabular-nums">
                {unlockedCount}/{ACHIEVEMENTS.length}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Unlocked</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
                Last 7 days activity
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {weeklyTotalXp} XP earned this week · Select a bar to inspect
              </p>
            </div>
            {selectedDay ? (
              <div className="text-right font-mono text-xs tabular-nums">
                <p className="font-semibold text-slate-900 dark:text-white">
                  {selectedDay.label}: {selectedDay.xp} XP
                </p>
                <p className="text-slate-500 dark:text-slate-400">
                  {selectedDay.minutes} min studied
                </p>
              </div>
            ) : null}
          </div>

          <div className="h-[156px] flex items-end gap-3 pt-4">
            {state.weeklyActivity.map((day, idx) => {
              const heightPct = day.xp === 0 ? 4 : Math.max(12, Math.round((day.xp / maxXp) * 100));
              const active = idx === selectedDayIdx;
              return (
                <button
                  key={day.dayKey}
                  type="button"
                  onClick={() => setSelectedDayIdx(idx)}
                  className="flex-1 h-full flex flex-col items-center justify-end gap-2 group cursor-pointer focus-visible:outline-none"
                >
                  <motion.div
                    initial={{ scaleY: 0 }}
                    animate={{ scaleY: 1 }}
                    transition={{
                      duration: 0.45,
                      delay: idx * 0.04,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    style={{
                      height: `${heightPct}%`,
                      transformOrigin: 'bottom',
                    }}
                    className={`w-full max-w-[46px] rounded-t-lg transition-colors ${
                      active
                        ? 'bg-blue-700 dark:bg-blue-500'
                        : day.xp > 0
                          ? 'bg-blue-200 dark:bg-blue-900/70 group-hover:bg-blue-400 dark:group-hover:bg-blue-700'
                          : 'bg-slate-200 dark:bg-slate-800'
                    }`}
                  />
                  <span
                    className={`text-xs font-medium ${
                      active
                        ? 'text-slate-950 dark:text-white'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {day.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Milestone Badges Grid */}
      <section className="space-y-4">
        <h2 className="font-display text-xl font-semibold text-slate-950 dark:text-white">
          Milestone badges
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {ACHIEVEMENTS.map((badge, idx) => {
            const { current, target, unlocked } = badge.getProgress(state, COURSES.length);
            const pct = Math.round((current / Math.max(1, target)) * 100);
            return (
              <motion.div
                key={badge.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.32, delay: idx * 0.03 }}
                className={`p-5 rounded-2xl border flex flex-col justify-between gap-4 transition-colors ${
                  unlocked
                    ? 'bg-white dark:bg-slate-900 border-blue-200 dark:border-blue-900'
                    : 'bg-white/70 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                        unlocked
                          ? 'bg-blue-50 dark:bg-blue-950/60'
                          : 'bg-slate-100 dark:bg-slate-800'
                      }`}
                    >
                      <BadgeIcon icon={badge.icon} unlocked={unlocked} />
                    </div>
                    {unlocked ? (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Earned
                      </span>
                    ) : (
                      <Lock className="w-3.5 h-3.5 text-slate-400" />
                    )}
                  </div>
                  <div>
                    <h3 className="font-display text-base font-semibold text-slate-950 dark:text-white">
                      {badge.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {badge.description}
                    </p>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                    <span>{badge.criteriaLabel}</span>
                    <span>
                      {current}/{target}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                      className={`h-full rounded-full ${
                        unlocked ? 'bg-emerald-600' : 'bg-blue-600'
                      }`}
                    />
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Local Data Control */}
      <section className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-base font-semibold text-slate-950 dark:text-white">
            Local progress storage
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            Your courses, quiz scores, streak, and study notes are saved in this browser’s
            local storage.
          </p>
        </div>

        {confirmReset ? (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                onResetProgress();
                setConfirmReset(false);
              }}
              className="px-4 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg cursor-pointer"
            >
              Confirm reset
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-lg cursor-pointer"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset progress
          </button>
        )}
      </section>
    </div>
  );
}
