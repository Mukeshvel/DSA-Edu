import { AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { CellItem, CellStatus, SimulationFrame, VisualizerMode } from '../types/lesson';

interface ArrayStageSVGProps {
  mode: VisualizerMode;
  frame: SimulationFrame;
  onSelectCell?: (index: number) => void;
  onSelectMatrixCell?: (row: number, col: number) => void;
}

const STATUS_BADGE_STYLES: Record<
  SimulationFrame['statusTone'],
  { text: string; bg: string; border: string; icon: 'info' | 'check' | 'warn' }
> = {
  azure: {
    text: 'text-sky-700 dark:text-sky-300',
    bg: 'bg-sky-50 dark:bg-sky-950/60',
    border: 'border-sky-200 dark:border-sky-800/80',
    icon: 'info',
  },
  emerald: {
    text: 'text-emerald-700 dark:text-emerald-300',
    bg: 'bg-emerald-50 dark:bg-emerald-950/60',
    border: 'border-emerald-200 dark:border-emerald-800/80',
    icon: 'check',
  },
  amber: {
    text: 'text-amber-700 dark:text-amber-300',
    bg: 'bg-amber-50 dark:bg-amber-950/60',
    border: 'border-amber-200 dark:border-amber-800/80',
    icon: 'warn',
  },
  coral: {
    text: 'text-rose-700 dark:text-rose-300',
    bg: 'bg-rose-50 dark:bg-rose-950/60',
    border: 'border-rose-200 dark:border-rose-800/80',
    icon: 'warn',
  },
};

function getCellClassNames(status: CellStatus): {
  fill: string;
  stroke: string;
  text: string;
} {
  switch (status) {
    case 'match':
      return {
        fill: 'fill-emerald-50 dark:fill-emerald-950/70',
        stroke: 'stroke-emerald-600 dark:stroke-emerald-400',
        text: 'fill-emerald-900 dark:fill-emerald-100',
      };
    case 'active':
      return {
        fill: 'fill-sky-50 dark:fill-sky-950/70',
        stroke: 'stroke-sky-600 dark:stroke-sky-400',
        text: 'fill-sky-900 dark:fill-sky-100',
      };
    case 'shifted':
    case 'copied':
      return {
        fill: 'fill-amber-50 dark:fill-amber-950/60',
        stroke: 'stroke-amber-500 dark:stroke-amber-400',
        text: 'fill-amber-950 dark:fill-amber-100',
      };
    case 'dropped':
      return {
        fill: 'fill-rose-50 dark:fill-rose-950/60',
        stroke: 'stroke-rose-500 dark:stroke-rose-400',
        text: 'fill-rose-900 dark:fill-rose-200',
      };
    case 'window':
      return {
        fill: 'fill-sky-50/80 dark:fill-sky-900/35',
        stroke: 'stroke-sky-500 dark:stroke-sky-400',
        text: 'fill-slate-900 dark:fill-slate-100',
      };
    case 'visited':
      return {
        fill: 'fill-slate-100 dark:fill-slate-800/80',
        stroke: 'stroke-slate-300 dark:stroke-slate-700',
        text: 'fill-slate-500 dark:fill-slate-400',
      };
    case 'empty':
      return {
        fill: 'fill-slate-50/70 dark:fill-slate-900/50',
        stroke: 'stroke-slate-300 dark:stroke-slate-700',
        text: 'fill-slate-400 dark:fill-slate-600',
      };
    default:
      return {
        fill: 'fill-white dark:fill-slate-900',
        stroke: 'stroke-slate-300 dark:stroke-slate-700',
        text: 'fill-slate-900 dark:fill-slate-100',
      };
  }
}

function getToneStroke(tone: 'azure' | 'amber' | 'emerald' | 'coral' = 'azure') {
  switch (tone) {
    case 'emerald':
      return 'stroke-emerald-600 dark:stroke-emerald-400';
    case 'amber':
      return 'stroke-amber-600 dark:stroke-amber-400';
    case 'coral':
      return 'stroke-rose-600 dark:stroke-rose-400';
    default:
      return 'stroke-sky-600 dark:stroke-sky-400';
  }
}

function getToneBadge(tone: 'azure' | 'amber' | 'emerald' | 'coral' = 'azure') {
  switch (tone) {
    case 'emerald':
      return {
        rect: 'fill-emerald-600 dark:fill-emerald-500',
        text: 'fill-white dark:fill-slate-950',
      };
    case 'amber':
      return {
        rect: 'fill-amber-600 dark:fill-amber-400',
        text: 'fill-white dark:fill-slate-950',
      };
    case 'coral':
      return {
        rect: 'fill-rose-600 dark:fill-rose-400',
        text: 'fill-white dark:fill-slate-950',
      };
    default:
      return {
        rect: 'fill-sky-600 dark:fill-sky-400',
        text: 'fill-white dark:fill-slate-950',
      };
  }
}

export function ArrayStageSVG({
  mode,
  frame,
  onSelectCell,
  onSelectMatrixCell,
}: ArrayStageSVGProps) {
  const statusStyle = STATUS_BADGE_STYLES[frame.statusTone];
  const isClickableCells = mode === 'memory' || mode === 'shift' || mode === 'linear-search';

  const renderLinearRow = (
    cells: CellItem[],
    yTop: number,
    svgWidth: number,
    clickable: boolean
  ) => {
    const count = cells.length;
    const maxGap = 10;
    const horizontalPad = 48;
    const availW = svgWidth - horizontalPad * 2;
    const cellW = Math.min(82, Math.floor((availW - maxGap * (count - 1)) / count));
    const gap = Math.min(maxGap, count > 1 ? Math.floor((availW - cellW * count) / (count - 1)) : 0);
    const totalW = count * cellW + Math.max(0, count - 1) * gap;
    const startX = (svgWidth - totalW) / 2;
    const cellH = 66;

    const getCellCenterX = (idx: number) => startX + idx * (cellW + gap) + cellW / 2;

    return {
      cellW,
      cellH,
      gap,
      startX,
      getCellCenterX,
      element: (
        <g>
          {/* Window Bracket */}
          {frame.windowRange && (
            <motion.g
              initial={false}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.22 }}
            >
              {(() => {
                const wx = startX + frame.windowRange.start * (cellW + gap) - 7;
                const wWidth =
                  (frame.windowRange.end - frame.windowRange.start + 1) * cellW +
                  (frame.windowRange.end - frame.windowRange.start) * gap +
                  14;
                const strokeCls = getToneStroke(frame.windowRange.tone);
                const badgeTone = getToneBadge(frame.windowRange.tone);
                return (
                  <g>
                    <motion.rect
                      animate={{ x: wx, width: wWidth }}
                      transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                      y={yTop - 10}
                      height={cellH + 20}
                      rx={12}
                      className={`fill-sky-500/5 dark:fill-sky-400/10 ${strokeCls}`}
                      strokeWidth={2}
                      strokeDasharray="5 4"
                    />
                    <motion.g
                      animate={{ x: wx + wWidth / 2 }}
                      transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                    >
                      <rect
                        x={-48}
                        y={yTop + cellH + 18}
                        width={96}
                        height={22}
                        rx={5}
                        className={badgeTone.rect}
                      />
                      <text
                        x={0}
                        y={yTop + cellH + 33}
                        textAnchor="middle"
                        className={`font-mono text-[11px] font-semibold ${badgeTone.text}`}
                      >
                        {frame.windowRange.label}
                      </text>
                    </motion.g>
                  </g>
                );
              })()}
            </motion.g>
          )}

          {/* Cells: UID-tracked physical sliding mode vs fixed-slot mode */}
          {cells.some((c) => Boolean(c.uid)) ? (
            <>
              {/* Fixed Memory Slot Frames */}
              {cells.map((cell, idx) => {
                const x = startX + idx * (cellW + gap);
                return (
                  <g
                    key={`slot-${idx}`}
                    onClick={clickable && onSelectCell ? () => onSelectCell(cell.index) : undefined}
                    className={clickable ? 'cursor-pointer' : undefined}
                  >
                    {cell.address && (
                      <text
                        x={x + cellW / 2}
                        y={yTop - 12}
                        textAnchor="middle"
                        className="fill-slate-400 font-mono text-[10px] dark:fill-slate-500"
                      >
                        {cell.address}
                      </text>
                    )}
                    <rect
                      x={x}
                      y={yTop}
                      width={cellW}
                      height={cellH}
                      rx={10}
                      className="fill-slate-50/70 stroke-slate-300 dark:fill-slate-900/50 dark:stroke-slate-700"
                      strokeWidth={1.5}
                      strokeDasharray="4 4"
                    />
                    <text
                      x={x + cellW / 2}
                      y={yTop + cellH / 2 + 5}
                      textAnchor="middle"
                      className="fill-slate-300 font-mono text-base dark:fill-slate-700"
                    >
                      ·
                    </text>
                    <text
                      x={x + cellW / 2}
                      y={yTop + cellH + 17}
                      textAnchor="middle"
                      className="fill-slate-400 font-mono text-[11px] dark:fill-slate-500"
                    >
                      [{cell.index}]
                    </text>
                  </g>
                );
              })}

              {/* Moving Value Boxes keyed by stable element UID */}
              <AnimatePresence initial={false}>
                {cells
                  .filter((c) => Boolean(c.uid))
                  .map((cell) => {
                    const x = startX + cell.index * (cellW + gap);
                    const cls = getCellClassNames(cell.status);
                    const isHighlighted =
                      cell.status === 'active' ||
                      cell.status === 'match' ||
                      cell.status === 'shifted' ||
                      cell.status === 'dropped';
                    return (
                      <motion.g
                        key={cell.uid}
                        initial={{ x, y: -26, opacity: 0, scale: 0.9 }}
                        animate={{
                          x,
                          y: 0,
                          opacity: cell.status === 'dropped' ? 0.55 : 1,
                          scale: isHighlighted ? 1.03 : 1,
                        }}
                        exit={{ y: -26, opacity: 0, scale: 0.85 }}
                        transition={{ type: 'spring', stiffness: 320, damping: 26 }}
                        style={{ transformOrigin: `${cellW / 2}px ${yTop + cellH / 2}px` }}
                        onClick={clickable && onSelectCell ? () => onSelectCell(cell.index) : undefined}
                        className={clickable ? 'cursor-pointer' : undefined}
                      >
                        <rect
                          x={0}
                          y={yTop}
                          width={cellW}
                          height={cellH}
                          rx={10}
                          className={`${cls.fill} ${cls.stroke} transition-colors duration-200`}
                          strokeWidth={isHighlighted ? 2.2 : 1.5}
                        />
                        <text
                          x={cellW / 2}
                          y={yTop + cellH / 2 + 6}
                          textAnchor="middle"
                          className={`font-mono text-lg font-semibold ${cls.text}`}
                        >
                          {cell.value}
                        </text>
                      </motion.g>
                    );
                  })}
              </AnimatePresence>
            </>
          ) : (
            cells.map((cell, idx) => {
              const x = startX + idx * (cellW + gap);
              const cls = getCellClassNames(cell.status);
              const isEmpty = cell.status === 'empty';
              return (
                <g
                  key={`${idx}-${cell.index}`}
                  onClick={clickable && onSelectCell ? () => onSelectCell(cell.index) : undefined}
                  className={clickable ? 'cursor-pointer' : undefined}
                >
                  {/* Memory address ruler above cell if available */}
                  {cell.address && (
                    <text
                      x={x + cellW / 2}
                      y={yTop - 12}
                      textAnchor="middle"
                      className="fill-slate-400 font-mono text-[10px] dark:fill-slate-500"
                    >
                      {cell.address}
                    </text>
                  )}

                  <motion.rect
                    x={x}
                    y={yTop}
                    width={cellW}
                    height={cellH}
                    rx={10}
                    initial={false}
                    animate={{
                      scale: cell.status === 'active' || cell.status === 'match' ? 1.03 : 1,
                    }}
                    transition={{ duration: 0.18 }}
                    style={{ transformOrigin: `${x + cellW / 2}px ${yTop + cellH / 2}px` }}
                    className={`${cls.fill} ${cls.stroke} transition-colors duration-200`}
                    strokeWidth={cell.status === 'active' || cell.status === 'match' ? 2.2 : 1.5}
                    strokeDasharray={isEmpty ? '4 4' : undefined}
                  />

                  <text
                    x={x + cellW / 2}
                    y={yTop + cellH / 2 + 6}
                    textAnchor="middle"
                    className={`font-mono text-lg font-semibold ${cls.text}`}
                  >
                    {cell.value}
                  </text>

                  <text
                    x={x + cellW / 2}
                    y={yTop + cellH + 17}
                    textAnchor="middle"
                    className="fill-slate-400 font-mono text-[11px] dark:fill-slate-500"
                  >
                    [{cell.index}]
                  </text>
                </g>
              );
            })
          )}

          {/* Shift / Jump Arrows */}
          {frame.shiftArrows?.map((arrow, i) => {
            const x1 = getCellCenterX(arrow.fromIndex);
            const x2 = getCellCenterX(arrow.toIndex);
            const midX = (x1 + x2) / 2;
            const curveY = yTop - 38;
            const strokeCls = getToneStroke(arrow.tone);
            const badgeTone = getToneBadge(arrow.tone);
            const dir = x2 >= x1 ? 1 : -1;
            return (
              <g key={`arrow-${i}`}>
                <motion.path
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.28 }}
                  d={`M ${x1} ${yTop - 4} Q ${midX} ${curveY} ${x2} ${yTop - 6}`}
                  fill="none"
                  className={strokeCls}
                  strokeWidth={2}
                />
                <polygon
                  points={`${x2},${yTop - 2} ${x2 - 5 * dir},${yTop - 11} ${x2 + 4 * dir},${yTop - 11}`}
                  className={badgeTone.rect}
                />
                {arrow.label && (
                  <g>
                    <rect
                      x={midX - 30}
                      y={curveY - 12}
                      width={60}
                      height={18}
                      rx={4}
                      className={badgeTone.rect}
                    />
                    <text
                      x={midX}
                      y={curveY}
                      textAnchor="middle"
                      className={`font-mono text-[10px] font-semibold ${badgeTone.text}`}
                    >
                      {arrow.label}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* Pointers */}
          {frame.pointers?.map((ptr) => {
            const cx = getCellCenterX(ptr.index);
            const isBottom = ptr.position === 'bottom';
            const badge = getToneBadge(ptr.tone);
            const labelW = Math.max(46, ptr.label.length * 7.2 + 14);
            const yTip = isBottom ? yTop + cellH + 26 : yTop - 24;
            const yBox = isBottom ? yTop + cellH + 34 : yTop - 52;
            return (
              <motion.g
                key={ptr.id}
                initial={false}
                animate={{ x: cx }}
                transition={{ type: 'spring', stiffness: 360, damping: 30 }}
              >
                <line
                  x1={0}
                  y1={yBox + (isBottom ? 0 : 20)}
                  x2={0}
                  y2={yTip}
                  className={getToneStroke(ptr.tone)}
                  strokeWidth={2}
                />
                <rect
                  x={-labelW / 2}
                  y={yBox}
                  width={labelW}
                  height={20}
                  rx={5}
                  className={badge.rect}
                />
                <text
                  x={0}
                  y={yBox + 13.5}
                  textAnchor="middle"
                  className={`font-mono text-[11px] font-semibold ${badge.text}`}
                >
                  {ptr.label}
                </text>
              </motion.g>
            );
          })}
        </g>
      ),
    };
  };

  const hasSecondary = Boolean(frame.secondaryCells && frame.secondaryCells.length > 0);
  const isMatrixMode = mode === 'matrix-2d' && Boolean(frame.matrix);

  const svgWidth = 760;
  const svgHeight = isMatrixMode
    ? 380
    : hasSecondary && frame.amortizedBars
      ? 455
      : hasSecondary
        ? 340
        : frame.amortizedBars
          ? 345
          : 260;

  return (
    <div className="flex flex-col rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0F172A]">
      {/* Stage Top Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span className="font-mono font-medium text-slate-700 tabular-nums dark:text-slate-300">
            Step {frame.stepIndex + 1}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">Ops: {frame.operationCount}</span>
          {isClickableCells && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-sky-700 dark:text-sky-300">Click any cell to inspect</span>
            </>
          )}
          {isMatrixMode && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-sky-700 dark:text-sky-300">Click any (row, col) cell</span>
            </>
          )}
        </div>

        {/* Explicit Icon + Text State Badge (Never Hue-Only) */}
        <div
          className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-[11px] font-semibold tracking-wide ${statusStyle.bg} ${statusStyle.border} ${statusStyle.text}`}
        >
          {statusStyle.icon === 'check' && <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />}
          {statusStyle.icon === 'warn' && <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />}
          {statusStyle.icon === 'info' && <Info className="h-3.5 w-3.5" aria-hidden="true" />}
          <span>{frame.statusLabel}</span>
        </div>
      </div>

      {/* Main SVG Diagram Canvas */}
      <div className="relative overflow-x-auto bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:20px_20px] px-3 py-4 dark:bg-[radial-gradient(#1e293b_1px,transparent_1px)] sm:px-5">
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="mx-auto h-auto w-full max-w-[760px] select-none"
          role="img"
          aria-label={frame.headline}
        >
          {/* Mode: 2D Matrix + 1D Flattened Memory */}
          {isMatrixMode && frame.matrix && (() => {
            const m = frame.matrix;
            const cellW = 54;
            const cellH = 42;
            const gap = 6;
            const gridW = m.cols * cellW + (m.cols - 1) * gap;
            const gridX = (svgWidth - gridW) / 2;
            const gridY = 26;

            const flatRow = renderLinearRow(frame.cells, 250, svgWidth, false);
            const activeMatrixCenterX = gridX + m.activeCol * (cellW + gap) + cellW / 2;
            const activeMatrixBottomY = gridY + m.activeRow * (cellH + gap) + cellH;
            const flatTargetCenterX = flatRow.getCellCenterX(m.highlightedFlatIndex);

            return (
              <g>
                <text
                  x={svgWidth / 2}
                  y={14}
                  textAnchor="middle"
                  className="fill-slate-500 font-sans text-xs font-medium dark:fill-slate-400"
                >
                  Logical 2D View ({m.rows} × {m.cols})
                </text>

                {m.values.map((rowArr, r) =>
                  rowArr.map((val, c) => {
                    const x = gridX + c * (cellW + gap);
                    const y = gridY + r * (cellH + gap);
                    const isTarget = r === m.activeRow && c === m.activeCol;
                    const isRowHit = r === m.activeRow && !isTarget;
                    return (
                      <g
                        key={`m-${r}-${c}`}
                        onClick={onSelectMatrixCell ? () => onSelectMatrixCell(r, c) : undefined}
                        className="cursor-pointer"
                      >
                        <rect
                          x={x}
                          y={y}
                          width={cellW}
                          height={cellH}
                          rx={8}
                          className={
                            isTarget
                              ? 'fill-emerald-50 stroke-emerald-600 dark:fill-emerald-950/70 dark:stroke-emerald-400'
                              : isRowHit
                                ? 'fill-amber-50 stroke-amber-400 dark:fill-amber-950/40 dark:stroke-amber-500'
                                : 'fill-white stroke-slate-300 hover:stroke-sky-500 dark:fill-slate-900 dark:stroke-slate-700'
                          }
                          strokeWidth={isTarget ? 2.2 : 1.5}
                        />
                        <text
                          x={x + cellW / 2}
                          y={y + cellH / 2 + 5}
                          textAnchor="middle"
                          className={`font-mono text-sm font-semibold ${
                            isTarget
                              ? 'fill-emerald-900 dark:fill-emerald-100'
                              : 'fill-slate-800 dark:fill-slate-200'
                          }`}
                        >
                          {val}
                        </text>
                        <text
                          x={x + 5}
                          y={y + 11}
                          className="fill-slate-400 font-mono text-[9px] dark:fill-slate-500"
                        >
                          {r},{c}
                        </text>
                      </g>
                    );
                  })
                )}

                {/* Mapping Arc from 2D (r,c) -> 1D flatIndex */}
                <motion.path
                  initial={{ pathLength: 0, opacity: 0.4 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.3 }}
                  d={`M ${activeMatrixCenterX} ${activeMatrixBottomY + 2} C ${activeMatrixCenterX} 205, ${flatTargetCenterX} 195, ${flatTargetCenterX} 232`}
                  fill="none"
                  className="stroke-emerald-600 dark:stroke-emerald-400"
                  strokeWidth={2}
                  strokeDasharray="4 3"
                />

                <text
                  x={svgWidth / 2}
                  y={220}
                  textAnchor="middle"
                  className="fill-slate-500 font-sans text-xs font-medium dark:fill-slate-400"
                >
                  Physical 1D Contiguous Memory (flatIndex = row × {m.cols} + col)
                </text>

                {flatRow.element}
              </g>
            );
          })()}

          {/* Mode: Standard or Dual-Row Arrays */}
          {!isMatrixMode && (() => {
            const topY = frame.pointers?.some((p) => p.position !== 'bottom') || frame.shiftArrows?.length
              ? 88
              : 66;
            const primary = renderLinearRow(frame.cells, topY, svgWidth, isClickableCells);

            return (
              <g>
                {primary.element}

                {/* Secondary Array (Dynamic Resize or Prefix Sum) */}
                {hasSecondary && frame.secondaryCells && (() => {
                  const secY = topY + 148;
                  const secondary = renderLinearRow(frame.secondaryCells, secY, svgWidth, false);
                  return (
                    <g>
                      {frame.secondaryLabel && (
                        <text
                          x={svgWidth / 2}
                          y={secY - 22}
                          textAnchor="middle"
                          className="fill-slate-600 font-sans text-xs font-medium dark:fill-slate-300"
                        >
                          {frame.secondaryLabel}
                        </text>
                      )}

                      {/* Copy Arcs between primary and secondary */}
                      {frame.copyArcs?.map((arc, i) => {
                        const x1 = primary.getCellCenterX(arc.fromIndex);
                        const y1 = topY + primary.cellH + 22;
                        const x2 = secondary.getCellCenterX(arc.toIndex);
                        const y2 = secY - 6;
                        return (
                          <motion.path
                            key={`copy-${i}`}
                            initial={{ pathLength: 0, opacity: 0 }}
                            animate={{ pathLength: 1, opacity: 1 }}
                            transition={{ duration: 0.35, delay: i * 0.08 }}
                            d={`M ${x1} ${y1} C ${x1} ${(y1 + y2) / 2}, ${x2} ${(y1 + y2) / 2}, ${x2} ${y2}`}
                            fill="none"
                            className="stroke-amber-500 dark:stroke-amber-400"
                            strokeWidth={2}
                            strokeDasharray="4 3"
                          />
                        );
                      })}

                      {secondary.element}
                    </g>
                  );
                })()}

                {/* Amortized Cost Bar Chart (Dynamic Arrays) */}
                {frame.amortizedBars && (() => {
                  const chartY = hasSecondary ? topY + 266 : topY + 132;
                  const barW = 54;
                  const barGap = 18;
                  const totalBarsW =
                    frame.amortizedBars.length * barW +
                    (frame.amortizedBars.length - 1) * barGap;
                  const startBarX = (svgWidth - totalBarsW) / 2;

                  return (
                    <g>
                      <text
                        x={svgWidth / 2}
                        y={chartY - 12}
                        textAnchor="middle"
                        className="fill-slate-500 font-sans text-xs font-medium dark:fill-slate-400"
                      >
                        Write Cost per Append (Amortized Analysis)
                      </text>
                      {frame.amortizedBars.map((bar, i) => {
                        const bx = startBarX + i * (barW + barGap);
                        const bh = Math.min(72, bar.cost * 13);
                        const by = chartY + 82 - bh;
                        return (
                          <g key={`bar-${i}`}>
                            <motion.rect
                              initial={{ scaleY: 0 }}
                              animate={{ scaleY: 1 }}
                              transition={{ duration: 0.2 }}
                              style={{ transformOrigin: `${bx}px ${chartY + 82}px` }}
                              x={bx}
                              y={by}
                              width={barW}
                              height={bh}
                              rx={5}
                              className={
                                bar.doubled
                                  ? 'fill-amber-500/85 dark:fill-amber-400/85'
                                  : 'fill-sky-600/80 dark:fill-sky-400/80'
                              }
                            />
                            <text
                              x={bx + barW / 2}
                              y={by - 5}
                              textAnchor="middle"
                              className="fill-slate-700 font-mono text-[11px] font-semibold dark:fill-slate-200"
                            >
                              {bar.cost}
                            </text>
                            <text
                              x={bx + barW / 2}
                              y={chartY + 98}
                              textAnchor="middle"
                              className="fill-slate-500 font-mono text-[10px] dark:fill-slate-400"
                            >
                              {bar.label}
                            </text>
                          </g>
                        );
                      })}
                    </g>
                  );
                })()}
              </g>
            );
          })()}
        </svg>
      </div>

      {/* Live Formula Bar */}
      {frame.formula && (
        <div className="border-t border-slate-200 bg-slate-50/80 px-4 py-2.5 dark:border-slate-800 dark:bg-slate-900/60">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Active Expression
            </span>
            <code className="font-mono text-xs font-medium text-slate-900 tabular-nums dark:text-sky-300">
              {frame.formula}
            </code>
          </div>
        </div>
      )}
    </div>
  );
}
