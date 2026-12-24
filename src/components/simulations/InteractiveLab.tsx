import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Pause, Play, RotateCcw, SkipForward } from 'lucide-react';
import { SimulationKind } from '../../types/lms';

interface LabProps {
  kind: SimulationKind;
  onInteract: (labId: SimulationKind) => void;
}

export function InteractiveLab({ kind, onInteract }: LabProps) {
  const wrapInteract = () => onInteract(kind);

  switch (kind) {
    case 'contrast-scale':
      return <ContrastScaleLab onInteract={wrapInteract} />;
    case 'sorting-visualizer':
      return <SortingVisualizerLab onInteract={wrapInteract} />;
    case 'wave-interference':
      return <WaveInterferenceLab onInteract={wrapInteract} />;
    case 'neuron-activation':
      return <NeuronActivationLab onInteract={wrapInteract} />;
    case 'balance-bias':
      return <BalanceBiasLab onInteract={wrapInteract} />;
    case 'compound-growth':
      return <CompoundGrowthLab onInteract={wrapInteract} />;
    default:
      return null;
  }
}

/* -------------------------------------------------------------------------- */
/* 1. Design Systems — Modular Type Scale & WCAG Contrast Explorer            */
/* -------------------------------------------------------------------------- */
function relativeLuminance(hex: string): number {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const lin = (c: number) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

function contrastRatio(hexA: string, hexB: string): number {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const bright = Math.max(l1, l2);
  const dark = Math.min(l1, l2);
  return (bright + 0.05) / (dark + 0.05);
}

const SWATCH_PAIRS = [
  { label: 'Ink / Paper', fg: '#0F172A', bg: '#F8FAFC' },
  { label: 'Cobalt / White', fg: '#1D4ED8', bg: '#FFFFFF' },
  { label: 'Muted / Slate', fg: '#64748B', bg: '#F1F5F9' },
  { label: 'Light / Navy', fg: '#F8FAFC', bg: '#0F172A' },
  { label: 'Low Contrast', fg: '#94A3B8', bg: '#E2E8F0' },
];

function ContrastScaleLab({ onInteract }: { onInteract: () => void }) {
  const [basePx, setBasePx] = useState(16);
  const [ratio, setRatio] = useState(1.25);
  const [pairIdx, setPairIdx] = useState(0);

  const pair = SWATCH_PAIRS[pairIdx];
  const score = contrastRatio(pair.fg, pair.bg);
  const passAA = score >= 4.5;
  const passLarge = score >= 3.0;

  const h1Size = Math.round(basePx * Math.pow(ratio, 3));
  const h2Size = Math.round(basePx * Math.pow(ratio, 2));
  const h3Size = Math.round(basePx * ratio);

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
      <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-semibold text-slate-900 dark:text-white">
          Interactive Lab · Modular Scale & Contrast
        </span>
        <span
          className={`inline-flex items-center gap-1.5 text-xs font-mono font-medium tabular-nums ${
            passAA
              ? 'text-emerald-700 dark:text-emerald-400'
              : passLarge
                ? 'text-amber-700 dark:text-amber-400'
                : 'text-rose-700 dark:text-rose-400'
          }`}
        >
          {passAA ? (
            <CheckCircle2 className="w-3.5 h-3.5" />
          ) : (
            <AlertTriangle className="w-3.5 h-3.5" />
          )}
          {score.toFixed(2)} : 1 ·{' '}
          {passAA ? 'Passes AA Body' : passLarge ? 'Large Text Only' : 'Below AA'}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div
          className="lg:col-span-7 p-6 flex flex-col justify-center gap-3 min-h-[240px] transition-colors duration-200"
          style={{ backgroundColor: pair.bg, color: pair.fg }}
        >
          <p
            className="font-display font-bold leading-tight transition-all duration-200"
            style={{ fontSize: `${Math.min(h1Size, 46)}px` }}
          >
            Visual Rhythm ({h1Size}px)
          </p>
          <p
            className="font-display font-semibold leading-snug opacity-90 transition-all duration-200"
            style={{ fontSize: `${Math.min(h2Size, 32)}px` }}
          >
            Section Heading ({h2Size}px)
          </p>
          <p
            className="font-medium leading-normal opacity-85 transition-all duration-200"
            style={{ fontSize: `${Math.min(h3Size, 24)}px` }}
          >
            Subheading step ({h3Size}px)
          </p>
          <p
            className="leading-relaxed max-w-[46ch] pt-1 transition-all duration-200"
            style={{ fontSize: `${basePx}px` }}
          >
            Readable body copy anchors the whole modular scale at {basePx}px with a{' '}
            {ratio.toFixed(3)} step multiplier.
          </p>
        </div>

        <div className="lg:col-span-5 p-5 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800 space-y-5 bg-slate-50/70 dark:bg-slate-950/40">
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
              <label htmlFor="lab-base-size">Base body size</label>
              <span className="font-mono tabular-nums">{basePx} px</span>
            </div>
            <input
              id="lab-base-size"
              type="range"
              min={13}
              max={19}
              step={1}
              value={basePx}
              onChange={(e) => {
                setBasePx(Number(e.target.value));
                onInteract();
              }}
              className="cadence-slider"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
              <label htmlFor="lab-scale-ratio">Scale ratio</label>
              <span className="font-mono tabular-nums">{ratio.toFixed(3)}×</span>
            </div>
            <input
              id="lab-scale-ratio"
              type="range"
              min={1.125}
              max={1.414}
              step={0.001}
              value={ratio}
              onChange={(e) => {
                setRatio(Number(e.target.value));
                onInteract();
              }}
              className="cadence-slider"
            />
            <div className="flex justify-between text-[11px] font-mono text-slate-400">
              <span>1.125</span>
              <span>1.250</span>
              <span>1.414</span>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Foreground / Background pair
            </p>
            <div className="grid grid-cols-1 gap-1.5">
              {SWATCH_PAIRS.map((swatch, idx) => (
                <button
                  key={swatch.label}
                  type="button"
                  onClick={() => {
                    setPairIdx(idx);
                    onInteract();
                  }}
                  className={`flex items-center justify-between px-3 py-1.5 rounded-lg text-xs border transition-colors cursor-pointer ${
                    idx === pairIdx
                      ? 'border-blue-600 bg-white dark:bg-slate-900 text-slate-950 dark:text-white font-semibold'
                      : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-white/70 dark:hover:bg-slate-900/60'
                  }`}
                >
                  <span>{swatch.label}</span>
                  <span className="flex items-center gap-1">
                    <span
                      className="w-3.5 h-3.5 rounded-sm border border-slate-300/60"
                      style={{ backgroundColor: swatch.fg }}
                    />
                    <span
                      className="w-3.5 h-3.5 rounded-sm border border-slate-300/60"
                      style={{ backgroundColor: swatch.bg }}
                    />
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Algorithms — Live Step-by-Step Sorting Visualizer                       */
/* -------------------------------------------------------------------------- */
interface SortFrame {
  arr: number[];
  compare: [number, number] | null;
  swapped: boolean;
  sortedFrom: number;
  comparisons: number;
  swaps: number;
}

function generateBubbleFrames(seed: number[]): SortFrame[] {
  const arr = [...seed];
  const frames: SortFrame[] = [
    { arr: [...arr], compare: null, swapped: false, sortedFrom: arr.length, comparisons: 0, swaps: 0 },
  ];
  let comparisons = 0;
  let swaps = 0;
  const n = arr.length;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n - i - 1; j++) {
      comparisons++;
      frames.push({
        arr: [...arr],
        compare: [j, j + 1],
        swapped: false,
        sortedFrom: n - i,
        comparisons,
        swaps,
      });
      if (arr[j] > arr[j + 1]) {
        const tmp = arr[j];
        arr[j] = arr[j + 1];
        arr[j + 1] = tmp;
        swaps++;
        frames.push({
          arr: [...arr],
          compare: [j, j + 1],
          swapped: true,
          sortedFrom: n - i,
          comparisons,
          swaps,
        });
      }
    }
  }
  frames.push({
    arr: [...arr],
    compare: null,
    swapped: false,
    sortedFrom: 0,
    comparisons,
    swaps,
  });
  return frames;
}

function generateInsertionFrames(seed: number[]): SortFrame[] {
  const arr = [...seed];
  const frames: SortFrame[] = [
    { arr: [...arr], compare: null, swapped: false, sortedFrom: arr.length, comparisons: 0, swaps: 0 },
  ];
  let comparisons = 0;
  let swaps = 0;
  for (let i = 1; i < arr.length; i++) {
    let j = i;
    while (j > 0) {
      comparisons++;
      frames.push({
        arr: [...arr],
        compare: [j - 1, j],
        swapped: false,
        sortedFrom: arr.length,
        comparisons,
        swaps,
      });
      if (arr[j - 1] > arr[j]) {
        const tmp = arr[j - 1];
        arr[j - 1] = arr[j];
        arr[j] = tmp;
        swaps++;
        frames.push({
          arr: [...arr],
          compare: [j - 1, j],
          swapped: true,
          sortedFrom: arr.length,
          comparisons,
          swaps,
        });
        j--;
      } else {
        break;
      }
    }
  }
  frames.push({
    arr: [...arr],
    compare: null,
    swapped: false,
    sortedFrom: 0,
    comparisons,
    swaps,
  });
  return frames;
}

function makeArray(size: number): number[] {
  const vals = Array.from({ length: size }, (_, i) => Math.round(18 + ((i + 1) / size) * 76));
  for (let i = vals.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [vals[i], vals[j]] = [vals[j], vals[i]];
  }
  return vals;
}

function SortingVisualizerLab({ onInteract }: { onInteract: () => void }) {
  const [algo, setAlgo] = useState<'bubble' | 'insertion'>('bubble');
  const [size, setSize] = useState(12);
  const [speedMs, setSpeedMs] = useState(190);
  const [seedArr, setSeedArr] = useState<number[]>(() => makeArray(12));
  const [frameIdx, setFrameIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const timerRef = useRef<number | null>(null);

  const frames = useMemo(
    () => (algo === 'bubble' ? generateBubbleFrames(seedArr) : generateInsertionFrames(seedArr)),
    [algo, seedArr]
  );

  const safeIdx = Math.min(frameIdx, frames.length - 1);
  const current = frames[safeIdx];
  const isFinished = safeIdx >= frames.length - 1;

  useEffect(() => {
    if (!playing) {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      return;
    }
    if (safeIdx >= frames.length - 1) {
      setPlaying(false);
      return;
    }
    timerRef.current = window.setTimeout(() => {
      setFrameIdx((prev) => Math.min(prev + 1, frames.length - 1));
    }, speedMs);
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, [playing, safeIdx, frames.length, speedMs]);

  const handleReset = (newSize = size) => {
    setPlaying(false);
    setFrameIdx(0);
    setSeedArr(makeArray(newSize));
    onInteract();
  };

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
      <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-semibold text-slate-900 dark:text-white">
          Interactive Lab · Sorting Visualizer
        </span>
        <span className="text-xs font-mono text-slate-600 dark:text-slate-400 tabular-nums">
          Comparisons: {current.comparisons} · Swaps: {current.swaps}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-8 p-6 flex flex-col justify-between min-h-[260px] bg-slate-50/40 dark:bg-slate-950/30">
          <div className="h-[188px] flex items-end justify-center gap-1.5 sm:gap-2 pt-4">
            {current.arr.map((val, idx) => {
              const isComparing = current.compare && (idx === current.compare[0] || idx === current.compare[1]);
              const isSorted = idx >= current.sortedFrom || isFinished;
              const barColor = isFinished
                ? '#059669'
                : isComparing
                  ? current.swapped
                    ? '#D97706'
                    : '#1D4ED8'
                  : isSorted
                    ? '#0F766E'
                    : '#94A3B8';

              return (
                <div key={idx} className="flex-1 flex flex-col items-center justify-end h-full gap-1.5">
                  <motion.div
                    layout
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="w-full rounded-t-md"
                    style={{
                      height: `${val}%`,
                      backgroundColor: barColor,
                    }}
                  />
                  <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400 tabular-nums hidden sm:block">
                    {val}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="pt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 dark:border-slate-800/80 text-xs text-slate-600 dark:text-slate-400">
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-blue-700" /> Compare
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-amber-600" /> Swap
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-emerald-600" /> Sorted
              </span>
            </div>
            <span className="font-mono tabular-nums">
              Step {safeIdx} / {frames.length - 1}
            </span>
          </div>
        </div>

        <div className="lg:col-span-4 p-5 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800 space-y-5 bg-slate-50/70 dark:bg-slate-950/40">
          <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800 rounded-lg">
            {(['bubble', 'insertion'] as const).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setAlgo(key);
                  setPlaying(false);
                  setFrameIdx(0);
                  onInteract();
                }}
                className={`flex-1 py-1.5 text-xs font-semibold rounded-md capitalize transition-colors cursor-pointer ${
                  algo === key
                    ? 'bg-white dark:bg-slate-950 text-slate-950 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {key} sort
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (isFinished) {
                  setFrameIdx(0);
                  setPlaying(true);
                } else {
                  setPlaying((p) => !p);
                }
                onInteract();
              }}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer"
            >
              {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {playing ? 'Pause' : isFinished ? 'Replay' : 'Play'}
            </button>
            <button
              type="button"
              aria-label="Step forward"
              onClick={() => {
                setPlaying(false);
                setFrameIdx((prev) => Math.min(prev + 1, frames.length - 1));
                onInteract();
              }}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              <SkipForward className="w-4 h-4" />
            </button>
            <button
              type="button"
              aria-label="Shuffle new array"
              onClick={() => handleReset(size)}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
              <label htmlFor="lab-sort-size">Array size</label>
              <span className="font-mono tabular-nums">{size} items</span>
            </div>
            <input
              id="lab-sort-size"
              type="range"
              min={6}
              max={18}
              step={1}
              value={size}
              onChange={(e) => {
                const v = Number(e.target.value);
                setSize(v);
                handleReset(v);
              }}
              className="cadence-slider"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
              <label htmlFor="lab-sort-speed">Step interval</label>
              <span className="font-mono tabular-nums">{speedMs} ms</span>
            </div>
            <input
              id="lab-sort-speed"
              type="range"
              min={50}
              max={420}
              step={10}
              value={speedMs}
              onChange={(e) => {
                setSpeedMs(Number(e.target.value));
                onInteract();
              }}
              className="cadence-slider"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Physics — Dual Harmonic Wave Superposition Lab                          */
/* -------------------------------------------------------------------------- */
function WaveInterferenceLab({ onInteract }: { onInteract: () => void }) {
  const [freq, setFreq] = useState(2);
  const [phaseDeg, setPhaseDeg] = useState(40);
  const [amp2, setAmp2] = useState(0.9);
  const [playing, setPlaying] = useState(true);
  const [t, setT] = useState(0);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setT((prev) => prev + dt * 2.1);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  const phaseRad = (phaseDeg * Math.PI) / 180;
  const W = 520;
  const H = 220;
  const mid = H / 2;

  const buildPath = (fn: (u: number) => number) => {
    const pts: string[] = [];
    for (let i = 0; i <= 120; i++) {
      const u = i / 120;
      const x = 16 + u * (W - 32);
      const y = mid - fn(u) * 44;
      pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(' ');
  };

  const w1 = (u: number) => Math.sin(u * Math.PI * 2 * freq - t);
  const w2 = (u: number) => amp2 * Math.sin(u * Math.PI * 2 * freq - t + phaseRad);
  const sum = (u: number) => w1(u) + w2(u);

  const normalizedDiff = Math.abs(((phaseDeg % 360) + 360) % 360 - 180);
  const regime =
    normalizedDiff < 25
      ? 'Destructive Cancellation'
      : Math.abs(phaseDeg % 360) < 25 || Math.abs((phaseDeg % 360) - 360) < 25
        ? 'Constructive Resonance'
        : 'Partial Interference';

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
      <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-semibold text-slate-900 dark:text-white">
          Interactive Lab · Wave Superposition
        </span>
        <span className="text-xs font-mono font-medium text-blue-700 dark:text-blue-400">
          {regime}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-8 p-5 flex flex-col justify-center bg-slate-50/40 dark:bg-slate-950/30">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto">
            <line
              x1="16"
              y1={mid}
              x2={W - 16}
              y2={mid}
              stroke="currentColor"
              className="text-slate-300 dark:text-slate-700"
              strokeWidth="1"
              strokeDasharray="4 4"
            />
            <path d={buildPath(w1)} fill="none" stroke="#94A3B8" strokeWidth="1.75" opacity="0.85" />
            <path d={buildPath(w2)} fill="none" stroke="#D97706" strokeWidth="1.75" strokeDasharray="5 4" opacity="0.9" />
            <path d={buildPath(sum)} fill="none" stroke="#1D4ED8" strokeWidth="3" strokeLinecap="round" />
          </svg>
          <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-slate-600 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-4 h-0.5 bg-slate-400" /> Wave 1
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-4 h-0.5 bg-amber-600" /> Wave 2
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium text-blue-700 dark:text-blue-400">
              <span className="w-4 h-1 rounded-full bg-blue-700 dark:bg-blue-400" /> Combined (y₁ + y₂)
            </span>
          </div>
        </div>

        <div className="lg:col-span-4 p-5 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800 space-y-4 bg-slate-50/70 dark:bg-slate-950/40">
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
              <label htmlFor="lab-wave-phase">Phase shift (φ)</label>
              <span className="font-mono tabular-nums">{phaseDeg}°</span>
            </div>
            <input
              id="lab-wave-phase"
              type="range"
              min={0}
              max={360}
              step={5}
              value={phaseDeg}
              onChange={(e) => {
                setPhaseDeg(Number(e.target.value));
                onInteract();
              }}
              className="cadence-slider"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
              <label htmlFor="lab-wave-freq">Frequency (f)</label>
              <span className="font-mono tabular-nums">{freq.toFixed(1)} Hz</span>
            </div>
            <input
              id="lab-wave-freq"
              type="range"
              min={1}
              max={5}
              step={0.5}
              value={freq}
              onChange={(e) => {
                setFreq(Number(e.target.value));
                onInteract();
              }}
              className="cadence-slider"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
              <label htmlFor="lab-wave-amp">Wave 2 amplitude</label>
              <span className="font-mono tabular-nums">{amp2.toFixed(2)}</span>
            </div>
            <input
              id="lab-wave-amp"
              type="range"
              min={0.2}
              max={1.2}
              step={0.05}
              value={amp2}
              onChange={(e) => {
                setAmp2(Number(e.target.value));
                onInteract();
              }}
              className="cadence-slider"
            />
          </div>

          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                setPlaying((p) => !p);
                onInteract();
              }}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
            >
              {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {playing ? 'Pause' : 'Play'}
            </button>
            <button
              type="button"
              onClick={() => {
                setPhaseDeg(180);
                setAmp2(1);
                onInteract();
              }}
              className="px-3 py-2 text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 rounded-lg text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              180° cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. Machine Learning — Interactive Single-Neuron Perceptron                 */
/* -------------------------------------------------------------------------- */
type ActFn = 'sigmoid' | 'tanh' | 'relu';

function applyActivation(z: number, fn: ActFn): number {
  if (fn === 'sigmoid') return 1 / (1 + Math.exp(-z));
  if (fn === 'tanh') return Math.tanh(z);
  return Math.max(0, z);
}

function NeuronActivationLab({ onInteract }: { onInteract: () => void }) {
  const [x1, setX1] = useState(1.2);
  const [w1, setW1] = useState(1.1);
  const [bias, setBias] = useState(-0.3);
  const [fn, setFn] = useState<ActFn>('sigmoid');

  const z = x1 * w1 + bias;
  const y = applyActivation(z, fn);

  const W = 460;
  const H = 210;
  const xMin = -5;
  const xMax = 5;
  const mapX = (val: number) => 36 + ((val - xMin) / (xMax - xMin)) * (W - 60);
  const mapY = (val: number) => {
    if (fn === 'sigmoid') return 175 - val * 140;
    if (fn === 'tanh') return 105 - val * 68;
    return 175 - Math.min(val, 5) * 28;
  };

  const curvePath = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 80; i++) {
      const zv = xMin + (i / 80) * (xMax - xMin);
      const yv = applyActivation(zv, fn);
      pts.push(`${i === 0 ? 'M' : 'L'} ${mapX(zv).toFixed(1)} ${mapY(yv).toFixed(1)}`);
    }
    return pts.join(' ');
  }, [fn]);

  const dotX = mapX(Math.max(xMin, Math.min(xMax, z)));
  const dotY = mapY(y);

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
      <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-semibold text-slate-900 dark:text-white">
          Interactive Lab · Neuron Activation Curve
        </span>
        <span className="font-mono text-xs text-blue-700 dark:text-blue-400 tabular-nums">
          z = {z.toFixed(2)} → y = {y.toFixed(3)}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-7 p-5 flex flex-col justify-center bg-slate-50/40 dark:bg-slate-950/30">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto">
            {/* Axis lines */}
            <line x1={mapX(0)} y1="18" x2={mapX(0)} y2="188" stroke="#94A3B8" strokeWidth="1" opacity="0.5" />
            <line x1="36" y1={fn === 'tanh' ? 105 : 175} x2={W - 24} y2={fn === 'tanh' ? 105 : 175} stroke="#94A3B8" strokeWidth="1" opacity="0.5" />
            <path d={curvePath} fill="none" stroke="#4338CA" strokeWidth="3" strokeLinecap="round" />
            <line x1={dotX} y1={fn === 'tanh' ? 105 : 175} x2={dotX} y2={dotY} stroke="#1D4ED8" strokeWidth="1.5" strokeDasharray="3 3" />
            <motion.circle
              cx={dotX}
              cy={dotY}
              r="7"
              fill="#1D4ED8"
              stroke="#FFFFFF"
              strokeWidth="2.5"
              animate={{ cx: dotX, cy: dotY }}
              transition={{ type: 'spring', stiffness: 320, damping: 24 }}
            />
            <text x="36" y="200" className="fill-slate-500 text-[10px] font-mono">−5</text>
            <text x={mapX(0) - 3} y="200" className="fill-slate-500 text-[10px] font-mono">0</text>
            <text x={W - 34} y="200" className="fill-slate-500 text-[10px] font-mono">+5</text>
          </svg>
          <p className="mt-2 font-mono text-xs text-slate-600 dark:text-slate-400 text-center tabular-nums">
            y = {fn}({w1.toFixed(1)} × {x1.toFixed(1)} {bias >= 0 ? '+' : '−'} {Math.abs(bias).toFixed(1)}) = {y.toFixed(3)}
          </p>
        </div>

        <div className="lg:col-span-5 p-5 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800 space-y-4 bg-slate-50/70 dark:bg-slate-950/40">
          <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800 rounded-lg">
            {(['sigmoid', 'tanh', 'relu'] as ActFn[]).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => {
                  setFn(k);
                  onInteract();
                }}
                className={`flex-1 py-1.5 text-xs font-semibold rounded-md capitalize transition-colors cursor-pointer ${
                  fn === k
                    ? 'bg-white dark:bg-slate-950 text-slate-950 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {k}
              </button>
            ))}
          </div>

          {[
            { id: 'x1', label: 'Input signal (x)', val: x1, set: setX1, min: -4, max: 4 },
            { id: 'w1', label: 'Weight (w)', val: w1, set: setW1, min: -2, max: 2 },
            { id: 'b', label: 'Bias shift (b)', val: bias, set: setBias, min: -2.5, max: 2.5 },
          ].map((ctrl) => (
            <div key={ctrl.id} className="space-y-1.5">
              <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                <label htmlFor={`lab-nn-${ctrl.id}`}>{ctrl.label}</label>
                <span className="font-mono tabular-nums">{ctrl.val.toFixed(1)}</span>
              </div>
              <input
                id={`lab-nn-${ctrl.id}`}
                type="range"
                min={ctrl.min}
                max={ctrl.max}
                step={0.1}
                value={ctrl.val}
                onChange={(e) => {
                  ctrl.set(Number(e.target.value));
                  onInteract();
                }}
                className="cadence-slider"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 5. Behavioral Economics — Prospect Theory Loss-Aversion Curve              */
/* -------------------------------------------------------------------------- */
function BalanceBiasLab({ onInteract }: { onInteract: () => void }) {
  const [lambda, setLambda] = useState(2.25);
  const [stake, setStake] = useState(100);

  const alpha = 0.88;
  const gainUtility = Math.pow(stake, alpha);
  const lossUtility = -lambda * Math.pow(stake, alpha);
  const netFeeling = gainUtility + lossUtility;

  const W = 460;
  const H = 215;
  const cx = W / 2;
  const cy = 96;

  const curve = useMemo(() => {
    const pts: string[] = [];
    for (let i = -50; i <= 50; i++) {
      const outcome = (i / 50) * 200;
      const x = cx + (outcome / 200) * 190;
      const v =
        outcome >= 0
          ? Math.pow(outcome, alpha) * 0.58
          : -lambda * Math.pow(-outcome, alpha) * 0.36;
      const y = Math.max(16, Math.min(H - 14, cy - v));
      pts.push(`${i === -50 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [lambda]);

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
      <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-semibold text-slate-900 dark:text-white">
          Interactive Lab · Prospect Theory Value Curve
        </span>
        <span className="font-mono text-xs text-amber-700 dark:text-amber-400 tabular-nums">
          Net coin-flip feel: {netFeeling.toFixed(1)} pts
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-7 p-5 flex flex-col justify-center bg-slate-50/40 dark:bg-slate-950/30">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto">
            <line x1="28" y1={cy} x2={W - 28} y2={cy} stroke="#94A3B8" strokeWidth="1" opacity="0.55" />
            <line x1={cx} y1="14" x2={cx} y2={H - 12} stroke="#94A3B8" strokeWidth="1" opacity="0.55" />
            <path d={curve} fill="none" stroke="#B45309" strokeWidth="3" strokeLinecap="round" />
            <circle cx={cx} cy={cy} r="4.5" fill="#0F172A" />
            <text x={W - 66} y={cy - 8} className="fill-slate-500 text-[10px] font-mono">
              Gains (+)
            </text>
            <text x="30" y={cy - 8} className="fill-slate-500 text-[10px] font-mono">
              Losses (−)
            </text>
          </svg>
        </div>

        <div className="lg:col-span-5 p-5 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800 space-y-5 bg-slate-50/70 dark:bg-slate-950/40">
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
              <label htmlFor="lab-loss-lambda">Loss aversion (λ)</label>
              <span className="font-mono tabular-nums">{lambda.toFixed(2)}×</span>
            </div>
            <input
              id="lab-loss-lambda"
              type="range"
              min={1.0}
              max={3.5}
              step={0.05}
              value={lambda}
              onChange={(e) => {
                setLambda(Number(e.target.value));
                onInteract();
              }}
              className="cadence-slider"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
              <label htmlFor="lab-loss-stake">50/50 coin-flip stake</label>
              <span className="font-mono tabular-nums">±${stake}</span>
            </div>
            <input
              id="lab-loss-stake"
              type="range"
              min={20}
              max={200}
              step={10}
              value={stake}
              onChange={(e) => {
                setStake(Number(e.target.value));
                onInteract();
              }}
              className="cadence-slider"
            />
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1 text-xs">
            <div className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <p className="text-slate-500">Win +${stake}</p>
              <p className="mt-1 font-mono font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                +{gainUtility.toFixed(1)} pts
              </p>
            </div>
            <div className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <p className="text-slate-500">Lose −${stake}</p>
              <p className="mt-1 font-mono font-semibold text-rose-700 dark:text-rose-400 tabular-nums">
                {lossUtility.toFixed(1)} pts
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 6. Quantitative Thinking — Compound vs. Linear Growth Curve                */
/* -------------------------------------------------------------------------- */
function CompoundGrowthLab({ onInteract }: { onInteract: () => void }) {
  const [rate, setRate] = useState(9);
  const [years, setYears] = useState(20);
  const [monthly, setMonthly] = useState(250);

  const series = useMemo(() => {
    const pts: { year: number; linear: number; compound: number }[] = [];
    let balance = 1000;
    let contrib = 1000;
    const r = rate / 100 / 12;
    for (let y = 0; y <= years; y++) {
      pts.push({ year: y, linear: contrib, compound: balance });
      for (let m = 0; m < 12; m++) {
        balance = balance * (1 + r) + monthly;
        contrib += monthly;
      }
    }
    return pts;
  }, [rate, years, monthly]);

  const maxVal = Math.max(2000, series[series.length - 1].compound * 1.08);
  const finalCompound = series[series.length - 1].compound;
  const finalLinear = series[series.length - 1].linear;
  const rule72 = (72 / Math.max(0.5, rate)).toFixed(1);

  const W = 480;
  const H = 215;
  const mapX = (y: number) => 38 + (y / years) * (W - 60);
  const mapY = (v: number) => 185 - (v / maxVal) * 160;

  const compPath = series
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${mapX(p.year).toFixed(1)} ${mapY(p.compound).toFixed(1)}`)
    .join(' ');
  const linPath = series
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${mapX(p.year).toFixed(1)} ${mapY(p.linear).toFixed(1)}`)
    .join(' ');
  const areaPath = `${compPath} L ${mapX(years).toFixed(1)} 185 L 38 185 Z`;

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
      <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-semibold text-slate-900 dark:text-white">
          Interactive Lab · Compound vs. Linear Growth
        </span>
        <span className="font-mono text-xs text-emerald-700 dark:text-emerald-400 tabular-nums">
          Rule of 72: doubles every {rule72} yrs
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-7 p-5 flex flex-col justify-center bg-slate-50/40 dark:bg-slate-950/30">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto">
            <line x1="38" y1="185" x2={W - 22} y2="185" stroke="#94A3B8" strokeWidth="1" opacity="0.55" />
            <path d={areaPath} fill="#059669" opacity="0.14" />
            <path d={linPath} fill="none" stroke="#64748B" strokeWidth="2" strokeDasharray="5 5" />
            <path d={compPath} fill="none" stroke="#059669" strokeWidth="3" strokeLinecap="round" />
            <text x="38" y="202" className="fill-slate-500 text-[10px] font-mono">0y</text>
            <text x={W - 44} y="202" className="fill-slate-500 text-[10px] font-mono">{years}y</text>
          </svg>
          <div className="mt-2 grid grid-cols-2 gap-3 text-xs">
            <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <p className="text-slate-500">Compound total</p>
              <p className="font-mono font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                ${Math.round(finalCompound).toLocaleString()}
              </p>
            </div>
            <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <p className="text-slate-500">Linear deposits</p>
              <p className="font-mono font-semibold text-slate-700 dark:text-slate-300 tabular-nums">
                ${Math.round(finalLinear).toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 p-5 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800 space-y-4 bg-slate-50/70 dark:bg-slate-950/40">
          {[
            { id: 'rate', label: 'Annual rate', unit: '%', val: rate, set: setRate, min: 2, max: 16, step: 0.5 },
            { id: 'years', label: 'Time horizon', unit: ' yrs', val: years, set: setYears, min: 5, max: 35, step: 1 },
            { id: 'monthly', label: 'Monthly deposit', unit: '', prefix: '$', val: monthly, set: setMonthly, min: 50, max: 800, step: 25 },
          ].map((c) => (
            <div key={c.id} className="space-y-1.5">
              <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                <label htmlFor={`lab-ct-${c.id}`}>{c.label}</label>
                <span className="font-mono tabular-nums">
                  {c.prefix || ''}
                  {c.val}
                  {c.unit}
                </span>
              </div>
              <input
                id={`lab-ct-${c.id}`}
                type="range"
                min={c.min}
                max={c.max}
                step={c.step}
                value={c.val}
                onChange={(e) => {
                  c.set(Number(e.target.value));
                  onInteract();
                }}
                className="cadence-slider"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
