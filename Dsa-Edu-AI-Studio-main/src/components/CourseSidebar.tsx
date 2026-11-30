import { BookOpen, ChevronDown, ChevronRight, FileText, Folder, Moon, SlidersHorizontal, Sun, X } from 'lucide-react';
import { useState } from 'react';
import { ArrayLesson } from '../types/lesson';

interface CourseSidebarProps {
  activeSection: 'big-o' | 'array-lesson' | 'sandbox' | 'complexity';
  activeArrayLessonId: string;
  arrayLessons: ArrayLesson[];
  completedCount: number;
  theme: 'light' | 'dark';
  isMobileOpen: boolean;
  onSelectBigO: () => void;
  onSelectArrayLesson: (id: string) => void;
  onSelectSandbox: () => void;
  onSelectComplexity: () => void;
  onToggleTheme: () => void;
  onCloseMobile: () => void;
}

const OTHER_CHAPTERS: { num: string; title: string; ratio: string }[] = [
  { num: '03.', title: 'Linked Lists', ratio: '0/6' },
  { num: '04.', title: 'Stacks & Queues', ratio: '0/7' },
  { num: '05.', title: 'Hashing', ratio: '0/5' },
  { num: '06.', title: 'Trees', ratio: '0/8' },
  { num: '07.', title: 'Heaps', ratio: '0/6' },
  { num: '08.', title: 'Graphs', ratio: '0/13' },
  { num: '09.', title: 'Sorting & Searching', ratio: '0/8' },
  { num: '10.', title: 'Greedy Algorithms', ratio: '0/3' },
  { num: '11.', title: 'Backtracking', ratio: '0/4' },
  { num: '12.', title: 'Dynamic Programming', ratio: '0/8' },
  { num: '13.', title: 'Bit Manipulation', ratio: '0/3' },
  { num: '14.', title: 'Hard Problems', ratio: '0/1' },
];

