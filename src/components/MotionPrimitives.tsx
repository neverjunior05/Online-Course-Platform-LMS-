import React, { useEffect, useState } from 'react';
import {
  animate,
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { BookOpen, Flame, Sparkles, Trophy, Zap } from 'lucide-react';
import { XpToastMessage } from '../types/lms';

/**
 * Hairline scroll-linked reading progress indicator pinned at top of lesson view.
 */
export function ScrollProgressBar({ color = '#1D4ED8' }: { color?: string }) {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: '0% 50%', backgroundColor: color }}
      className="fixed top-0 left-0 right-0 h-[3px] z-50 pointer-events-none"
    />
  );
}

/**
 * Spring-animated numeric counter for XP, streaks, percentages, and totals.
 */
export function CountUpNumber({
  value,
  suffix = '',
  className = '',
  duration = 0.75,
}: {
  value: number;
  suffix?: string;
  className?: string;
  duration?: number;
}) {
  const [display, setDisplay] = useState(value);
  const mv = useMotionValue(display);

  useEffect(() => {
    const controls = animate(mv, value, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => setDisplay(Math.round(latest)),
    });
    return () => controls.stop();
  }, [value, duration]);

  return (
    <span className={`tabular-nums ${className}`}>
      {display.toLocaleString()}
      {suffix}
    </span>
  );
}

/**
 * Smooth SVG circular progress ring powered by Framer Motion stroke animation.
 */
