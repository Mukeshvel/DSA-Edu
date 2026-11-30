import { Check, Search, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrayLesson, WorkspaceMode } from '../types/lesson';

interface QuickJumpModalProps {
  isOpen: boolean;
  lessons: ArrayLesson[];
  completedIds: string[];
  onClose: () => void;
  onSelectLesson: (id: string) => void;
  onSelectMode: (mode: WorkspaceMode) => void;
}

export function QuickJumpModal({
  isOpen,
  lessons,
  completedIds,
  onClose,
  onSelectLesson,
  onSelectMode,
}: QuickJumpModalProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [isOpen]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return lessons;
    return lessons.filter(
      (l) =>
        l.title.toLowerCase().includes(q) ||
        l.chapterTitle.toLowerCase().includes(q) ||
        l.route.toLowerCase().includes(q) ||
        l.category.toLowerCase().includes(q) ||
        l.timeComplexity.toLowerCase().includes(q) ||
        l.summary.toLowerCase().includes(q)
    );
  }, [lessons, query]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-20">
      <div
        className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Quick jump to lessons"
        className="relative z-10 w-full max-w-lg overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-[#0F172A]"
      >
        <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
          <Search className="h-4 w-4 text-slate-400" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Big-O or Arrays lessons (e.g. O(log n), sliding window)..."
            className="flex-1 bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-100"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quick jump"
            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="px-4 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
              No matching lessons found.
            </div>
          ) : (
            <div className="space-y-1">
              {filtered.map((lesson) => {
                const done = completedIds.includes(lesson.id);
                return (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() => {
                      onSelectLesson(lesson.id);
                      onClose();
                    }}
                    className="flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-slate-100 dark:hover:bg-slate-800/80"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-sky-700 tabular-nums dark:text-sky-400">
                          {lesson.number}.
                        </span>
                        <span className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                          {lesson.title}
                        </span>
                      </div>
                      <div className="mt-0.5 flex items-center gap-2 pl-6 text-xs text-slate-500 dark:text-slate-400">
                        <span>{lesson.chapterTitle}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{lesson.timeComplexity}</span>
                      </div>
                    </div>
                    {done && (
                      <Check
                        className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                        aria-label="Completed"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                onSelectMode('sandbox');
                onClose();
              }}
              className="font-medium text-sky-700 hover:underline dark:text-sky-400"
            >
              Open Sandbox
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => {
                onSelectMode('complexity');
                onClose();
              }}
              className="font-medium text-sky-700 hover:underline dark:text-sky-400"
            >
              Complexity Chart
            </button>
          </div>
          <span className="font-mono text-[11px]">Esc to close</span>
        </div>
      </div>
    </div>
  );
}
