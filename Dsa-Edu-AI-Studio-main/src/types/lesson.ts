export type WorkspaceMode = 'lessons' | 'sandbox' | 'complexity';

export type ChapterId = 'big-o' | 'arrays';

export type VisualizerMode =
  | 'big-o-intro'
  | 'big-o-constant'
  | 'big-o-log'
  | 'big-o-linear'
  | 'big-o-quadratic'
  | 'big-o-simplify'
  | 'big-o-landscape'
  | 'memory'
  | 'linear-search'
  | 'shift'
  | 'dynamic'
  | 'two-pointer'
  | 'sliding-window'
  | 'prefix-sum'
  | 'matrix-2d';

export type CellStatus =
  | 'idle'
  | 'active'
  | 'visited'
  | 'match'
  | 'shifted'
  | 'copied'
  | 'empty'
  | 'dropped'
  | 'window';

export interface CellItem {
  index: number;
  value: number | string;
  address?: string;
  status: CellStatus;
  badge?: string;
  uid?: string;
}

export interface PointerMarker {
  id: string;
  label: string;
  index: number;
  tone: 'azure' | 'amber' | 'emerald' | 'coral';
  position?: 'top' | 'bottom';
}

export interface ShiftArrow {
  fromIndex: number;
  toIndex: number;
  label?: string;
  tone?: 'azure' | 'amber' | 'emerald' | 'coral';
}

export interface WindowRange {
  start: number;
  end: number;
  label: string;
  tone?: 'azure' | 'emerald' | 'amber';
}

export interface CopyArc {
  fromIndex: number;
  toIndex: number;
  active: boolean;
}

export interface VariableEntry {
  name: string;
  value: string;
  highlight?: 'azure' | 'emerald' | 'amber' | 'coral';
}

export interface MatrixMapping {
  rows: number;
  cols: number;
  values: number[][];
  activeRow: number;
  activeCol: number;
  highlightedFlatIndex: number;
}

export interface BigOCurveHighlight {
  activeClass: 'O(1)' | 'O(log n)' | 'O(n)' | 'O(n log n)' | 'O(n²)' | 'O(2^n)' | 'all';
  cursorN: number;
  showZones?: boolean;
  tradeoffComparison?: {
    labelA: string;
    timeA: number;
    spaceA: number;
    timeLabelA: string;
    spaceLabelA: string;
    labelB: string;
    timeB: number;
    spaceB: number;
    timeLabelB: string;
    spaceLabelB: string;
  };
}

export interface BigOBarItem {
  label: string;
  sublabel?: string;
  value: number;
  maxValue: number;
  tone: 'emerald' | 'azure' | 'amber' | 'coral';
  unit?: string;
}

export interface BigOSimplifyBreakdown {
  n: number;
  dominant: number;
  linear: number;
  constant: number;
  expression: string;
  simplified: string;
}

export interface BigOGridData {
  size: number;
  activeRow: number;
  activeCol: number;
  filledCount: number;
}

export interface SimulationFrame {
  stepIndex: number;
  headline: string;
  explanation: string;
  insight?: string;
  formula?: string;
  activeCodeLine: number;
  operationCount: number;
  statusLabel: string;
  statusTone: 'azure' | 'emerald' | 'amber' | 'coral';
  cells: CellItem[];
  secondaryLabel?: string;
  secondaryCells?: CellItem[];
  copyArcs?: CopyArc[];
  pointers?: PointerMarker[];
  shiftArrows?: ShiftArrow[];
  windowRange?: WindowRange;
  amortizedBars?: { label: string; cost: number; doubled?: boolean }[];
  matrix?: MatrixMapping;
  bigOCurves?: BigOCurveHighlight;
  bigOBars?: BigOBarItem[];
  bigOSimplify?: BigOSimplifyBreakdown;
  bigOGrid?: BigOGridData;
  variables: VariableEntry[];
}

export interface SandboxParams {
  targetIndex: number;
  targetValue: number;
  shiftMode: 'insert' | 'delete';
  insertValue: number;
  windowSize: number;
  rangeLeft: number;
  rangeRight: number;
  matrixRow: number;
  matrixCol: number;
  twoPointerTarget: number;
  inputSizeN: number;
  selectedCurve: 'all' | 'O(1)' | 'O(log n)' | 'O(n)' | 'O(n log n)' | 'O(n²)' | 'O(2^n)';
}

export interface ArrayLesson {
  id: string;
  chapter: ChapterId;
  chapterTitle: string;
  route: string;
  number: string;
  title: string;
  shortTitle: string;
  category: string;
  timeComplexity: string;
  spaceComplexity: string;
  summary: string;
  mode: VisualizerMode;
  defaultParams: SandboxParams;
  pseudocode: string[];
  buildFrames: (params: SandboxParams) => SimulationFrame[];
}

export type Lesson = ArrayLesson;