export function AnimatedRing({
  progress,
  size = 64,
  strokeWidth = 6,
  color = '#1D4ED8',
  trackColor = 'rgba(148, 163, 184, 0.25)',
  children,
  className = '',
}: {
  progress: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
  trackColor?: string;
  children?: React.ReactNode;
  className?: string;
}) {
  const clamped = Math.max(0, Math.min(100, progress));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 ${className}`}
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth={strokeWidth}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
        />
      </svg>
      {children ? (
        <div className="absolute inset-0 flex items-center justify-center">{children}</div>
      ) : null}
    </div>
  );
}

/**
 * Subtle compositor-only hover card with cursor-reactive sheen.
 */
export function MagneticCard({
  children,
  className = '',
  onClick,
}: {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}) {
  const x = useMotionValue(0.5);
  const y = useMotionValue(0.5);
  const rotateX = useSpring(useTransform(y, [0, 1], [1.8, -1.8]), { stiffness: 280, damping: 28 });
  const rotateY = useSpring(useTransform(x, [0, 1], [-1.8, 1.8]), { stiffness: 280, damping: 28 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - rect.left) / rect.width);
    y.set((e.clientY - rect.top) / rect.height);
  };

  const handleMouseLeave = () => {
    x.set(0.5);
    y.set(0.5);
  };

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
      style={{ rotateX, rotateY, transformPerspective: 900 }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Resilient course cover frame with fallback gradient + SVG motif.
 */
export function CourseImageFrame({
  src,
  alt,
  accentHex,
  variant,
  className = '',
}: {
  src?: string;
  alt: string;
  accentHex: string;
  variant?: 'compound-curve';
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (variant === 'compound-curve') {
    return <CompoundCurveCover accentHex={accentHex} className={className} />;
  }

  if (!src || failed) {
    return (
      <div
        className={`relative overflow-hidden flex items-center justify-center bg-slate-100 dark:bg-slate-800 ${className}`}
        style={{
          backgroundImage: `radial-gradient(circle at 22% 18%, ${accentHex}28, transparent 58%), radial-gradient(circle at 82% 85%, ${accentHex}1F, transparent 50%)`,
        }}
      >
        <div className="flex flex-col items-center gap-2 text-slate-600 dark:text-slate-300">
          <BookOpen className="w-8 h-8 opacity-75" strokeWidth={1.6} />
          <span className="text-xs font-medium px-4 text-center">{alt}</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-slate-100 dark:bg-slate-800 ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
      />
    </div>
  );
}

/**
 * Live animated SVG cover artwork for the Quantitative Thinking course.
 */
export function CompoundCurveCover({
  accentHex = '#059669',
  className = '',
}: {
  accentHex?: string;
  className?: string;
}) {
  return (
    <div
      className={`relative overflow-hidden bg-[#EEF3F2] dark:bg-[#0E1E1B] flex items-center justify-center ${className}`}
    >
      <svg
        viewBox="0 0 400 300"
        className="w-full h-full"
        aria-label="Exponential compounding vs linear growth curve illustration"
      >
        <defs>
          <linearGradient id="compoundArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={accentHex} stopOpacity="0.28" />
            <stop offset="100%" stopColor={accentHex} stopOpacity="0.02" />
          </linearGradient>
        </defs>
        {/* Hairline coordinate grid */}
        {[60, 120, 180, 240].map((y) => (
          <line
            key={y}
            x1="36"
            y1={y}
            x2="368"
            y2={y}
            stroke="currentColor"
            className="text-slate-300/70 dark:text-slate-700/60"
            strokeWidth="1"
            strokeDasharray="3 5"
          />
        ))}
        {[80, 160, 240, 320].map((x) => (
          <line
            key={x}
            x1={x}
            y1="32"
            x2={x}
            y2="262"
            stroke="currentColor"
            className="text-slate-300/50 dark:text-slate-700/40"
            strokeWidth="1"
          />
        ))}
        {/* Area under exponential curve */}
        <motion.path
          d="M 40 245 Q 150 236 225 190 T 360 44 L 360 250 L 40 250 Z"
          fill="url(#compoundArea)"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        />
        {/* Linear reference dashed line */}
        <motion.line
          x1="40"
          y1="245"
          x2="360"
          y2="148"
          stroke="#64748B"
          strokeWidth="2"
          strokeDasharray="6 6"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
        />
        {/* Exponential curve */}
        <motion.path
          d="M 40 245 Q 150 236 225 190 T 360 44"
          fill="none"
          stroke={accentHex}
          strokeWidth="3.5"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.25, ease: [0.16, 1, 0.3, 1] }}
        />
        {/* Inflection & peak nodes */}
        <motion.circle
          cx="225"
          cy="190"
          r="5"
          fill="#FFFFFF"
          stroke={accentHex}
          strokeWidth="2.5"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.7, type: 'spring', stiffness: 320, damping: 18 }}
        />
        <motion.circle
          cx="360"
          cy="44"
          r="6"
          fill={accentHex}
          initial={{ scale: 0 }}
          animate={{ scale: [0, 1.35, 1] }}
          transition={{ delay: 1.05, duration: 0.45 }}
        />
        {/* Clean axis labels */}
        <text x="44" y="274" className="fill-slate-500 dark:fill-slate-400 text-[10px] font-mono">
          t = 0
        </text>
        <text x="328" y="274" className="fill-slate-500 dark:fill-slate-400 text-[10px] font-mono">
          t = 20y
        </text>
        <text x="278" y="138" className="fill-slate-500 dark:fill-slate-400 text-[10px] font-mono">
          Linear
        </text>
        <text
          x="268"
          y="64"
          fill={accentHex}
          className="text-[10.5px] font-mono font-medium"
        >
          Compound
        </text>
      </svg>
    </div>
  );
}

/**
 * Floating celebratory XP / combo toast stack.
 */
export function XpToastStack({ toasts }: { toasts: XpToastMessage[] }) {
  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-2.5 pointer-events-none"
    >
      {toasts.map((toast) => {
        const icon =
          toast.tone === 'combo' ? (
            <Flame className="w-4 h-4 text-amber-500" />
          ) : toast.tone === 'badge' ? (
            <Trophy className="w-4 h-4 text-amber-500" />
          ) : toast.tone === 'complete' ? (
            <Sparkles className="w-4 h-4 text-emerald-500" />
          ) : (
            <Zap className="w-4 h-4 text-blue-500" />
          );

        return (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 20, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -14, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
            className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-lg text-sm text-slate-900 dark:text-slate-100"
          >
            {icon}
            <span className="font-medium">{toast.label}</span>
            {toast.amount > 0 ? (
              <span className="font-mono font-semibold text-blue-700 dark:text-blue-400 tabular-nums">
                +{toast.amount} XP
              </span>
            ) : null}
          </motion.div>
        );
      })}
    </div>
  );
}
