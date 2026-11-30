import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';

interface TransportStripProps {
  currentStep: number;
  totalSteps: number;
  isPlaying: boolean;
  speed: 0.5 | 1 | 2;
  onPrev: () => void;
  onNext: () => void;
  onTogglePlay: () => void;
  onReset: () => void;
  onScrub: (step: number) => void;
  onChangeSpeed: (speed: 0.5 | 1 | 2) => void;
}

const SPEEDS: (0.5 | 1 | 2)[] = [0.5, 1, 2];

export function TransportStrip({
  currentStep,
  totalSteps,
  isPlaying,
  speed,
  onPrev,
  onNext,
  onTogglePlay,
  onReset,
  onScrub,
  onChangeSpeed,
}: TransportStripProps) {
  const isFirst = currentStep === 0;
  const isLast = currentStep >= totalSteps - 1;

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-[#0F172A]">
      {/* Primary Transport Buttons */}
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={onReset}
          disabled={isFirst && !isPlaying}
          title="Reset to step 1"
          aria-label="Reset simulation"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
        >
          <RotateCcw className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={onPrev}
          disabled={isFirst}
          title="Previous step (Left Arrow)"
          aria-label="Previous step"
          className="inline-flex h-10 items-center gap-1 rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white whitespace-nowrap shrink-0"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>Prev</span>
        </button>

        <button
          type="button"
          onClick={onTogglePlay}
          title={isPlaying ? 'Pause (Space)' : 'Play (Space)'}
          className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-sky-600 px-4 text-xs font-semibold text-white transition-colors hover:bg-sky-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400 whitespace-nowrap shrink-0"
        >
          {isPlaying ? (
            <>
              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Pause</span>
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isLast ? 'Replay' : 'Play'}</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onNext}
          disabled={isLast}
          title="Next step (Right Arrow)"
          aria-label="Next step"
          className="inline-flex h-10 items-center gap-1 rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white whitespace-nowrap shrink-0"
        >
          <span>Next</span>
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* Interactive Step Scrubber */}
      <div className="flex min-w-[160px] flex-1 items-center gap-3 px-1">
        <div className="flex flex-1 items-center gap-1.5" role="group" aria-label="Step scrubber">
          {Array.from({ length: totalSteps }, (_, idx) => {
            const active = idx === currentStep;
            const passed = idx < currentStep;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => onScrub(idx)}
                aria-label={`Jump to step ${idx + 1}`}
                aria-current={active ? 'step' : undefined}
                className={`h-2 flex-1 rounded-sm transition-all ${
                  active
                    ? 'bg-sky-600 dark:bg-sky-400'
                    : passed
                      ? 'bg-sky-200 hover:bg-sky-300 dark:bg-sky-900 dark:hover:bg-sky-700'
                      : 'bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700'
                }`}
              />
            );
          })}
        </div>
        <span className="font-mono text-xs font-medium text-slate-600 tabular-nums dark:text-slate-400 whitespace-nowrap shrink-0">
          {currentStep + 1} / {totalSteps}
        </span>
      </div>

      {/* Speed Segmented Control */}
      <div
        className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800/80"
        role="group"
        aria-label="Playback speed"
      >
        {SPEEDS.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => onChangeSpeed(s)}
            className={`rounded-md px-2.5 py-1 font-mono text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              speed === s
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            {s}x
          </button>
        ))}
      </div>
    </div>
  );
}
