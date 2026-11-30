import { Check, X } from 'lucide-react';
import { ArrayLesson, ChapterId } from '../types/lesson';

interface CourseTreeDrawerProps {
  lessons: ArrayLesson[];
  activeLessonId: string;
  completedIds: string[];
  isOpen: boolean;
  onSelectLesson: (id: string) => void;
  onCloseMobile: () => void;
}

const CHAPTERS: { id: ChapterId; index: string; title: string }[] = [
  { id: 'big-o', index: '01', title: 'Big-O Notation' },
  { id: 'arrays', index: '02', title: 'Arrays & Memory' },
];

export function CourseTreeDrawer({
  lessons,
  activeLessonId,
  completedIds,
  isOpen,
  onSelectLesson,
  onCloseMobile,
}: CourseTreeDrawerProps) {
  const completedCount = lessons.filter((l) => completedIds.includes(l.id)).length;

  const listContent = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3.5 dark:border-slate-800">
        <div>
          <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
            Course Tree
          </h2>
          <p className="mt-0.5 font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
            {completedCount} / {lessons.length} completed
          </p>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close curriculum drawer"
          className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Progress Hairline */}
      <div className="h-1 w-full bg-slate-100 dark:bg-slate-800/80">
        <div
          className="h-full bg-sky-600 transition-all duration-300 dark:bg-sky-400"
          style={{ width: `${(completedCount / Math.max(1, lessons.length)) * 100}%` }}
        />
      </div>

      <nav aria-label="Course chapters" className="flex-1 space-y-5 overflow-y-auto p-3">
        {CHAPTERS.map((chap) => {
          const chapLessons = lessons.filter((l) => l.chapter === chap.id);
          return (
            <div key={chap.id}>
              <div className="mb-1.5 flex items-center justify-between px-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                <span>
                  {chap.index}. {chap.title}
                </span>
                <span className="font-mono text-[11px] tabular-nums text-slate-400 dark:text-slate-500">
                  {chapLessons.length}
                </span>
              </div>

              <div className="space-y-1">
                {chapLessons.map((lesson) => {
                  const isActive = lesson.id === activeLessonId;
                  const isCompleted = completedIds.includes(lesson.id);
                  return (
                    <button
                      key={lesson.id}
                      type="button"
                      onClick={() => {
                        onSelectLesson(lesson.id);
                        onCloseMobile();
                      }}
                      className={`group flex w-full items-start gap-3 rounded-lg px-3 py-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 ${
                        isActive
                          ? 'bg-sky-50 text-slate-900 ring-1 ring-sky-200 dark:bg-sky-950/40 dark:text-white dark:ring-sky-800/70'
                          : 'text-slate-700 hover:bg-slate-100/80 dark:text-slate-300 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      <span
                        className={`mt-0.5 font-mono text-xs font-semibold tabular-nums ${
                          isActive
                            ? 'text-sky-700 dark:text-sky-300'
                            : 'text-slate-400 group-hover:text-slate-600 dark:text-slate-500 dark:group-hover:text-slate-300'
                        }`}
                      >
                        {lesson.number}.
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-sm font-medium">{lesson.shortTitle}</span>
                          {isCompleted && (
                            <Check
                              className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400"
                              aria-label="Completed"
                            />
                          )}
                        </div>
                        <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                          <span className="truncate">{lesson.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">{lesson.timeComplexity}</span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>
    </div>
  );

  return (
    <>
      {isOpen && (
        <aside className="hidden w-72 shrink-0 border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0F172A] lg:block">
          {listContent}
        </aside>
      )}

      {isOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-50 flex w-72 max-w-[85vw] flex-col border-r border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-[#0F172A]">
            {listContent}
          </aside>
        </div>
      )}
    </>
  );
}
