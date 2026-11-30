import { AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import { motion } from 'motion/react';
import { SandboxParams, SimulationFrame, VisualizerMode } from '../types/lesson';
import { ArrayStageSVG } from './ArrayStageSVG';

interface BigOStageSVGProps {
  mode: VisualizerMode;
  frame: SimulationFrame;
  selectedCurve: SandboxParams['selectedCurve'];
  onSelectCurve: (curve: SandboxParams['selectedCurve']) => void;
  onSelectCell?: (index: number) => void;
}

const STATUS_BADGE_STYLES: Record<
  SimulationFrame['statusTone'],
  { text: string; bg: string; border: string; icon: 'info' | 'check' | 'warn' }
> = {
  azure: {
    text: 'text-sky-700 dark:text-sky-300',
    bg: 'bg-sky-50 dark:bg-sky-950/60',
    border: 'border-sky-200 dark:border-sky-800/80',
    icon: 'info',
  },
  emerald: {
    text: 'text-emerald-700 dark:text-emerald-300',
    bg: 'bg-emerald-50 dark:bg-emerald-950/60',
    border: 'border-emerald-200 dark:border-emerald-800/80',
    icon: 'check',
  },
  amber: {
    text: 'text-amber-700 dark:text-amber-300',
    bg: 'bg-amber-50 dark:bg-amber-950/60',
    border: 'border-amber-200 dark:border-amber-800/80',
    icon: 'warn',
  },
  coral: {
    text: 'text-rose-700 dark:text-rose-300',
    bg: 'bg-rose-50 dark:bg-rose-950/60',
    border: 'border-rose-200 dark:border-rose-800/80',
    icon: 'warn',
  },
};

type CurveKey = 'O(1)' | 'O(log n)' | 'O(n)' | 'O(n log n)' | 'O(n²)' | 'O(2^n)';

const CURVE_DEFS: {
  key: CurveKey;
  label: string;
  stroke: string;
  dot: string;
  text: string;
  fn: (n: number) => number;
}[] = [
  {
    key: 'O(1)',
    label: 'O(1)',
    stroke: 'stroke-emerald-600 dark:stroke-emerald-400',
    dot: 'fill-emerald-600 dark:fill-emerald-400',
    text: 'text-emerald-700 dark:text-emerald-300',
    fn: () => 1,
  },
  {
    key: 'O(log n)',
    label: 'O(log n)',
    stroke: 'stroke-teal-600 dark:stroke-teal-400',
    dot: 'fill-teal-600 dark:fill-teal-400',
    text: 'text-teal-700 dark:text-teal-300',
    fn: (n) => Math.max(1, Math.log2(n)),
  },
  {
    key: 'O(n)',
    label: 'O(n)',
    stroke: 'stroke-sky-600 dark:stroke-sky-400',
    dot: 'fill-sky-600 dark:fill-sky-400',
    text: 'text-sky-700 dark:text-sky-300',
    fn: (n) => n,
  },
  {
    key: 'O(n log n)',
    label: 'O(n log n)',
    stroke: 'stroke-indigo-600 dark:stroke-indigo-400',
    dot: 'fill-indigo-600 dark:fill-indigo-400',
    text: 'text-indigo-700 dark:text-indigo-300',
    fn: (n) => n * Math.max(1, Math.log2(n)),
  },
  {
    key: 'O(n²)',
    label: 'O(n²)',
    stroke: 'stroke-amber-600 dark:stroke-amber-400',
    dot: 'fill-amber-600 dark:fill-amber-400',
    text: 'text-amber-700 dark:text-amber-300',
    fn: (n) => n * n,
  },
  {
    key: 'O(2^n)',
    label: 'O(2ⁿ)',
    stroke: 'stroke-rose-600 dark:stroke-rose-400',
    dot: 'fill-rose-600 dark:fill-rose-400',
    text: 'text-rose-700 dark:text-rose-300',
    fn: (n) => Math.pow(2, Math.min(n, 13)),
  },
];

export function BigOStageSVG({
  mode,
  frame,
  selectedCurve,
  onSelectCurve,
  onSelectCell,
}: BigOStageSVGProps) {
  // Cell-based Big-O modes reuse the crisp ArrayStageSVG array renderer
  if (mode === 'big-o-constant' || mode === 'big-o-log' || mode === 'big-o-linear') {
    const mappedMode = mode === 'big-o-constant' ? 'memory' : 'linear-search';
    return (
      <ArrayStageSVG
        mode={mappedMode}
        frame={frame}
        onSelectCell={onSelectCell}
      />
    );
  }

  const statusStyle = STATUS_BADGE_STYLES[frame.statusTone];

  return (
    <div className="flex flex-col rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0F172A]">
      {/* Top Status Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span className="font-mono font-medium text-slate-700 tabular-nums dark:text-slate-300">
            Step {frame.stepIndex + 1}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">Ops: {frame.operationCount.toLocaleString()}</span>
        </div>

        <div
          className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-[11px] font-semibold tracking-wide ${statusStyle.bg} ${statusStyle.border} ${statusStyle.text}`}
        >
          {statusStyle.icon === 'check' && <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />}
          {statusStyle.icon === 'warn' && <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />}
          {statusStyle.icon === 'info' && <Info className="h-3.5 w-3.5" aria-hidden="true" />}
          <span>{frame.statusLabel}</span>
        </div>
      </div>

      {/* Stage Body */}
      <div className="bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:20px_20px] px-4 py-5 dark:bg-[radial-gradient(#1e293b_1px,transparent_1px)] sm:px-6">
        {/* Mode 1: Race Bars (Lesson 1) */}
        {mode === 'big-o-intro' && frame.bigOBars && (
          <div className="mx-auto max-w-2xl space-y-5 py-4">
            {frame.bigOBars.map((bar) => {
              const pct = Math.max(3, Math.min(100, (bar.value / bar.maxValue) * 100));
              const fillCls =
                bar.tone === 'emerald'
                  ? 'bg-emerald-600 dark:bg-emerald-400'
                  : bar.tone === 'coral'
                    ? 'bg-rose-600 dark:bg-rose-400'
                    : bar.tone === 'amber'
                      ? 'bg-amber-500 dark:bg-amber-400'
                      : 'bg-sky-600 dark:bg-sky-400';

              return (
                <div
                  key={bar.label}
                  className="rounded-xl border border-slate-200 bg-white/95 p-4 dark:border-slate-800 dark:bg-slate-900/95"
                >
                  <div className="mb-2 flex items-baseline justify-between gap-2">
                    <div>
                      <span className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                        {bar.label}
                      </span>
                      {bar.sublabel && (
                        <span className="ml-2 text-xs text-slate-500 dark:text-slate-400">
                          {bar.sublabel}
                        </span>
                      )}
                    </div>
                    <span className="font-mono text-sm font-bold text-slate-900 tabular-nums dark:text-slate-100">
                      {bar.value.toLocaleString()} {bar.unit}
                    </span>
                  </div>
                  <div className="h-4 w-full overflow-hidden rounded-md bg-slate-100 dark:bg-slate-800">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ type: 'spring', stiffness: 260, damping: 28 }}
                      className={`h-full rounded-md ${fillCls}`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Mode 5: Quadratic n x n Pair Grid (Lesson 5) */}
        {mode === 'big-o-quadratic' && frame.bigOGrid && (() => {
          const { size, activeRow, activeCol, filledCount } = frame.bigOGrid;
          const cellSize = size <= 4 ? 54 : 44;
          const gap = 8;
          const gridW = size * cellSize + (size - 1) * gap;
          const svgW = 540;
          const svgH = size * cellSize + (size - 1) * gap + 70;
          const startX = (svgW - gridW) / 2;
          const startY = 38;

          return (
            <svg viewBox={`0 0 ${svgW} ${svgH}`} className="mx-auto h-auto w-full max-w-[540px] select-none">
              <text
                x={svgW / 2}
                y={18}
                textAnchor="middle"
                className="fill-slate-500 font-mono text-xs dark:fill-slate-400"
              >
                {size} × {size} Pair Matrix ({filledCount} / {size * size} pairs evaluated)
              </text>

              {Array.from({ length: size }, (_, r) =>
                Array.from({ length: size }, (_, c) => {
                  const linearIdx = r * size + c;
                  const isFilled = linearIdx < filledCount;
                  const isCurrent = r === activeRow && c === activeCol;
                  const x = startX + c * (cellSize + gap);
                  const y = startY + r * (cellSize + gap);
                  return (
                    <motion.g
                      key={`${r}-${c}`}
                      initial={false}
                      animate={{ scale: isCurrent ? 1.06 : 1 }}
                      transition={{ duration: 0.16 }}
                      style={{ transformOrigin: `${x + cellSize / 2}px ${y + cellSize / 2}px` }}
                    >
                      <rect
                        x={x}
                        y={y}
                        width={cellSize}
                        height={cellSize}
                        rx={8}
                        className={
                          isCurrent
                            ? 'fill-rose-50 stroke-rose-600 dark:fill-rose-950/70 dark:stroke-rose-400'
                            : isFilled
                              ? 'fill-amber-50 stroke-amber-500 dark:fill-amber-950/50 dark:stroke-amber-400'
                              : 'fill-white stroke-slate-200 dark:fill-slate-900 dark:stroke-slate-800'
                        }
                        strokeWidth={isCurrent ? 2.2 : 1.5}
                      />
                      <text
                        x={x + cellSize / 2}
                        y={y + cellSize / 2 + 4}
                        textAnchor="middle"
                        className={`font-mono text-xs font-semibold ${
                          isCurrent
                            ? 'fill-rose-900 dark:fill-rose-100'
                            : isFilled
                              ? 'fill-amber-900 dark:fill-amber-100'
                              : 'fill-slate-400 dark:fill-slate-600'
                        }`}
                      >
                        {r},{c}
                      </text>
                    </motion.g>
                  );
                })
              )}
            </svg>
          );
        })()}

        {/* Mode 6: Drop Constants & Lower Terms Breakdown (Lesson 6) */}
        {mode === 'big-o-simplify' && frame.bigOSimplify && (() => {
          const { n, dominant, linear, constant, expression, simplified } = frame.bigOSimplify;
          const total = dominant + linear + constant;
          const domPct = (dominant / total) * 100;
          const linPct = (linear / total) * 100;
          const conPct = Math.max(0.5, (constant / total) * 100);

          return (
            <div className="mx-auto max-w-2xl space-y-5 py-4">
              <div className="rounded-xl border border-slate-200 bg-white/95 p-5 dark:border-slate-800 dark:bg-slate-900/95">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <code className="font-mono text-sm font-semibold text-slate-900 dark:text-white">
                    {expression} at n = {n}
                  </code>
                  <span className="font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                    Simplifies → {simplified}
                  </span>
                </div>

                {/* Proportional Stacked Bar */}
                <div className="flex h-8 w-full overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700">
                  <motion.div
                    animate={{ width: `${domPct}%` }}
                    transition={{ type: 'spring', stiffness: 260, damping: 28 }}
                    className="flex items-center justify-center bg-rose-600 text-[11px] font-mono font-semibold text-white dark:bg-rose-500"
                    title={`3n² = ${dominant}`}
                  >
                    {domPct >= 14 ? `3n² (${Math.round(domPct)}%)` : ''}
                  </motion.div>
                  <motion.div
                    animate={{ width: `${linPct}%` }}
                    transition={{ type: 'spring', stiffness: 260, damping: 28 }}
                    className="flex items-center justify-center bg-amber-500 text-[11px] font-mono font-semibold text-slate-950 dark:bg-amber-400"
                    title={`50n = ${linear}`}
                  >
                    {linPct >= 14 ? `50n (${Math.round(linPct)}%)` : ''}
                  </motion.div>
                  <motion.div
                    animate={{ width: `${conPct}%` }}
                    transition={{ type: 'spring', stiffness: 260, damping: 28 }}
                    className="flex items-center justify-center bg-sky-600 text-[10px] font-mono font-semibold text-white dark:bg-sky-400 dark:text-slate-950"
                    title={`100`}
                  >
                    {conPct >= 10 ? '100' : ''}
                  </motion.div>
                </div>

                {/* Term Legend */}
                <div className="mt-4 grid grid-cols-3 gap-3 text-xs">
                  <div className="rounded-lg border border-slate-200 p-2.5 dark:border-slate-800">
                    <div className="font-mono text-rose-700 dark:text-rose-400">3n² (Dominant)</div>
                    <div className="mt-1 font-mono text-sm font-bold text-slate-900 tabular-nums dark:text-white">
                      {dominant.toLocaleString()}
                    </div>
                  </div>
                  <div className="rounded-lg border border-slate-200 p-2.5 dark:border-slate-800">
                    <div className="font-mono text-amber-700 dark:text-amber-400">50n (Dropped)</div>
                    <div className="mt-1 font-mono text-sm font-bold text-slate-900 tabular-nums dark:text-white">
                      {linear.toLocaleString()}
                    </div>
                  </div>
                  <div className="rounded-lg border border-slate-200 p-2.5 dark:border-slate-800">
                    <div className="font-mono text-sky-700 dark:text-sky-400">100 (Dropped)</div>
                    <div className="mt-1 font-mono text-sm font-bold text-slate-900 tabular-nums dark:text-white">
                      {constant}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}

        {/* Mode 7: #/big-o/7 Big-O Growth Landscape + Time/Space Trade-Offs */}
        {mode === 'big-o-landscape' && frame.bigOCurves && (() => {
          const { activeClass, cursorN, showZones, tradeoffComparison } = frame.bigOCurves;
          const w = 720;
          const h = 300;
          const padL = 52;
          const padR = 112;
          const padT = 20;
          const padB = 36;
          const plotW = w - padL - padR;
          const plotH = h - padT - padB;
          const maxN = 32;
          const maxY = Math.max(80, cursorN * cursorN * 0.85);

          const toX = (nVal: number) => padL + ((nVal - 1) / (maxN - 1)) * plotW;
          const toY = (ops: number) => {
            const clamped = Math.min(maxY, Math.max(0, ops));
            return padT + plotH - (clamped / maxY) * plotH;
          };

          const buildCurvePath = (fn: (nVal: number) => number) => {
            const steps = 40;
            const pts: string[] = [];
            for (let s = 0; s <= steps; s++) {
              const nVal = 1 + (s / steps) * (maxN - 1);
              const px = toX(nVal);
              const py = toY(fn(nVal));
              pts.push(`${s === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)}`);
            }
            return pts.join(' ');
          };

          const cursorX = toX(cursorN);
          const effectiveSelected = selectedCurve !== 'all' ? selectedCurve : activeClass;

          return (
            <div className="space-y-4">
              <svg
                viewBox={`0 0 ${w} ${h}`}
                className="mx-auto h-auto w-full max-w-[720px] select-none"
                role="img"
                aria-label="Big-O growth curves comparison"
              >
                {/* Complexity Tiers Background Bands */}
                {showZones && (
                  <g>
                    <rect
                      x={padL}
                      y={padT}
                      width={plotW}
                      height={plotH * 0.35}
                      className="fill-rose-500/6 dark:fill-rose-500/10"
                    />
                    <rect
                      x={padL}
                      y={padT + plotH * 0.35}
                      width={plotW}
                      height={plotH * 0.3}
                      className="fill-amber-500/6 dark:fill-amber-500/10"
                    />
                    <rect
                      x={padL}
                      y={padT + plotH * 0.65}
                      width={plotW}
                      height={plotH * 0.22}
                      className="fill-sky-500/6 dark:fill-sky-500/10"
                    />
                    <rect
                      x={padL}
                      y={padT + plotH * 0.87}
                      width={plotW}
                      height={plotH * 0.13}
                      className="fill-emerald-500/8 dark:fill-emerald-500/12"
                    />

                    {/* Zone Labels */}
                    <text x={padL + plotW + 8} y={padT + 22} className="fill-rose-600 font-mono text-[10px] font-semibold dark:fill-rose-400">
                      Horrible / Danger
                    </text>
                    <text x={padL + plotW + 8} y={padT + plotH * 0.48} className="fill-amber-600 font-mono text-[10px] font-semibold dark:fill-amber-400">
                      Fair / Caution
                    </text>
                    <text x={padL + plotW + 8} y={padT + plotH * 0.76} className="fill-sky-600 font-mono text-[10px] font-semibold dark:fill-sky-400">
                      Good / Linear
                    </text>
                    <text x={padL + plotW + 8} y={padT + plotH * 0.95} className="fill-emerald-600 font-mono text-[10px] font-semibold dark:fill-emerald-400">
                      Optimal
                    </text>
                  </g>
                )}

                {/* Axes */}
                <line
                  x1={padL}
                  y1={padT}
                  x2={padL}
                  y2={padT + plotH}
                  className="stroke-slate-300 dark:stroke-slate-700"
                  strokeWidth={1.5}
                />
                <line
                  x1={padL}
                  y1={padT + plotH}
                  x2={padL + plotW}
                  y2={padT + plotH}
                  className="stroke-slate-300 dark:stroke-slate-700"
                  strokeWidth={1.5}
                />

                {/* Vertical Cursor at n */}
                <motion.line
                  animate={{ x1: cursorX, x2: cursorX }}
                  transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                  y1={padT}
                  y2={padT + plotH}
                  className="stroke-slate-400 dark:stroke-slate-500"
                  strokeWidth={1.5}
                  strokeDasharray="4 4"
                />

                {/* 6 Curves */}
                {CURVE_DEFS.map((curve) => {
                  const isFocused = effectiveSelected === 'all' || effectiveSelected === curve.key;
                  const opsAtCursor = curve.fn(cursorN);
                  const dotY = toY(opsAtCursor);
                  return (
                    <g key={curve.key}>
                      <motion.path
                        d={buildCurvePath(curve.fn)}
                        fill="none"
                        animate={{ opacity: isFocused ? 1 : 0.22 }}
                        transition={{ duration: 0.2 }}
                        className={curve.stroke}
                        strokeWidth={isFocused ? 2.5 : 1.5}
                      />
                      {isFocused && (
                        <motion.circle
                          animate={{ cx: cursorX, cy: dotY }}
                          transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                          r={4.5}
                          className={`${curve.dot} stroke-white dark:stroke-slate-950`}
                          strokeWidth={1.5}
                        />
                      )}
                    </g>
                  );
                })}

                <text
                  x={padL + plotW / 2}
                  y={h - 8}
                  textAnchor="middle"
                  className="fill-slate-500 font-mono text-[11px] dark:fill-slate-400"
                >
                  Elements (n = {cursorN})
                </text>
                <text
                  x={14}
                  y={padT + plotH / 2}
                  textAnchor="middle"
                  transform={`rotate(-90 14 ${padT + plotH / 2})`}
                  className="fill-slate-500 font-mono text-[11px] dark:fill-slate-400"
                >
                  Operations
                </text>
              </svg>

              {/* Interactive Curve Filter Strip */}
              <div className="flex flex-wrap items-center justify-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onSelectCurve('all')}
                  className={`rounded-md border px-2.5 py-1 font-mono text-[11px] font-medium transition-colors ${
                    selectedCurve === 'all'
                      ? 'border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-white dark:text-slate-950'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800'
                  }`}
                >
                  All Curves
                </button>
                {CURVE_DEFS.map((curve) => {
                  const active = selectedCurve === curve.key;
                  const val = Math.round(curve.fn(cursorN));
                  return (
                    <button
                      key={curve.key}
                      type="button"
                      onClick={() => onSelectCurve(active ? 'all' : curve.key)}
                      className={`rounded-md border px-2.5 py-1 font-mono text-[11px] font-medium tabular-nums transition-colors ${
                        active
                          ? 'border-sky-600 bg-sky-50 text-sky-900 dark:border-sky-400 dark:bg-sky-950/60 dark:text-sky-100'
                          : 'border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800'
                      }`}
                    >
                      <span className={curve.text}>{curve.label}</span>
                      <span className="ml-1.5 text-slate-400 dark:text-slate-500">
                        {curve.key === 'O(2^n)' && cursorN > 13 ? '2ⁿ' : val}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Space vs. Time Trade-off Bars (Step 3) */}
              {tradeoffComparison && (
                <div className="grid gap-3 pt-1 sm:grid-cols-2">
                  <div className="rounded-xl border border-slate-200 bg-white/95 p-3.5 dark:border-slate-800 dark:bg-slate-900/95">
                    <div className="text-xs font-semibold text-slate-900 dark:text-white">
                      {tradeoffComparison.labelA}
                    </div>
                    <div className="mt-2.5 space-y-2 text-[11px] font-mono">
                      <div>
                        <div className="flex justify-between text-rose-700 dark:text-rose-400">
                          <span>Time</span>
                          <span>{tradeoffComparison.timeLabelA}</span>
                        </div>
                        <div className="mt-1 h-2 rounded bg-slate-100 dark:bg-slate-800">
                          <div className="h-full w-full rounded bg-rose-600 dark:bg-rose-400" />
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-emerald-700 dark:text-emerald-400">
                          <span>Space</span>
                          <span>{tradeoffComparison.spaceLabelA}</span>
                        </div>
                        <div className="mt-1 h-2 rounded bg-slate-100 dark:bg-slate-800">
                          <div className="h-full w-[8%] rounded bg-emerald-600 dark:bg-emerald-400" />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-white/95 p-3.5 dark:border-slate-800 dark:bg-slate-900/95">
                    <div className="text-xs font-semibold text-slate-900 dark:text-white">
                      {tradeoffComparison.labelB}
                    </div>
                    <div className="mt-2.5 space-y-2 text-[11px] font-mono">
                      <div>
                        <div className="flex justify-between text-emerald-700 dark:text-emerald-400">
                          <span>Time</span>
                          <span>{tradeoffComparison.timeLabelB}</span>
                        </div>
                        <div className="mt-1 h-2 rounded bg-slate-100 dark:bg-slate-800">
                          <div
                            className="h-full rounded bg-emerald-600 dark:bg-emerald-400"
                            style={{
                              width: `${Math.max(10, Math.min(100, (tradeoffComparison.timeB / Math.max(1, tradeoffComparison.timeA)) * 100))}%`,
                            }}
                          />
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-amber-700 dark:text-amber-400">
                          <span>Space</span>
                          <span>{tradeoffComparison.spaceLabelB}</span>
                        </div>
                        <div className="mt-1 h-2 rounded bg-slate-100 dark:bg-slate-800">
                          <div className="h-full w-[45%] rounded bg-amber-500 dark:bg-amber-400" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })()}
      </div>

      {/* Formula Bar */}
      {frame.formula && (
        <div className="border-t border-slate-200 bg-slate-50/80 px-4 py-2.5 dark:border-slate-800 dark:bg-slate-900/60">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Active Expression
            </span>
            <code className="font-mono text-xs font-medium text-slate-900 tabular-nums dark:text-sky-300">
              {frame.formula}
            </code>
          </div>
        </div>
      )}
    </div>
  );
}
