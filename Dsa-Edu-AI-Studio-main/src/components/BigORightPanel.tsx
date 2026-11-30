import { ArrowLeft, ArrowRight, ListFilter, Zap } from 'lucide-react';
import { BigOStepSpec } from '../data/bigONotationSteps';

interface BigORightPanelProps {
  stepSpec: BigOStepSpec;
  totalSteps: number;
  onPrevStep: () => void;
  onNextLesson: () => void;
}

export function BigORightPanel({
  stepSpec,
  totalSteps,
  onPrevStep,
  onNextLesson,
}: BigORightPanelProps) {
  return (
    <div className="flex flex-col gap-4">
      {/* 1. Explanation & Rule of Thumb Card */}
      <section className="rounded-2xl border border-[#E5E0D5] bg-[#FAF8F3] p-5 shadow-[0_1px_3px_rgba(28,25,23,0.03)] dark:border-slate-800 dark:bg-[#0F172A]">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] font-semibold tracking-wider text-[#6D675E] tabular-nums dark:text-slate-400">
            STEP {stepSpec.step} / {totalSteps}
          </span>
          <span className="rounded-md bg-[#F7E5DF] px-2.5 py-1 font-mono text-[10px] font-semibold tracking-wider text-[#B8442A] uppercase dark:bg-rose-950/60 dark:text-rose-300">
            {stepSpec.badgeTag}
          </span>
        </div>

        <h2 className="mt-2.5 font-display text-xl font-bold tracking-tight text-[#1C1917] dark:text-white">
          {stepSpec.headline}
        </h2>

        <div className="mt-2.5 space-y-2.5 text-sm leading-relaxed text-[#4A453F] dark:text-slate-300">
          {stepSpec.paragraphs.map((p, idx) => (
            <p key={idx}>
              {p.text}
              {p.boldPart && (
                <strong className="font-semibold text-[#1C1917] dark:text-white">
                  {p.boldPart}
                </strong>
              )}
              {p.afterBold}
            </p>
          ))}
        </div>

        {/* Rule of Thumb Callout */}
        <div className="mt-4 flex items-start gap-3 rounded-xl border border-[#ECC9BE] bg-[#FBF2EE] p-3.5 dark:border-rose-900/50 dark:bg-rose-950/25">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#F5DDD5] text-[#B8442A] dark:bg-rose-900/50 dark:text-rose-300">
            <Zap className="h-3.5 w-3.5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="font-mono text-[10px] font-bold tracking-wider text-[#B8442A] uppercase dark:text-rose-300">
              {stepSpec.ruleTitle}
            </div>
            <p className="mt-0.5 text-xs leading-relaxed text-[#3D3934] dark:text-slate-300">
              {stepSpec.ruleBody}
            </p>
          </div>
        </div>

        {/* Back & Next Lesson Buttons */}
        <div className="mt-4 flex items-center gap-2.5">
          <button
            type="button"
            onClick={onPrevStep}
            disabled={stepSpec.step <= 1}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DED8CC] bg-white px-3.5 py-2.5 text-xs font-medium text-[#1C1917] transition-colors hover:bg-[#F4F1EA] disabled:cursor-not-allowed disabled:opacity-45 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back</span>
          </button>

          <button
            type="button"
            onClick={onNextLesson}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#D15A3E] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#BE4D32] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D15A3E] whitespace-nowrap min-w-0"
          >
            <span className="truncate">Next lesson: Memory &amp; Pointers</span>
            <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* 2. Dark Pseudocode Card */}
      <section className="overflow-hidden rounded-2xl border border-[#E5E0D5] bg-[#FAF8F3] shadow-[0_1px_3px_rgba(28,25,23,0.03)] dark:border-slate-800 dark:bg-[#0F172A]">
        <div className="flex items-center gap-2 border-b border-[#E5E0D5] px-4 py-3 dark:border-slate-800">
          <ListFilter className="h-4 w-4 text-[#D15A3E]" aria-hidden="true" />
          <h3 className="font-display text-sm font-semibold text-[#1C1917] dark:text-white">
            Pseudocode
          </h3>
        </div>

        <div className="bg-[#1A1918] px-3 py-3 font-mono text-xs leading-relaxed text-[#E7E5E4]">
          {stepSpec.pseudocode.map((line, i) => {
            const lineNum = i + 3;
            const active = i === stepSpec.highlightCodeLine;
            return (
              <div
                key={i}
                className={`flex gap-3 rounded px-2 py-0.5 ${
                  active ? 'bg-white/8 text-[#F4B89A]' : 'text-[#D6D3D1]'
                }`}
              >
                <span className="w-4 shrink-0 text-right text-[#78716C] tabular-nums">
                  {lineNum}
                </span>
                <span className="whitespace-pre-wrap">{line}</span>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Steps Taken Summary Card */}
      <section className="rounded-2xl border border-[#E5E0D5] bg-[#FAF8F3] p-4 shadow-[0_1px_3px_rgba(28,25,23,0.03)] dark:border-slate-800 dark:bg-[#0F172A]">
        <h3 className="font-display text-sm font-semibold text-[#1C1917] dark:text-white">
          Steps taken
        </h3>

        <div className="mt-3 space-y-2">
          {stepSpec.stepsTaken.map((row) => {
            const isActive = row.key === stepSpec.activeTier;
            return (
              <div
                key={row.key}
                className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs transition-colors ${
                  isActive
                    ? 'border border-[#ECC9BE] bg-[#F7E5DF] dark:border-rose-900/60 dark:bg-rose-950/40'
                    : 'border border-transparent bg-[#F3F0E9] dark:bg-slate-800/50'
                }`}
              >
                <div className="flex items-baseline gap-2">
                  <span
                    className={`font-mono font-semibold ${
                      isActive ? 'text-[#1C1917] dark:text-white' : 'text-[#3D3934] dark:text-slate-200'
                    }`}
                  >
                    {row.label}
                  </span>
                  <span className="text-[#78716C] dark:text-slate-400">{row.sublabel}</span>
                </div>

                <span
                  className={`inline-flex min-w-[26px] items-center justify-center rounded-md px-2 py-0.5 font-mono text-xs font-semibold tabular-nums ${
                    isActive
                      ? 'bg-[#D15A3E] text-white'
                      : 'bg-[#E7E2D8] text-[#57524A] dark:bg-slate-700 dark:text-slate-300'
                  }`}
                >
                  {row.count}
                </span>
              </div>
            );
          })}
        </div>

        <p className="mt-3 text-xs text-[#6D675E] dark:text-slate-400">
          Steps for n = {stepSpec.activeTier === 'input-2' ? 2 : stepSpec.activeTier === 'input-4' ? 4 : 8} items.
        </p>
      </section>
    </div>
  );
}
