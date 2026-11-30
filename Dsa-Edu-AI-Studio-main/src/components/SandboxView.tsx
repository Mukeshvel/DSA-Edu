import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Plus, RotateCcw, Search, Trash2 } from 'lucide-react';
import { useRef, useState } from 'react';

interface SandboxItem {
  id: number;
  value: number;
}

interface SandboxEvent {
  id: number;
  action: string;
  cost: number;
  complexity: string;
  detail: string;
}

interface ShiftFeedback {
  direction: 'right' | 'left' | 'none';
  count: number;
  shiftedIds: number[];
  insertedId: number | null;
  summary: string;
}

export function SandboxView() {
  const nextIdRef = useRef(4);
  const [data, setData] = useState<SandboxItem[]>([
    { id: 1, value: 12 },
    { id: 2, value: 28 },
    { id: 3, value: 45 },
  ]);
  const [capacity, setCapacity] = useState<number>(4);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [lastActionType, setLastActionType] = useState<'read' | 'write' | 'resize' | 'delete'>('read');
  const [shiftFeedback, setShiftFeedback] = useState<ShiftFeedback>({
    direction: 'none',
    count: 0,
    shiftedIds: [],
    insertedId: null,
    summary: 'Click any occupied cell to read in O(1), or insert/delete to watch elements slide.',
  });
  const [inputValue, setInputValue] = useState<string>('64');
  const [targetIndex, setTargetIndex] = useState<number>(1);
  const [totalWrites, setTotalWrites] = useState<number>(3);
  const [totalOpsCount, setTotalOpsCount] = useState<number>(3);
  const [events, setEvents] = useState<SandboxEvent[]>([
    {
      id: 1,
      action: 'init([12, 28, 45])',
      cost: 3,
      complexity: 'O(n)',
      detail: 'Allocated capacity 4 starting at 0x1000',
    },
  ]);

  const appendEvent = (action: string, cost: number, complexity: string, detail: string) => {
    setEvents((prev) => [{ id: Date.now() + Math.random(), action, cost, complexity, detail }, ...prev.slice(0, 7)]);
  };

  const parsedValue = Number.isFinite(Number(inputValue)) && inputValue.trim() !== ''
    ? Math.trunc(Number(inputValue))
    : 50;

  const handlePush = () => {
    if (capacity >= 16 && data.length >= 16) {
      appendEvent('push()', 0, 'Limit', 'Sandbox display capped at 16 slots so every memory cell stays legible.');
      return;
    }

    const willResize = data.length === capacity;
    const nextCap = willResize ? Math.min(16, capacity * 2) : capacity;
    const copyCost = willResize ? data.length : 0;
    const opCost = copyCost + 1;
    const newItem: SandboxItem = { id: nextIdRef.current++, value: parsedValue };
    const next = [...data, newItem];

    setCapacity(nextCap);
    setData(next);
    setActiveIndex(next.length - 1);
    setLastActionType(willResize ? 'resize' : 'write');
    setShiftFeedback({
      direction: 'none',
      count: 0,
      shiftedIds: [],
      insertedId: newItem.id,
      summary: willResize
        ? `Capacity doubled ${capacity} → ${nextCap}; appended ${parsedValue} at index ${next.length - 1} with 0 shifts.`
        : `Appended ${parsedValue} at index ${next.length - 1} — no existing elements had to move.`,
    });
    setTotalWrites((w) => w + opCost);
    setTotalOpsCount((o) => o + 1);
    setInputValue(String((parsedValue + 13) % 99 || 17));

    appendEvent(
      `push(${parsedValue})`,
      opCost,
      willResize ? 'O(n) resize' : 'O(1)',
      willResize
        ? `Buffer full! Doubled capacity ${capacity} → ${nextCap}, copied ${copyCost} elements + wrote 1.`
        : `Appended ${parsedValue} directly at index ${next.length - 1} in 1 write.`
    );
  };

  const handleInsertAt = () => {
    if (data.length >= 16) {
      appendEvent('insertAt()', 0, 'Limit', 'Sandbox display capped at 16 slots.');
      return;
    }
    const idx = Math.max(0, Math.min(data.length, targetIndex));
    const willResize = data.length === capacity;
    const nextCap = willResize ? Math.min(16, capacity * 2) : capacity;
    const shiftedItems = data.slice(idx);
    const shifts = shiftedItems.length;
    const copyCost = willResize ? data.length : 0;
    const opCost = copyCost + shifts + 1;

    const newItem: SandboxItem = { id: nextIdRef.current++, value: parsedValue };
    const next = [...data];
    next.splice(idx, 0, newItem);

    setCapacity(nextCap);
    setData(next);
    setActiveIndex(idx);
    setLastActionType(willResize ? 'resize' : 'write');
    setShiftFeedback({
      direction: shifts > 0 ? 'right' : 'none',
      count: shifts,
      shiftedIds: shiftedItems.map((it) => it.id),
      insertedId: newItem.id,
      summary:
        shifts > 0
          ? `Inserted ${parsedValue} at [${idx}] — ${shifts} element${shifts === 1 ? '' : 's'} moved right (after).`
          : `Inserted ${parsedValue} at end [${idx}] — 0 elements moved.`,
    });
    setTotalWrites((w) => w + opCost);
    setTotalOpsCount((o) => o + 1);
    setInputValue(String((parsedValue + 13) % 99 || 17));

    appendEvent(
      `insertAt(${idx}, ${parsedValue})`,
      opCost,
      shifts === 0 && !willResize ? 'O(1)' : 'O(n)',
      `${willResize ? `Resized ${capacity} → ${nextCap} (${copyCost} copies) + ` : ''}Shifted ${shifts} elements right + 1 write.`
    );
  };

  const handleRemoveAt = () => {
    if (data.length === 0) return;
    const idx = Math.max(0, Math.min(data.length - 1, targetIndex));
    const removed = data[idx];
    const shiftedItems = data.slice(idx + 1);
    const shifts = shiftedItems.length;
    const next = data.filter((_, i) => i !== idx);

    setData(next);
    setActiveIndex(next.length > 0 ? Math.min(idx, next.length - 1) : null);
    setLastActionType('delete');
    setShiftFeedback({
      direction: shifts > 0 ? 'left' : 'none',
      count: shifts,
      shiftedIds: shiftedItems.map((it) => it.id),
      insertedId: null,
      summary:
        shifts > 0
          ? `Deleted ${removed.value} from [${idx}] — ${shifts} element${shifts === 1 ? '' : 's'} moved left (before).`
          : `Deleted ${removed.value} from end [${idx}] — 0 elements moved.`,
    });
    setTotalWrites((w) => w + shifts);
    setTotalOpsCount((o) => o + 1);
    setTargetIndex(Math.max(0, Math.min(idx, Math.max(0, next.length - 1))));

    appendEvent(
      `removeAt(${idx})`,
      Math.max(1, shifts),
      shifts === 0 ? 'O(1)' : 'O(n)',
      `Removed ${removed.value}; shifted ${shifts} trailing element${shifts === 1 ? '' : 's'} left.`
    );
  };

  const handleRead = (idx: number) => {
    if (idx < 0 || idx >= data.length) return;
    setActiveIndex(idx);
    setLastActionType('read');
    setTargetIndex(idx);
    const addr = `0x${(0x1000 + idx * 4).toString(16).toUpperCase()}`;
    setShiftFeedback({
      direction: 'none',
      count: 0,
      shiftedIds: [],
      insertedId: null,
      summary: `Direct O(1) read at [${idx}] (${addr}) returned ${data[idx].value}.`,
    });
    appendEvent(
      `read(${idx})`,
      1,
      'O(1)',
      `Computed 0x1000 + (${idx} × 4) = ${addr} → value ${data[idx].value}.`
    );
  };

  const handleReset = () => {
    nextIdRef.current = 4;
    setData([
      { id: 1, value: 12 },
      { id: 2, value: 28 },
      { id: 3, value: 45 },
    ]);
    setCapacity(4);
    setActiveIndex(null);
    setLastActionType('read');
    setShiftFeedback({
      direction: 'none',
      count: 0,
      shiftedIds: [],
      insertedId: null,
      summary: 'Click any occupied cell to read in O(1), or insert/delete to watch elements slide.',
    });
    setTargetIndex(1);
    setTotalWrites(3);
    setTotalOpsCount(3);
    setEvents([
      {
        id: Date.now(),
        action: 'reset()',
        cost: 3,
        complexity: 'O(n)',
        detail: 'Restored 3 elements inside a capacity-4 dynamic buffer.',
      },
    ]);
  };

  const avgCost = totalOpsCount > 0 ? (totalWrites / totalOpsCount).toFixed(2) : '0.00';

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      {/* Header & Summary */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5 dark:border-slate-800">
        <div>
          <p className="font-mono text-xs text-sky-700 dark:text-sky-400">
            Interactive Buffer Playground · Dynamic Capacity Doubling
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Live Array Memory Sandbox
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
            Trigger pushes, mid-array insertions, deletions, and direct O(1) memory reads to watch
            elements physically slide forward or backward in memory.
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Reset Buffer</span>
        </button>
      </div>

      {/* Metrics Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0F172A]">
          <div className="text-xs text-slate-500 dark:text-slate-400">Logical Length</div>
          <div className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums dark:text-white">
            {data.length}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0F172A]">
          <div className="text-xs text-slate-500 dark:text-slate-400">Allocated Capacity</div>
          <div className="mt-1 font-mono text-2xl font-bold text-sky-700 tabular-nums dark:text-sky-400">
            {capacity}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0F172A]">
          <div className="text-xs text-slate-500 dark:text-slate-400">Total Writes</div>
          <div className="mt-1 font-mono text-2xl font-bold text-amber-700 tabular-nums dark:text-amber-400">
            {totalWrites}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0F172A]">
          <div className="text-xs text-slate-500 dark:text-slate-400">Avg Writes / Op</div>
          <div className="mt-1 font-mono text-2xl font-bold text-emerald-700 tabular-nums dark:text-emerald-400">
            {avgCost}
          </div>
        </div>
      </div>

      {/* Split Workspace */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Buffer Visualization (Left 7 cols) */}
        <div className="space-y-4 lg:col-span-7">
          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0F172A]">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                Contiguous Heap Buffer ({capacity * 4} bytes reserved)
              </h2>
              {shiftFeedback.direction !== 'none' ? (
                <span className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-amber-700 dark:text-amber-300">
                  {shiftFeedback.direction === 'right' ? (
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>
                    {shiftFeedback.count} shifted {shiftFeedback.direction === 'right' ? 'after' : 'before'}
                  </span>
                </span>
              ) : (
                <span className="font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
                  Click occupied cell for O(1) read
                </span>
              )}
            </div>

            {/* Dual-Layer Grid: Fixed RAM Slots underneath + Sliding Value Boxes on top */}
            <div className="relative">
              {/* Background Fixed RAM Slots */}
              <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-8">
                {Array.from({ length: capacity }, (_, i) => {
                  const addr = `0x${(0x1000 + i * 4).toString(16).toUpperCase()}`;
                  return (
                    <div
                      key={`ram-slot-${i}`}
                      className="flex h-[90px] flex-col items-center justify-between rounded-lg border border-dashed border-slate-300 bg-slate-50/70 p-2 dark:border-slate-700 dark:bg-slate-900/50"
                    >
                      <span className="font-mono text-[10px] text-slate-400 tabular-nums dark:text-slate-500">
                        {addr}
                      </span>
                      <span className="font-mono text-sm text-slate-300 dark:text-slate-700">·</span>
                      <span className="font-mono text-[10px] text-slate-500 tabular-nums dark:text-slate-400">
                        [{i}]
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Foreground Sliding Elements */}
              <div className="pointer-events-none absolute inset-0 grid grid-cols-4 gap-2.5 sm:grid-cols-8">
                <AnimatePresence initial={false} mode="popLayout">
                  {data.map((item, i) => {
                    const addr = `0x${(0x1000 + i * 4).toString(16).toUpperCase()}`;
                    const isActive = activeIndex === i;
                    const wasShifted = shiftFeedback.shiftedIds.includes(item.id);
                    const wasInserted = shiftFeedback.insertedId === item.id;

                    let borderStyle = 'border-slate-300 dark:border-slate-700';
                    let bgStyle = 'bg-white dark:bg-slate-900';
                    if (wasShifted) {
                      bgStyle = 'bg-amber-50 dark:bg-amber-950/50';
                      borderStyle = 'border-amber-500 dark:border-amber-400';
                    }
                    if (wasInserted || (isActive && lastActionType === 'write')) {
                      bgStyle = 'bg-emerald-50 dark:bg-emerald-950/50';
                      borderStyle = 'border-emerald-600 dark:border-emerald-400';
                    } else if (isActive && lastActionType === 'resize') {
                      bgStyle = 'bg-amber-50 dark:bg-amber-950/50';
                      borderStyle = 'border-amber-500 dark:border-amber-400';
                    } else if (isActive && lastActionType === 'read') {
                      bgStyle = 'bg-sky-50 dark:bg-sky-950/50';
                      borderStyle = 'border-sky-600 dark:border-sky-400';
                    }

                    return (
                      <motion.button
                        key={item.id}
                        type="button"
                        layout
                        initial={{ opacity: 0, y: -20, scale: 0.88 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -20, scale: 0.82 }}
                        transition={{ type: 'spring', stiffness: 330, damping: 26 }}
                        onClick={() => handleRead(i)}
                        className={`pointer-events-auto relative flex h-[90px] cursor-pointer flex-col items-center justify-between rounded-lg border p-2 transition-colors hover:border-sky-500 dark:hover:border-sky-400 ${bgStyle} ${borderStyle}`}
                      >
                        <span className="font-mono text-[10px] text-slate-400 tabular-nums dark:text-slate-500">
                          {addr}
                        </span>
                        <span className="font-mono text-base font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                          {item.value}
                        </span>
                        <div className="flex items-center gap-1 font-mono text-[10px] tabular-nums">
                          <span className="text-slate-500 dark:text-slate-400">[{i}]</span>
                          {wasShifted && shiftFeedback.direction === 'right' && (
                            <span className="font-semibold text-amber-700 dark:text-amber-300">→</span>
                          )}
                          {wasShifted && shiftFeedback.direction === 'left' && (
                            <span className="font-semibold text-amber-700 dark:text-amber-300">←</span>
                          )}
                        </div>
                      </motion.button>
                    );
                  })}
                </AnimatePresence>
              </div>
            </div>

            <p className="mt-4 text-xs text-slate-600 dark:text-slate-400">{shiftFeedback.summary}</p>
          </div>

          {/* Controls */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0F172A]">
            <h3 className="mb-4 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Mutate or Inspect Array
            </h3>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="sandbox-val"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Element Value
                </label>
                <input
                  id="sandbox-val"
                  type="number"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs">
                  <label
                    htmlFor="sandbox-idx"
                    className="font-medium text-slate-700 dark:text-slate-300"
                  >
                    Target Index
                  </label>
                  <span className="font-mono font-semibold text-sky-700 tabular-nums dark:text-sky-300">
                    index = {targetIndex}
                  </span>
                </div>
                <input
                  id="sandbox-idx"
                  type="range"
                  min={0}
                  max={Math.max(0, data.length)}
                  value={targetIndex}
                  onChange={(e) => setTargetIndex(Number(e.target.value))}
                  className="mt-3 w-full accent-sky-600 dark:accent-sky-400"
                />
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handlePush}
                className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-sky-700 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400 whitespace-nowrap shrink-0"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Push ({parsedValue})</span>
              </button>

              <button
                type="button"
                onClick={handleInsertAt}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
              >
                <span>Insert at [{Math.min(targetIndex, data.length)}]</span>
              </button>

              <button
                type="button"
                onClick={handleRemoveAt}
                disabled={data.length === 0}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-700 transition-colors hover:bg-rose-100 disabled:opacity-40 dark:border-rose-900/70 dark:bg-rose-950/40 dark:text-rose-300 dark:hover:bg-rose-950/70 whitespace-nowrap shrink-0"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Delete [{Math.min(targetIndex, Math.max(0, data.length - 1))}]</span>
              </button>

              <button
                type="button"
                onClick={() => handleRead(Math.min(targetIndex, Math.max(0, data.length - 1)))}
                disabled={data.length === 0}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-40 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
              >
                <Search className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Read [{Math.min(targetIndex, Math.max(0, data.length - 1))}]</span>
              </button>
            </div>
          </div>
        </div>

        {/* Operation History Log (Right 5 cols) */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0F172A] lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
              Operation Cost Trace
            </h2>
            <span className="font-mono text-xs text-slate-400 tabular-nums dark:text-slate-500">
              {events.length} recent
            </span>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {events.map((ev) => (
              <div key={ev.id} className="py-3 first:pt-0 last:pb-0">
                <div className="flex items-center justify-between gap-2">
                  <code className="font-mono text-xs font-semibold text-slate-900 dark:text-slate-100">
                    {ev.action}
                  </code>
                  <div className="flex items-center gap-2 font-mono text-xs tabular-nums">
                    <span className="text-slate-500 dark:text-slate-400">{ev.cost} ops</span>
                    <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
                    <span className="font-medium text-sky-700 dark:text-sky-300">{ev.complexity}</span>
                  </div>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {ev.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