export function CourseSidebar({
  activeSection,
  activeArrayLessonId,
  arrayLessons,
  completedCount,
  theme,
  isMobileOpen,
  onSelectBigO,
  onSelectArrayLesson,
  onSelectSandbox,
  onSelectComplexity,
  onToggleTheme,
  onCloseMobile,
}: CourseSidebarProps) {
  const [openFoundations, setOpenFoundations] = useState(true);
  const [openArrays, setOpenArrays] = useState(activeSection === 'array-lesson');

  const progressTotal = 86;
  const progressDisplay = Math.max(7, completedCount);
  const progressPct = Math.min(100, (progressDisplay / progressTotal) * 100);

  const sidebarBody = (
    <div className="flex h-full flex-col bg-[#F5F3EE] text-[#292524] dark:bg-[#0F172A] dark:text-slate-100">
      {/* Sidebar Header */}
      <div className="flex items-center justify-between border-b border-[#E6E1D6] px-4 py-3.5 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-[#57524A] dark:text-slate-400" aria-hidden="true" />
          <span className="font-display text-sm font-semibold text-[#1C1917] dark:text-white">
            Course
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs text-[#78716C] tabular-nums dark:text-slate-400">
            86 lessons
          </span>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close course sidebar"
            className="rounded p-1 text-[#78716C] hover:bg-[#E8E4DA] lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Scrollable Chapter Tree */}
      <nav aria-label="Course chapters" className="flex-1 space-y-0.5 overflow-y-auto px-2.5 py-3">
        {/* 01. Foundations */}
        <div>
          <button
            type="button"
            onClick={() => setOpenFoundations((o) => !o)}
            className="flex w-full items-center justify-between rounded-lg px-2 py-2 text-left text-[13px] font-semibold text-[#1C1917] transition-colors hover:bg-[#ECE8DF] dark:text-slate-100 dark:hover:bg-slate-800/70"
          >
            <span className="flex items-center gap-2 truncate">
              {openFoundations ? (
                <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[#78716C]" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#78716C]" />
              )}
              <Folder className="h-3.5 w-3.5 shrink-0 text-[#57524A] dark:text-slate-400" />
              <span className="truncate">01. Foundations</span>
            </span>
            <span className="font-mono text-[11px] font-normal text-[#8C857B] tabular-nums">
              3/4
            </span>
          </button>

          {openFoundations && (
            <div className="mt-0.5 space-y-0.5 pl-4">
              {/* Big-O Notation */}
              <button
                type="button"
                onClick={() => {
                  onSelectBigO();
                  onCloseMobile();
                }}
                className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[13px] transition-colors ${
                  activeSection === 'big-o'
                    ? 'bg-[#F5E3DC] font-semibold text-[#9F3A22] dark:bg-[#D15A3E]/20 dark:text-[#F4A592]'
                    : 'text-[#4A453F] hover:bg-[#ECE8DF] dark:text-slate-300 dark:hover:bg-slate-800/60'
                }`}
              >
                <FileText
                  className={`h-3.5 w-3.5 shrink-0 ${
                    activeSection === 'big-o' ? 'text-[#D15A3E]' : 'text-[#8C857B]'
                  }`}
                />
                <span className="truncate">Big-O Notation</span>
              </button>

              {/* Memory & Pointers -> links to Contiguous Memory Array Lesson */}
              <button
                type="button"
                onClick={() => {
                  onSelectArrayLesson('contiguous-memory');
                  onCloseMobile();
                }}
                className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[13px] transition-colors ${
                  activeSection === 'array-lesson' && activeArrayLessonId === 'contiguous-memory'
                    ? 'bg-[#F5E3DC] font-semibold text-[#9F3A22] dark:bg-[#D15A3E]/20 dark:text-[#F4A592]'
                    : 'text-[#4A453F] hover:bg-[#ECE8DF] dark:text-slate-300 dark:hover:bg-slate-800/60'
                }`}
              >
                <FileText className="h-3.5 w-3.5 shrink-0 text-[#D15A3E]" />
                <span className="truncate">Memory &amp; Pointers</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onSelectArrayLesson('two-pointers');
                  onCloseMobile();
                }}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[13px] text-[#4A453F] transition-colors hover:bg-[#ECE8DF] dark:text-slate-300 dark:hover:bg-slate-800/60"
              >
                <FileText className="h-3.5 w-3.5 shrink-0 text-[#D15A3E]" />
                <span className="truncate">Recursion &amp; Pointers</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onSelectComplexity();
                  onCloseMobile();
                }}
                className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[13px] transition-colors ${
                  activeSection === 'complexity'
                    ? 'bg-[#F5E3DC] font-semibold text-[#9F3A22] dark:bg-[#D15A3E]/20 dark:text-[#F4A592]'
                    : 'text-[#6D675E] hover:bg-[#ECE8DF] dark:text-slate-400 dark:hover:bg-slate-800/60'
                }`}
              >
                <FileText className="h-3.5 w-3.5 shrink-0 text-[#A8A29E]" />
                <span className="truncate">Divide &amp; Conquer</span>
              </button>
            </div>
          )}
        </div>

        {/* 02. Arrays & Strings (Interactive Chapter) */}
        <div>
          <button
            type="button"
            onClick={() => setOpenArrays((o) => !o)}
            className="flex w-full items-center justify-between rounded-lg px-2 py-2 text-left text-[13px] font-medium text-[#3D3934] transition-colors hover:bg-[#ECE8DF] dark:text-slate-200 dark:hover:bg-slate-800/70"
          >
            <span className="flex items-center gap-2 truncate">
              {openArrays ? (
                <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[#78716C]" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#78716C]" />
              )}
              <Folder className="h-3.5 w-3.5 shrink-0 text-[#57524A] dark:text-slate-400" />
              <span className="truncate">02. Arrays &amp; Strings</span>
            </span>
            <span className="font-mono text-[11px] text-[#8C857B] tabular-nums">4/10</span>
          </button>

          {openArrays && (
            <div className="mt-0.5 space-y-0.5 pl-4">
              {arrayLessons.map((lesson) => {
                const isActive =
                  activeSection === 'array-lesson' && activeArrayLessonId === lesson.id;
                return (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() => {
                      onSelectArrayLesson(lesson.id);
                      onCloseMobile();
                    }}
                    className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[12.5px] transition-colors ${
                      isActive
                        ? 'bg-[#F5E3DC] font-semibold text-[#9F3A22] dark:bg-[#D15A3E]/20 dark:text-[#F4A592]'
                        : 'text-[#57524A] hover:bg-[#ECE8DF] dark:text-slate-300 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <FileText
                      className={`h-3 w-3 shrink-0 ${
                        isActive ? 'text-[#D15A3E]' : 'text-[#8C857B]'
                      }`}
                    />
                    <span className="truncate">{lesson.shortTitle}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* 03–14 Remaining Chapters */}
        {OTHER_CHAPTERS.map((chap) => (
          <button
            key={chap.num}
            type="button"
            onClick={() => {
              if (chap.num === '09.') {
                onSelectArrayLesson('linear-search');
              } else {
                onSelectSandbox();
              }
              onCloseMobile();
            }}
            className="flex w-full items-center justify-between rounded-lg px-2 py-2 text-left text-[13px] font-medium text-[#3D3934] transition-colors hover:bg-[#ECE8DF] dark:text-slate-300 dark:hover:bg-slate-800/70"
          >
            <span className="flex items-center gap-2 truncate">
              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#8C857B]" />
              <Folder className="h-3.5 w-3.5 shrink-0 text-[#57524A] dark:text-slate-400" />
              <span className="truncate">
                {chap.num} {chap.title}
              </span>
            </span>
            <span className="font-mono text-[11px] text-[#8C857B] tabular-nums">{chap.ratio}</span>
          </button>
        ))}
      </nav>

      {/* Pinned Footer Progress + Compact Sandbox / Theme Tools */}
      <div className="border-t border-[#E6E1D6] px-4 py-3.5 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <span className="text-xs font-medium text-[#292524] dark:text-slate-200">Progress</span>
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#E3DDD2] dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-[#D15A3E] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <span className="font-mono text-xs font-medium text-[#57524A] tabular-nums dark:text-slate-400">
            {progressDisplay} / {progressTotal}
          </span>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              onSelectSandbox();
              onCloseMobile();
            }}
            className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition-colors whitespace-nowrap ${
              activeSection === 'sandbox'
                ? 'border-[#D15A3E] bg-[#F5E3DC] text-[#9F3A22] dark:bg-[#D15A3E]/20 dark:text-[#F4A592]'
                : 'border-[#DED8CC] bg-white text-[#4A453F] hover:bg-[#ECE8DF] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            <SlidersHorizontal className="h-3 w-3" aria-hidden="true" />
            <span>Array Sandbox</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            className="inline-flex items-center justify-center rounded-lg border border-[#DED8CC] bg-white px-2.5 py-1.5 text-[#4A453F] transition-colors hover:bg-[#ECE8DF] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
          >
            {theme === 'light' ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden w-[250px] shrink-0 border-r border-[#E6E1D6] dark:border-slate-800 lg:block">
        {sidebarBody}
      </aside>

      {isMobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-stone-950/45 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[264px] max-w-[85vw] border-r border-[#E6E1D6] shadow-xl dark:border-slate-800">
            {sidebarBody}
          </aside>
        </div>
      )}
    </>
  );
}
