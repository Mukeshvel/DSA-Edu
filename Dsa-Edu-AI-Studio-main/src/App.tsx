import { ArrowLeft, Menu } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrayStageSVG } from './components/ArrayStageSVG';
import { BigOIsometricStage } from './components/BigOIsometricStage';
import { BigORightPanel } from './components/BigORightPanel';
import { ComplexityView } from './components/ComplexityView';
import { ConceptCodeDeck } from './components/ConceptCodeDeck';
import { CourseSidebar } from './components/CourseSidebar';
import { InThisLessonStrip } from './components/InThisLessonStrip';
import { QuickJumpModal } from './components/QuickJumpModal';
import { SandboxView } from './components/SandboxView';
import { TransportStrip } from './components/TransportStrip';
import { ARRAY_LESSONS, DEFAULT_SANDBOX_PARAMS } from './data/arrayLessons';
import { BIG_O_NOTATION_STEPS } from './data/bigONotationSteps';
import { SandboxParams } from './types/lesson';

const STORAGE_THEME_KEY = 'bsa-theme-v2';

type ActiveSection = 'big-o' | 'array-lesson' | 'sandbox' | 'complexity';

function parseHashState(): {
  section: ActiveSection;
  bigOStep: number;
  arrayLessonId: string;
} {
  if (typeof window === 'undefined') {
    return { section: 'big-o', bigOStep: 7, arrayLessonId: ARRAY_LESSONS[0].id };
  }
  const hash = window.location.hash || '#/big-o/7';
  const bigOMatch = hash.match(/^#\/big-o\/(\d+)$/);
  if (bigOMatch) {
    const stepNum = Math.max(1, Math.min(7, Number(bigOMatch[1]) || 7));
    return { section: 'big-o', bigOStep: stepNum, arrayLessonId: ARRAY_LESSONS[0].id };
  }
  const arrayMatch = ARRAY_LESSONS.find((l) => l.route === hash);
  if (arrayMatch) {
    return { section: 'array-lesson', bigOStep: 7, arrayLessonId: arrayMatch.id };
  }
  if (hash === '#/sandbox') {
    return { section: 'sandbox', bigOStep: 7, arrayLessonId: ARRAY_LESSONS[0].id };
  }
  if (hash === '#/complexity') {
    return { section: 'complexity', bigOStep: 7, arrayLessonId: ARRAY_LESSONS[0].id };
  }
  return { section: 'big-o', bigOStep: 7, arrayLessonId: ARRAY_LESSONS[0].id };
}

function IsometricHeaderGlyph() {
  return (
    <svg viewBox="0 0 68 48" className="h-10 w-14 shrink-0" aria-hidden="true">
      {/* Three ascending isometric step blocks with terracotta hatch accent */}
      <polygon points="10,34 24,26 38,34 24,42" fill="#FAF8F3" stroke="#1C1917" strokeWidth="1.4" />
      <polygon points="10,34 24,42 24,46 10,38" fill="#1C1917" stroke="#1C1917" strokeWidth="1.2" />
      <polygon points="24,42 38,34 38,38 24,46" fill="#E89E8B" stroke="#1C1917" strokeWidth="1.2" />

      <polygon points="22,25 36,17 50,25 36,33" fill="#FAF8F3" stroke="#1C1917" strokeWidth="1.4" />
      <polygon points="22,25 36,33 36,39 22,31" fill="#1C1917" stroke="#1C1917" strokeWidth="1.2" />
      <polygon points="36,33 50,25 50,31 36,39" fill="#D15A3E" stroke="#1C1917" strokeWidth="1.2" />

      <polygon points="34,16 48,8 62,16 48,24" fill="#FAF8F3" stroke="#1C1917" strokeWidth="1.4" />
      <polygon points="34,16 48,24 48,32 34,24" fill="#1C1917" stroke="#1C1917" strokeWidth="1.2" />
      <polygon points="48,24 62,16 62,24 48,32" fill="#D15A3E" stroke="#1C1917" strokeWidth="1.2" />
    </svg>
  );
}

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window === 'undefined') return 'light';
    const saved = window.localStorage.getItem(STORAGE_THEME_KEY);
    return saved === 'dark' ? 'dark' : 'light';
  });

  const initial = useMemo(() => parseHashState(), []);
  const [activeSection, setActiveSection] = useState<ActiveSection>(initial.section);
  const [bigOStep, setBigOStep] = useState<number>(initial.bigOStep);
  const [arrayLessonId, setArrayLessonId] = useState<string>(initial.arrayLessonId);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isQuickJumpOpen, setIsQuickJumpOpen] = useState(false);

  // Array lesson state
  const activeArrayLesson = useMemo(
    () => ARRAY_LESSONS.find((l) => l.id === arrayLessonId) ?? ARRAY_LESSONS[0],
    [arrayLessonId]
  );
  const [arrayParams, setArrayParams] = useState<SandboxParams>(() => ({
    ...DEFAULT_SANDBOX_PARAMS,
    ...activeArrayLesson.defaultParams,
  }));
  const [arrayStepIdx, setArrayStepIdx] = useState(0);
  const [isArrayPlaying, setIsArrayPlaying] = useState(false);
  const [arraySpeed, setArraySpeed] = useState<0.5 | 1 | 2>(1);

  const arrayFrames = useMemo(
    () => activeArrayLesson.buildFrames(arrayParams),
    [activeArrayLesson, arrayParams]
  );
  const safeArrayStep = Math.min(arrayStepIdx, Math.max(0, arrayFrames.length - 1));
  const currentArrayFrame = arrayFrames[safeArrayStep] ?? arrayFrames[0];

  const currentBigOSpec =
    BIG_O_NOTATION_STEPS[Math.max(0, Math.min(BIG_O_NOTATION_STEPS.length - 1, bigOStep - 1))];

  // Default URL hash to #/big-o/7 if blank
  useEffect(() => {
    if (!window.location.hash || window.location.hash === '#/') {
      window.location.hash = '#/big-o/7';
    }
  }, []);

  // Sync dark mode class
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    window.localStorage.setItem(STORAGE_THEME_KEY, theme);
  }, [theme]);

  // Listen to browser hashchange
  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHashState();
      setActiveSection(parsed.section);
      if (parsed.section === 'big-o') {
        setBigOStep(parsed.bigOStep);
      } else if (parsed.section === 'array-lesson') {
        const found = ARRAY_LESSONS.find((l) => l.id === parsed.arrayLessonId);
        if (found) {
          setArrayLessonId(found.id);
          setArrayParams({ ...DEFAULT_SANDBOX_PARAMS, ...found.defaultParams });
          setArrayStepIdx(0);
          setIsArrayPlaying(false);
        }
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Array lesson playback
  useEffect(() => {
    if (!isArrayPlaying || activeSection !== 'array-lesson') return;
    if (safeArrayStep >= arrayFrames.length - 1) {
      setIsArrayPlaying(false);
      return;
    }
    const ms = arraySpeed === 2 ? 700 : arraySpeed === 0.5 ? 2100 : 1300;
    const t = window.setTimeout(() => {
      setArrayStepIdx((s) => Math.min(arrayFrames.length - 1, s + 1));
    }, ms);
    return () => window.clearTimeout(t);
  }, [isArrayPlaying, activeSection, safeArrayStep, arrayFrames.length, arraySpeed]);

  const goToBigOStep = useCallback((stepNum: number) => {
    const clamped = Math.max(1, Math.min(BIG_O_NOTATION_STEPS.length, stepNum));
    setActiveSection('big-o');
    setBigOStep(clamped);
    window.location.hash = `#/big-o/${clamped}`;
  }, []);

  const selectArrayLesson = useCallback((id: string) => {
    const found = ARRAY_LESSONS.find((l) => l.id === id);
    if (!found) return;
    setActiveSection('array-lesson');
    setArrayLessonId(found.id);
    setArrayParams({ ...DEFAULT_SANDBOX_PARAMS, ...found.defaultParams });
    setArrayStepIdx(0);
    setIsArrayPlaying(false);
    window.location.hash = found.route;
  }, []);

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsQuickJumpOpen((o) => !o);
        return;
      }
      if (e.key === 'Escape') {
        setIsQuickJumpOpen(false);
        return;
      }
      if (isQuickJumpOpen) return;

      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;

      if (activeSection === 'big-o') {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          goToBigOStep(bigOStep + 1);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          goToBigOStep(bigOStep - 1);
        }
      } else if (activeSection === 'array-lesson') {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          setIsArrayPlaying(false);
          setArrayStepIdx((s) => Math.min(arrayFrames.length - 1, s + 1));
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          setIsArrayPlaying(false);
          setArrayStepIdx((s) => Math.max(0, s - 1));
        } else if (e.key === ' ') {
          e.preventDefault();
          setIsArrayPlaying((p) => !p);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeSection, arrayFrames.length, bigOStep, goToBigOStep, isQuickJumpOpen]);

  return (
    <div className="flex min-h-screen bg-[#F3F1EC] text-[#1C1917] dark:bg-[#0B1120] dark:text-slate-100">
      {/* Left 14-Chapter Course Sidebar */}
      <CourseSidebar
        activeSection={activeSection}
        activeArrayLessonId={arrayLessonId}
        arrayLessons={ARRAY_LESSONS}
        completedCount={7}
        theme={theme}
        isMobileOpen={isMobileSidebarOpen}
        onSelectBigO={() => goToBigOStep(bigOStep)}
        onSelectArrayLesson={selectArrayLesson}
        onSelectSandbox={() => {
          setActiveSection('sandbox');
          window.location.hash = '#/sandbox';
        }}
        onSelectComplexity={() => {
          setActiveSection('complexity');
          window.location.hash = '#/complexity';
        }}
        onToggleTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
      />

      {/* Main Workspace Canvas */}
      <div className="min-w-0 flex-1">
        {/* Mobile Sidebar Toggle Bar */}
        <div className="flex items-center justify-between border-b border-[#E6E1D6] bg-[#FAF8F3] px-4 py-2.5 dark:border-slate-800 dark:bg-[#0F172A] lg:hidden">
          <button
            type="button"
            onClick={() => setIsMobileSidebarOpen(true)}
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#1C1917] dark:text-white"
          >
            <Menu className="h-4 w-4" />
            <span>Course Tree</span>
          </button>
          <span className="font-mono text-xs text-[#6D675E] dark:text-slate-400">
            {activeSection === 'big-o' ? `#/big-o/${bigOStep}` : activeSection}
          </span>
        </div>

        {/* SECTION 1: Exact Big-O Notation Isometric Studio (#/big-o/1..7) */}
        {activeSection === 'big-o' && (
          <main className="mx-auto grid max-w-[1380px] items-start gap-5 px-4 py-4 sm:px-6 lg:grid-cols-12 lg:py-5">
            {/* Center Stage + Timeline (8 cols) */}
            <div className="space-y-4 lg:col-span-8">
              {/* Lesson Title Row */}
              <div className="flex flex-wrap items-center justify-between gap-4 px-1">
                <h1 className="font-display text-2xl font-bold tracking-tight text-[#1C1917] dark:text-white sm:text-[32px]">
                  Big-O Notation
                </h1>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <span className="rounded bg-[#1C1917] px-1.5 py-0.5 font-mono text-[10px] font-bold text-white dark:bg-slate-700">
                        01
                      </span>
                      <span className="text-xs font-semibold text-[#1C1917] dark:text-slate-200">
                        Foundations
                      </span>
                    </div>
                    <div className="mt-0.5 font-mono text-[10px] tracking-wider text-[#78716C] uppercase dark:text-slate-400">
                      LESSON 1 OF 4
                    </div>
                  </div>
                  <IsometricHeaderGlyph />
                </div>
              </div>

              {/* 3D Isometric Stage */}
              <BigOIsometricStage
                stepSpec={currentBigOSpec}
                onJumpToStep={goToBigOStep}
              />

              {/* IN THIS LESSON Timeline Strip */}
              <InThisLessonStrip
                steps={BIG_O_NOTATION_STEPS}
                currentStep={bigOStep}
                onSelectStep={goToBigOStep}
              />
            </div>

            {/* Right Stack (4 cols) */}
            <div className="lg:col-span-4">
              <BigORightPanel
                stepSpec={currentBigOSpec}
                totalSteps={BIG_O_NOTATION_STEPS.length}
                onPrevStep={() => goToBigOStep(bigOStep - 1)}
                onNextLesson={() => selectArrayLesson('contiguous-memory')}
              />
            </div>
          </main>
        )}

        {/* SECTION 2: Arrays & Memory Interactive Lessons (including Sliding Insert/Delete) */}
        {activeSection === 'array-lesson' && (
          <main className="mx-auto max-w-[1380px] space-y-5 px-4 py-5 sm:px-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E0D5] pb-4 dark:border-slate-800">
              <div>
                <button
                  type="button"
                  onClick={() => goToBigOStep(7)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#D15A3E] hover:underline"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Back to Big-O Notation (#/big-o/7)</span>
                </button>
                <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#1C1917] dark:text-white">
                  {activeArrayLesson.number}. {activeArrayLesson.title}
                </h1>
              </div>
              <span className="font-mono text-xs text-[#6D675E] tabular-nums dark:text-slate-400">
                {activeArrayLesson.category} · {activeArrayLesson.timeComplexity}
              </span>
            </div>

            <div className="grid items-start gap-6 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-8">
                <ArrayStageSVG
                  mode={activeArrayLesson.mode}
                  frame={currentArrayFrame}
                  onSelectCell={(idx) => {
                    if (activeArrayLesson.mode === 'memory') {
                      setArrayParams((p) => ({ ...p, targetIndex: idx }));
                      setIsArrayPlaying(false);
                      setArrayStepIdx(3);
                    } else if (activeArrayLesson.mode === 'shift' && idx <= 4) {
                      setArrayParams((p) => ({ ...p, targetIndex: idx }));
                      setIsArrayPlaying(false);
                      setArrayStepIdx(0);
                    }
                  }}
                  onSelectMatrixCell={(r, c) => {
                    setArrayParams((p) => ({ ...p, matrixRow: r, matrixCol: c }));
                    setIsArrayPlaying(false);
                    setArrayStepIdx(2);
                  }}
                />
                <TransportStrip
                  currentStep={safeArrayStep}
                  totalSteps={arrayFrames.length}
                  isPlaying={isArrayPlaying}
                  speed={arraySpeed}
                  onPrev={() => {
                    setIsArrayPlaying(false);
                    setArrayStepIdx((s) => Math.max(0, s - 1));
                  }}
                  onNext={() => {
                    setIsArrayPlaying(false);
                    setArrayStepIdx((s) => Math.min(arrayFrames.length - 1, s + 1));
                  }}
                  onTogglePlay={() => {
                    if (safeArrayStep >= arrayFrames.length - 1) {
                      setArrayStepIdx(0);
                      setIsArrayPlaying(true);
                    } else {
                      setIsArrayPlaying((p) => !p);
                    }
                  }}
                  onReset={() => {
                    setIsArrayPlaying(false);
                    setArrayStepIdx(0);
                  }}
                  onScrub={(idx) => {
                    setIsArrayPlaying(false);
                    setArrayStepIdx(idx);
                  }}
                  onChangeSpeed={setArraySpeed}
                />
              </div>

              <div className="lg:col-span-4">
                <ConceptCodeDeck
                  lesson={activeArrayLesson}
                  frame={currentArrayFrame}
                  totalSteps={arrayFrames.length}
                  params={arrayParams}
                  onUpdateParams={(patch) => {
                    setArrayParams((prev) => ({ ...prev, ...patch }));
                    setIsArrayPlaying(false);
                    setArrayStepIdx(0);
                  }}
                />
              </div>
            </div>
          </main>
        )}

        {/* SECTION 3: Array Sandbox */}
        {activeSection === 'sandbox' && <SandboxView />}

        {/* SECTION 4: Complexity Explorer */}
        {activeSection === 'complexity' && <ComplexityView />}
      </div>

      <QuickJumpModal
        isOpen={isQuickJumpOpen}
        lessons={ARRAY_LESSONS}
        completedIds={[]}
        onClose={() => setIsQuickJumpOpen(false)}
        onSelectLesson={selectArrayLesson}
        onSelectMode={(m) => {
          if (m === 'sandbox') {
            setActiveSection('sandbox');
            window.location.hash = '#/sandbox';
          } else if (m === 'complexity') {
            setActiveSection('complexity');
            window.location.hash = '#/complexity';
          } else {
            goToBigOStep(7);
          }
        }}
      />
    </div>
  );
}
