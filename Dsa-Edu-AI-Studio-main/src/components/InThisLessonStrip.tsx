import { ChevronLeft, ChevronRight } from 'lucide-react';
import { BigOStepSpec } from '../data/bigONotationSteps';

interface InThisLessonStripProps {
  steps: BigOStepSpec[];
  currentStep: number;
  onSelectStep: (stepNumber: number) => void;
}

export function InThisLessonStrip({
  steps,
  currentStep,
  onSelectStep,
}: InThisLessonStripProps) {
  return (
    <div className="rounded-2xl border border-[#E5E0D5] bg-[#FAF8F3] px-4 py-3.5 shadow-[0_1px_3px_rgba(28,25,23,0.03)] dark:border-slate-800 dark:bg-[#0F172A] sm:px-5">
      {/* Header Row */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[11px] font-semibold tracking-wider text-[#6D675E] uppercase dark:text-slate-400">
          IN THIS LESSON
        </span>
        <div className="flex items-center gap-2 text-xs text-[#6D675E] dark:text-slate-400">
          <div className="hidden items-center gap-1 sm:flex">
            <kbd className="rounded border border-[#DCD6CA] bg-white px-1.5 py-0.5 font-mono text-[10px] text-[#4A453F] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
              ←
            </kbd>
            <kbd className="rounded border border-[#DCD6CA] bg-white px-1.5 py-0.5 font-mono text-[10px] text-[#4A453F] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
              →
            </kbd>
            <span>to step</span>
          </div>
          <span className="font-medium text-[#3D3934] tabular-nums dark:text-slate-200">
            Step {currentStep} of {steps.length}
          </span>
        </div>
      </div>

      {/* Horizontal Numbered Stepper */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onSelectStep(Math.max(1, currentStep - 1))}
          disabled={currentStep <= 1}
          aria-label="Previous step"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E2DDD2] bg-white text-[#57524A] transition-colors hover:border-[#D15A3E] hover:text-[#1C1917] disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <div className="relative flex flex-1 items-start justify-between overflow-x-auto px-1 py-1">
          {/* Connecting Baseline */}
          <div
            aria-hidden="true"
            className="absolute top-[19px] right-8 left-8 h-[1.5px] bg-[#E5DFD3] dark:bg-slate-700"
          />
          <div
            aria-hidden="true"
            className="absolute top-[19px] left-8 h-[1.5px] bg-[#D15A3E] transition-all duration-300"
            style={{
              width: `calc(${((currentStep - 1) / Math.max(1, steps.length - 1)) * 100}% - 4rem * ${(currentStep - 1) / Math.max(1, steps.length - 1)})`,
            }}
          />

          {steps.map((s) => {
            const isActive = s.step === currentStep;
            const isPassed = s.step < currentStep;
            return (
              <button
                key={s.step}
                type="button"
                onClick={() => onSelectStep(s.step)}
                className="group relative z-10 flex min-w-[74px] flex-1 flex-col items-center gap-1.5 px-1 text-center focus-visible:outline-none"
              >
                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-full font-mono text-xs font-semibold tabular-nums transition-all ${
                    isActive
                      ? 'bg-[#D15A3E] text-white ring-4 ring-[#F4D8CF] dark:ring-[#D15A3E]/25'
                      : isPassed
                        ? 'border-[1.5px] border-[#D15A3E] bg-white text-[#D15A3E] dark:bg-slate-900'
                        : 'border border-[#D7D1C5] bg-white text-[#6D675E] group-hover:border-[#D15A3E] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400'
                  }`}
                >
                  {s.step}
                </span>
                <span
                  className={`line-clamp-1 text-[11px] transition-colors ${
                    isActive
                      ? 'font-semibold text-[#1C1917] dark:text-white'
                      : 'text-[#6D675E] group-hover:text-[#1C1917] dark:text-slate-400 dark:group-hover:text-slate-200'
                  }`}
                >
                  {s.shortLabel}
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => onSelectStep(Math.min(steps.length, currentStep + 1))}
          disabled={currentStep >= steps.length}
          aria-label="Next step"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E2DDD2] bg-white text-[#57524A] transition-colors hover:border-[#D15A3E] hover:text-[#1C1917] disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
