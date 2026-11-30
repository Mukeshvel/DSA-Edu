import { Search } from 'lucide-react';
import { WorkspaceMode } from '../types/lesson';

interface TopBarProps {
  mode: WorkspaceMode;
  onChangeMode: (mode: WorkspaceMode) => void;
  onOpenQuickJump: () => void;
}

const NAV_ITEMS: { id: WorkspaceMode; label: string }[] = [
  { id: 'lessons', label: 'Lessons' },
  { id: 'sandbox', label: 'Sandbox' },
  { id: 'complexity', label: 'Complexity' },
];

export function TopBar({ mode, onChangeMode, onOpenQuickJump }: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-[#0B1120]/90">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => onChangeMode('lessons')}
          className="font-display text-base font-bold tracking-tight text-slate-900 transition-colors hover:text-sky-600 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-500 dark:text-slate-100 dark:hover:text-sky-400 whitespace-nowrap shrink-0 sm:text-lg"
        >
          Byte-Sized Algorithms
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav aria-label="Workspace views" className="flex items-center gap-5 sm:gap-7">
          {NAV_ITEMS.map((item) => {
            const active = mode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeMode(item.id)}
                className={`relative py-1.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-500 whitespace-nowrap shrink-0 ${
                  active
                    ? 'text-slate-900 dark:text-white'
                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[15px] h-0.5 bg-sky-600 dark:bg-sky-400"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={onOpenQuickJump}
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400 whitespace-nowrap shrink-0"
          >
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Quick Jump</span>
            <kbd className="hidden rounded border border-white/20 px-1 py-0.5 font-mono text-[10px] text-white/80 dark:border-slate-950/20 dark:text-slate-950/80 sm:inline-block">
              ⌘K
            </kbd>
          </button>
        </div>
      </div>
    </header>
  );
}
