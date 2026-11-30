import { useState } from 'react';

interface OperationRow {
  operation: string;
  staticArray: string;
  dynamicArray: string;
  why: string;
}

const OPERATIONS: OperationRow[] = [
  {
    operation: 'Read / Update by Index',
    staticArray: 'O(1)',
    dynamicArray: 'O(1)',
    why: 'Direct arithmetic: base + index × elementSize.',
  },
  {
    operation: 'Append to End (push)',
    staticArray: 'N/A (fixed)',
    dynamicArray: 'O(1) amortized',
    why: 'Most pushes fill spare capacity; doubling O(n) spreads out.',
  },
  {
    operation: 'Insert at Beginning / Middle',
    staticArray: 'O(n)',
    dynamicArray: 'O(n)',
    why: 'Must shift all subsequent elements 1 slot right.',
  },
  {
    operation: 'Delete from End (pop)',
    staticArray: 'O(1)',
    dynamicArray: 'O(1)',
    why: 'Decrement logical length; zero elements need shifting.',
  },
  {
    operation: 'Delete from Beginning / Middle',
    staticArray: 'O(n)',
    dynamicArray: 'O(n)',
    why: 'Must shift trailing elements 1 slot left to close gap.',
  },
  {
    operation: 'Linear Search (unsorted)',
    staticArray: 'O(n)',
    dynamicArray: 'O(n)',
    why: 'May inspect every element before finding target or missing.',
  },
  {
    operation: 'Binary Search (sorted)',
    staticArray: 'O(log n)',
    dynamicArray: 'O(log n)',
    why: 'O(1) random access lets us halve the search range each step.',
  },
  {
    operation: 'Range Sum (with Prefix Sum)',
    staticArray: 'O(1) query',
    dynamicArray: 'O(1) query',
    why: 'prefix[R + 1] - prefix[L] after O(n) precomputation.',
  },
];

