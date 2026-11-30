import { ArrayLesson, SandboxParams, SimulationFrame } from '../types/lesson';

interface ConceptCodeDeckProps {
  lesson: ArrayLesson;
  frame: SimulationFrame;
  totalSteps: number;
  params: SandboxParams;
  onUpdateParams: (patch: Partial<SandboxParams>) => void;
}

const VALUE_TONE_CLASSES: Record<NonNullable<SimulationFrame['variables'][number]['highlight']>, string> = {
  azure: 'text-sky-700 dark:text-sky-300',
  emerald: 'text-emerald-700 dark:text-emerald-300',
  amber: 'text-amber-700 dark:text-amber-300',
  coral: 'text-rose-700 dark:text-rose-300',
};

export function ConceptCodeDeck({
  lesson,
  frame,
  totalSteps,
  params,
  onUpdateParams,
}: ConceptCodeDeckProps) {
  return (
    <div className="flex flex-col gap-5">
      {/* Step Narrative Card */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0F172A]">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span className="font-mono font-medium tabular-nums">
            {lesson.chapterTitle} · {lesson.number}
          </span>
          <span aria-hidden="true">·</span>
          <span>{lesson.category}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">{totalSteps} Steps</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">{lesson.timeComplexity}</span>
        </div>

        <h2 className="mt-2 font-display text-lg font-semibold leading-snug text-slate-900 dark:text-slate-100">
          {frame.headline}
        </h2>

        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          {frame.explanation}
        </p>

        {frame.insight && (
          <div className="mt-3.5 rounded-lg border border-sky-200/80 bg-sky-50/70 px-3.5 py-2.5 text-xs leading-relaxed text-sky-900 dark:border-sky-800/70 dark:bg-sky-950/35 dark:text-sky-200">
            <span className="font-semibold">Key takeaway: </span>
            {frame.insight}
          </div>
        )}
      </section>

      {/* Live Variable & Cost Watch */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0F172A]">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Live State Watch
          </h3>
          <span className="font-mono text-xs text-slate-400 tabular-nums dark:text-slate-500">
            Space {lesson.spaceComplexity}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          {frame.variables.map((v) => (
            <div
              key={v.name}
              className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50/80 px-3 py-2 dark:border-slate-800/80 dark:bg-slate-900/60"
            >
              <span className="font-mono text-xs text-slate-500 dark:text-slate-400">{v.name}</span>
              <span
                className={`font-mono text-xs font-semibold tabular-nums ${
                  v.highlight ? VALUE_TONE_CLASSES[v.highlight] : 'text-slate-900 dark:text-slate-100'
                }`}
              >
                {v.value}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive Lesson Parameters */}
      {lesson.mode !== 'dynamic' &&
        lesson.mode !== 'big-o-log' &&
        lesson.mode !== 'big-o-linear' &&
        lesson.mode !== 'big-o-simplify' && (
        <section className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0F172A]">
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Interactive Parameters
          </h3>

          {(lesson.mode === 'big-o-landscape' || lesson.mode === 'big-o-intro') && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="bigo-n" className="font-medium text-slate-700 dark:text-slate-300">
                  Input Size (n elements)
                </label>
                <span className="font-mono font-semibold text-sky-700 tabular-nums dark:text-sky-300">
                  n = {params.inputSizeN}
                </span>
              </div>
              <input
                id="bigo-n"
                type="range"
                min={4}
                max={lesson.mode === 'big-o-landscape' ? 32 : 64}
                step={2}
                value={params.inputSizeN}
                onChange={(e) => onUpdateParams({ inputSizeN: Number(e.target.value) })}
                className="w-full accent-sky-600 dark:accent-sky-400"
              />
            </div>
          )}

          {lesson.mode === 'big-o-constant' && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="bigo-const-idx" className="font-medium text-slate-700 dark:text-slate-300">
                  Target Index (always 1 step)
                </label>
                <span className="font-mono font-semibold text-emerald-700 tabular-nums dark:text-emerald-300">
                  arr[{params.targetIndex}]
                </span>
              </div>
              <input
                id="bigo-const-idx"
                type="range"
                min={0}
                max={7}
                value={params.targetIndex}
                onChange={(e) => onUpdateParams({ targetIndex: Number(e.target.value) })}
                className="w-full accent-sky-600 dark:accent-sky-400"
              />
            </div>
          )}

          {lesson.mode === 'big-o-quadratic' && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="bigo-grid-n" className="font-medium text-slate-700 dark:text-slate-300">
                  Matrix Side Length (n × n)
                </label>
                <span className="font-mono font-semibold text-amber-700 tabular-nums dark:text-amber-300">
                  {Math.max(3, Math.min(5, params.inputSizeN > 5 ? 4 : params.inputSizeN))} ×{' '}
                  {Math.max(3, Math.min(5, params.inputSizeN > 5 ? 4 : params.inputSizeN))}
                </span>
              </div>
              <input
                id="bigo-grid-n"
                type="range"
                min={3}
                max={5}
                value={Math.max(3, Math.min(5, params.inputSizeN > 5 ? 4 : params.inputSizeN))}
                onChange={(e) => onUpdateParams({ inputSizeN: Number(e.target.value) })}
                className="w-full accent-sky-600 dark:accent-sky-400"
              />
            </div>
          )}

          {lesson.mode === 'memory' && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="mem-idx" className="font-medium text-slate-700 dark:text-slate-300">
                  Target Index (0–5)
                </label>
                <span className="font-mono font-semibold text-sky-700 tabular-nums dark:text-sky-300">
                  arr[{params.targetIndex}]
                </span>
              </div>
              <input
                id="mem-idx"
                type="range"
                min={0}
                max={5}
                value={params.targetIndex}
                onChange={(e) => onUpdateParams({ targetIndex: Number(e.target.value) })}
                className="w-full accent-sky-600 dark:accent-sky-400"
              />
            </div>
          )}

          {lesson.mode === 'linear-search' && (
            <div className="space-y-2.5">
              <div className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Search Target Value
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[17, 42, 35, 99].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => onUpdateParams({ targetValue: val })}
                    className={`rounded-md border px-3 py-1.5 font-mono text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      params.targetValue === val
                        ? 'border-sky-600 bg-sky-50 text-sky-700 dark:border-sky-400 dark:bg-sky-950/60 dark:text-sky-300'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    {val === 99 ? '99 (miss)' : val}
                  </button>
                ))}
              </div>
            </div>
          )}

          {lesson.mode === 'shift' && (
            <div className="space-y-3">
              <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800/80">
                {(['insert', 'delete'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => onUpdateParams({ shiftMode: m })}
                    className={`flex-1 rounded-md px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
                      params.shiftMode === m
                        ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                    }`}
                  >
                    {m === 'insert' ? 'Insert at Index' : 'Delete at Index'}
                  </button>
                ))}
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="shift-idx" className="font-medium text-slate-700 dark:text-slate-300">
                    Operation Index (0–4)
                  </label>
                  <span className="font-mono font-semibold text-amber-700 tabular-nums dark:text-amber-300">
                    index = {params.targetIndex}
                  </span>
                </div>
                <input
                  id="shift-idx"
                  type="range"
                  min={0}
                  max={4}
                  value={params.targetIndex}
                  onChange={(e) => onUpdateParams({ targetIndex: Number(e.target.value) })}
                  className="w-full accent-sky-600 dark:accent-sky-400"
                />
              </div>
            </div>
          )}

          {lesson.mode === 'two-pointer' && (
            <div className="space-y-2.5">
              <div className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Target Pair Sum
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[10, 24, 37, 30].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => onUpdateParams({ twoPointerTarget: val })}
                    className={`rounded-md border px-3 py-1.5 font-mono text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      params.twoPointerTarget === val
                        ? 'border-sky-600 bg-sky-50 text-sky-700 dark:border-sky-400 dark:bg-sky-950/60 dark:text-sky-300'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    {val === 30 ? '30 (none)' : val}
                  </button>
                ))}
              </div>
            </div>
          )}

          {lesson.mode === 'sliding-window' && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="win-k" className="font-medium text-slate-700 dark:text-slate-300">
                  Window Width (k elements)
                </label>
                <span className="font-mono font-semibold text-sky-700 tabular-nums dark:text-sky-300">
                  k = {params.windowSize}
                </span>
              </div>
              <input
                id="win-k"
                type="range"
                min={2}
                max={4}
                value={params.windowSize}
                onChange={(e) => onUpdateParams({ windowSize: Number(e.target.value) })}
                className="w-full accent-sky-600 dark:accent-sky-400"
              />
            </div>
          )}

          {lesson.mode === 'prefix-sum' && (
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="range-l" className="font-medium text-slate-700 dark:text-slate-300">
                    Left (L)
                  </label>
                  <span className="font-mono font-semibold tabular-nums">{params.rangeLeft}</span>
                </div>
                <input
                  id="range-l"
                  type="range"
                  min={0}
                  max={4}
                  value={params.rangeLeft}
                  onChange={(e) => {
                    const nextL = Number(e.target.value);
                    onUpdateParams({
                      rangeLeft: nextL,
                      rangeRight: Math.max(nextL, params.rangeRight),
                    });
                  }}
                  className="w-full accent-sky-600 dark:accent-sky-400"
                />
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="range-r" className="font-medium text-slate-700 dark:text-slate-300">
                    Right (R)
                  </label>
                  <span className="font-mono font-semibold tabular-nums">{params.rangeRight}</span>
                </div>
                <input
                  id="range-r"
                  type="range"
                  min={params.rangeLeft}
                  max={5}
                  value={params.rangeRight}
                  onChange={(e) => onUpdateParams({ rangeRight: Number(e.target.value) })}
                  className="w-full accent-sky-600 dark:accent-sky-400"
                />
              </div>
            </div>
          )}

          {lesson.mode === 'matrix-2d' && (
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="mat-r" className="font-medium text-slate-700 dark:text-slate-300">
                    Row (0–2)
                  </label>
                  <span className="font-mono font-semibold tabular-nums">{params.matrixRow}</span>
                </div>
                <input
                  id="mat-r"
                  type="range"
                  min={0}
                  max={2}
                  value={params.matrixRow}
                  onChange={(e) => onUpdateParams({ matrixRow: Number(e.target.value) })}
                  className="w-full accent-sky-600 dark:accent-sky-400"
                />
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="mat-c" className="font-medium text-slate-700 dark:text-slate-300">
                    Col (0–3)
                  </label>
                  <span className="font-mono font-semibold tabular-nums">{params.matrixCol}</span>
                </div>
                <input
                  id="mat-c"
                  type="range"
                  min={0}
                  max={3}
                  value={params.matrixCol}
                  onChange={(e) => onUpdateParams({ matrixCol: Number(e.target.value) })}
                  className="w-full accent-sky-600 dark:accent-sky-400"
                />
              </div>
            </div>
          )}
        </section>
      )}

      {/* Synchronized Pseudocode Block */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0F172A]">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-2.5 dark:border-slate-800">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Synchronized Trace
          </h3>
          <span className="font-mono text-[11px] text-slate-400 tabular-nums dark:text-slate-500">
            Line {frame.activeCodeLine + 1}
          </span>
        </div>
        <div className="divide-y divide-slate-100/70 py-1.5 font-mono text-xs dark:divide-slate-800/50">
          {lesson.pseudocode.map((line, idx) => {
            const isActive = idx === frame.activeCodeLine;
            return (
              <div
                key={idx}
                className={`flex items-center gap-3 px-4 py-1.5 transition-colors ${
                  isActive
                    ? 'bg-sky-50 text-sky-950 font-medium dark:bg-sky-950/55 dark:text-sky-100'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <span
                  className={`w-4 shrink-0 text-right tabular-nums ${
                    isActive ? 'text-sky-600 dark:text-sky-400' : 'text-slate-400 dark:text-slate-600'
                  }`}
                >
                  {idx + 1}
                </span>
                <pre className="overflow-x-auto whitespace-pre">{line}</pre>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