export function ComplexityView() {
  const [n, setN] = useState<number>(64);

  const o1 = 1;
  const oLogN = Math.max(1, Math.round(Math.log2(n)));
  const oN = n;
  const oN2 = n * n;

  // Build SVG curves across x in [0..1] representing input 1..n
  const w = 620;
  const h = 230;
  const padL = 48;
  const padR = 24;
  const padT = 20;
  const padB = 34;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const maxY = Math.max(16, n * 1.4);
  const samplePoints = 32;

  const buildPath = (fn: (xVal: number) => number) => {
    const pts: string[] = [];
    for (let s = 0; s <= samplePoints; s++) {
      const frac = s / samplePoints;
      const xVal = 1 + frac * (n - 1);
      const yVal = Math.min(maxY, fn(xVal));
      const px = padL + frac * plotW;
      const py = padT + plotH - (yVal / maxY) * plotH;
      pts.push(`${s === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)}`);
    }
    return pts.join(' ');
  };

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <div className="border-b border-slate-200 pb-5 dark:border-slate-800">
        <p className="font-mono text-xs text-sky-700 dark:text-sky-400">
          Asymptotic Scaling & Trade-Offs
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Array Complexity Explorer
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
          Compare how input size n impacts O(1) indexing, O(log n) binary search, O(n) shifting,
          and O(n²) naive nested scans.
        </p>
      </div>

      {/* Interactive Growth Curve + Slider */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0F172A] lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
              Operations vs. Array Size (n = {n.toLocaleString()})
            </h2>
            <div className="flex flex-wrap items-center gap-3 font-mono text-[11px]">
              <span className="text-emerald-700 dark:text-emerald-400">● O(1)</span>
              <span className="text-sky-700 dark:text-sky-400">● O(log n)</span>
              <span className="text-amber-700 dark:text-amber-400">● O(n)</span>
              <span className="text-rose-700 dark:text-rose-400">● O(n²)</span>
            </div>
          </div>

          <svg viewBox={`0 0 ${w} ${h}`} className="h-auto w-full select-none" role="img" aria-label="Time complexity comparison chart">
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

            {/* Gridlines */}
            {[0.25, 0.5, 0.75, 1].map((g) => {
              const gy = padT + plotH - g * plotH;
              return (
                <line
                  key={g}
                  x1={padL}
                  y1={gy}
                  x2={padL + plotW}
                  y2={gy}
                  className="stroke-slate-100 dark:stroke-slate-800/80"
                  strokeDasharray="4 4"
                />
              );
            })}

            {/* O(n^2) */}
            <path
              d={buildPath((x) => x * x)}
              fill="none"
              className="stroke-rose-600 dark:stroke-rose-400"
              strokeWidth={2.2}
            />
            {/* O(n) */}
            <path
              d={buildPath((x) => x)}
              fill="none"
              className="stroke-amber-600 dark:stroke-amber-400"
              strokeWidth={2.2}
            />
            {/* O(log n) */}
            <path
              d={buildPath((x) => Math.log2(x))}
              fill="none"
              className="stroke-sky-600 dark:stroke-sky-400"
              strokeWidth={2.2}
            />
            {/* O(1) */}
            <path
              d={buildPath(() => 1)}
              fill="none"
              className="stroke-emerald-600 dark:stroke-emerald-400"
              strokeWidth={2.5}
            />

            <text
              x={padL + plotW / 2}
              y={h - 8}
              textAnchor="middle"
              className="fill-slate-500 font-mono text-[11px] dark:fill-slate-400"
            >
              Input Size (1 → {n.toLocaleString()} elements)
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
        </div>

        {/* Input Size Controls & Live Counts */}
        <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0F172A] lg:col-span-5">
          <div>
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="comp-n" className="font-medium text-slate-700 dark:text-slate-300">
                Array Length (n elements)
              </label>
              <span className="font-mono text-sm font-semibold text-sky-700 tabular-nums dark:text-sky-300">
                n = {n.toLocaleString()}
              </span>
            </div>
            <input
              id="comp-n"
              type="range"
              min={8}
              max={1024}
              step={8}
              value={n}
              onChange={(e) => setN(Number(e.target.value))}
              className="mt-3 w-full accent-sky-600 dark:accent-sky-400"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-900/60">
              <div className="font-mono text-xs text-emerald-700 dark:text-emerald-400">O(1) Indexing</div>
              <div className="mt-1 font-mono text-xl font-bold text-slate-900 tabular-nums dark:text-white">
                {o1} op
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-900/60">
              <div className="font-mono text-xs text-sky-700 dark:text-sky-400">O(log n) Binary</div>
              <div className="mt-1 font-mono text-xl font-bold text-slate-900 tabular-nums dark:text-white">
                {oLogN.toLocaleString()} ops
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-900/60">
              <div className="font-mono text-xs text-amber-700 dark:text-amber-400">O(n) Shift / Scan</div>
              <div className="mt-1 font-mono text-xl font-bold text-slate-900 tabular-nums dark:text-white">
                {oN.toLocaleString()} ops
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-900/60">
              <div className="font-mono text-xs text-rose-700 dark:text-rose-400">O(n²) Nested Pairs</div>
              <div className="mt-1 font-mono text-xl font-bold text-slate-900 tabular-nums dark:text-white">
                {oN2.toLocaleString()} ops
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Reference Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0F172A]">
        <div className="border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
          <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
            Static vs. Dynamic Array Complexity Reference
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50/80 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
              <tr>
                <th className="px-5 py-3 font-medium">Operation</th>
                <th className="px-5 py-3 font-medium">Static Array</th>
                <th className="px-5 py-3 font-medium">Dynamic Array</th>
                <th className="px-5 py-3 font-medium">Underlying Reason</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {OPERATIONS.map((row) => (
                <tr key={row.operation} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30">
                  <td className="px-5 py-3 font-medium text-slate-900 dark:text-slate-100">
                    {row.operation}
                  </td>
                  <td className="px-5 py-3 font-mono text-xs text-slate-700 tabular-nums dark:text-slate-300">
                    {row.staticArray}
                  </td>
                  <td className="px-5 py-3 font-mono text-xs font-medium text-sky-700 tabular-nums dark:text-sky-300">
                    {row.dynamicArray}
                  </td>
                  <td className="px-5 py-3 text-xs text-slate-600 dark:text-slate-400">
                    {row.why}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
