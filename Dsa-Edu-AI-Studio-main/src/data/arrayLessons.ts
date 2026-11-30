import { ArrayLesson, CellItem, SandboxParams, SimulationFrame } from '../types/lesson';

const BASE_ADDR = 0x1000;
const formatHex = (offsetBytes: number) =>
  `0x${(BASE_ADDR + offsetBytes).toString(16).toUpperCase()}`;

export const DEFAULT_SANDBOX_PARAMS: SandboxParams = {
  targetIndex: 3,
  targetValue: 42,
  shiftMode: 'insert',
  insertValue: 99,
  windowSize: 3,
  rangeLeft: 1,
  rangeRight: 4,
  matrixRow: 1,
  matrixCol: 2,
  twoPointerTarget: 24,
  inputSizeN: 16,
  selectedCurve: 'all',
};

export const ARRAY_LESSONS: ArrayLesson[] = [
  {
    id: 'contiguous-memory',
    chapter: 'arrays',
    chapterTitle: 'Arrays & Memory',
    route: '#/arrays/1',
    number: '01',
    title: 'Contiguous Memory & O(1) Indexing',
    shortTitle: 'Memory & Indexing',
    category: 'Memory Model',
    timeComplexity: 'O(1)',
    spaceComplexity: 'O(n)',
    summary:
      'Arrays store elements back-to-back in physical memory so any index resolves via one arithmetic offset.',
    mode: 'memory',
    defaultParams: { ...DEFAULT_SANDBOX_PARAMS, targetIndex: 3 },
    pseudocode: [
      'const arr = [14, 28, 42, 56, 70, 84];',
      'const baseAddress = 0x1000;',
      'const elementBytes = 4;',
      'const offset = index * elementBytes;',
      'const targetAddress = baseAddress + offset;',
      'return readMemory(targetAddress);',
    ],
    buildFrames: (params) => {
      const values = [14, 28, 42, 56, 70, 84];
      const idx = Math.max(0, Math.min(values.length - 1, params.targetIndex));
      const offset = idx * 4;
      const targetHex = formatHex(offset);

      const baseCells = (activeIdx: number | null, matchIdx: number | null): CellItem[] =>
        values.map((v, i) => ({
          index: i,
          value: v,
          address: formatHex(i * 4),
          status: matchIdx === i ? 'match' : activeIdx === i ? 'active' : 'idle',
        }));

      return [
        {
          stepIndex: 0,
          headline: 'Allocate one contiguous block',
          explanation:
            'When an array of 6 integers is created, the allocator reserves 24 consecutive bytes (6 × 4 bytes) starting at a single base address.',
          insight: 'No pointers between elements are needed because adjacency is guaranteed.',
          formula: 'Total Bytes = length × sizeof(int32) = 6 × 4 = 24 bytes',
          activeCodeLine: 0,
          operationCount: 1,
          statusLabel: 'ALLOCATED',
          statusTone: 'azure',
          cells: baseCells(null, null),
          variables: [
            { name: 'length', value: '6' },
            { name: 'stride', value: '4 bytes' },
            { name: 'baseAddr', value: '0x1000', highlight: 'azure' },
            { name: 'targetIdx', value: String(idx) },
          ],
        },
        {
          stepIndex: 1,
          headline: 'Anchor at the base address',
          explanation:
            'The array variable only needs to remember where index 0 starts: 0x1000. Every later slot lives at a predictable distance from here.',
          formula: 'Address(arr[0]) = 0x1000',
          activeCodeLine: 1,
          operationCount: 1,
          statusLabel: 'BASE ANCHOR',
          statusTone: 'azure',
          cells: baseCells(0, null),
          pointers: [{ id: 'base', label: 'base (0)', index: 0, tone: 'azure', position: 'top' }],
          variables: [
            { name: 'baseAddr', value: '0x1000', highlight: 'azure' },
            { name: 'index', value: String(idx) },
            { name: 'offset', value: '—' },
            { name: 'ops', value: '1' },
          ],
        },
        {
          stepIndex: 2,
          headline: `Multiply index ${idx} by 4-byte stride`,
          explanation: `Because every integer occupies exactly 4 bytes, jumping to index ${idx} skips ${idx} × 4 = ${offset} bytes forward in memory.`,
          formula: `offset = ${idx} × 4 bytes = ${offset} (0x${offset.toString(16).toUpperCase()})`,
          activeCodeLine: 3,
          operationCount: 2,
          statusLabel: 'COMPUTING OFFSET',
          statusTone: 'amber',
          cells: values.map((v, i) => ({
            index: i,
            value: v,
            address: formatHex(i * 4),
            status: i < idx ? 'visited' : i === idx ? 'active' : 'idle',
          })),
          pointers: [
            { id: 'base', label: 'base', index: 0, tone: 'azure', position: 'top' },
            { id: 'target', label: `idx=${idx}`, index: idx, tone: 'amber', position: 'bottom' },
          ],
          shiftArrows:
            idx > 0 ? [{ fromIndex: 0, toIndex: idx, label: `+${offset}B`, tone: 'amber' }] : [],
          variables: [
            { name: 'baseAddr', value: '0x1000' },
            { name: 'index', value: String(idx), highlight: 'amber' },
            { name: 'offset', value: `${offset} bytes`, highlight: 'amber' },
            { name: 'targetAddr', value: targetHex },
          ],
        },
        {
          stepIndex: 3,
          headline: `Direct O(1) read at ${targetHex}`,
          explanation: `Adding ${offset} bytes to 0x1000 yields ${targetHex}. Whether the array has 6 items or 6 million, this calculation takes constant O(1) time.`,
          insight: 'Random access is O(1) precisely because multiplication + addition ignores array size.',
          formula: `0x1000 + (${idx} × 4) = ${targetHex} → value ${values[idx]}`,
          activeCodeLine: 5,
          operationCount: 1,
          statusLabel: 'O(1) ACCESS',
          statusTone: 'emerald',
          cells: baseCells(null, idx),
          pointers: [
            { id: 'hit', label: `arr[${idx}] = ${values[idx]}`, index: idx, tone: 'emerald', position: 'top' },
          ],
          variables: [
            { name: 'targetAddr', value: targetHex, highlight: 'emerald' },
            { name: 'value', value: String(values[idx]), highlight: 'emerald' },
            { name: 'stepsScanned', value: '0' },
            { name: 'complexity', value: 'O(1)', highlight: 'emerald' },
          ],
        },
      ];
    },
  },
  {
    id: 'linear-search',
    chapter: 'arrays',
    chapterTitle: 'Arrays & Memory',
    route: '#/arrays/2',
    number: '02',
    title: 'Linear Search & Sequential Scan',
    shortTitle: 'Linear Search',
    category: 'Traversal',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    summary:
      'Without sorted order or a hash index, finding a value requires checking elements sequentially from index 0.',
    mode: 'linear-search',
    defaultParams: { ...DEFAULT_SANDBOX_PARAMS, targetValue: 42 },
    pseudocode: [
      'function linearSearch(arr, target) {',
      '  for (let i = 0; i < arr.length; i++) {',
      '    if (arr[i] === target) {',
      '      return i;',
      '    }',
      '  }',
      '  return -1;',
      '}',
    ],
    buildFrames: (params) => {
      const arr = [17, 9, 64, 42, 23, 81, 35];
      const target = params.targetValue;
      const frames: SimulationFrame[] = [];

      frames.push({
        stepIndex: 0,
        headline: `Initialize scan for target ${target}`,
        explanation:
          'When elements are unsorted, we cannot jump directly to the answer. Start pointer i at index 0 and inspect one slot per iteration.',
        formula: `target = ${target} · n = ${arr.length}`,
        activeCodeLine: 1,
        operationCount: 0,
        statusLabel: 'READY',
        statusTone: 'azure',
        cells: arr.map((v, idx) => ({
          index: idx,
          value: v,
          status: 'idle',
        })),
        pointers: [{ id: 'i', label: 'i = 0', index: 0, tone: 'azure', position: 'top' }],
        variables: [
          { name: 'target', value: String(target), highlight: 'azure' },
          { name: 'i', value: '0' },
          { name: 'comparisons', value: '0' },
          { name: 'result', value: 'pending' },
        ],
      });

      let foundIndex = -1;
      for (let i = 0; i < arr.length; i++) {
        const isMatch = arr[i] === target;
        frames.push({
          stepIndex: frames.length,
          headline: isMatch
            ? `Match found at index ${i}`
            : `Compare arr[${i}] (${arr[i]}) !== ${target}`,
          explanation: isMatch
            ? `arr[${i}] equals ${target}. Return index ${i} immediately without checking the remaining ${arr.length - 1 - i} elements.`
            : `${arr[i]} does not match ${target}. Mark index ${i} as checked and advance pointer i forward.`,
          insight: isMatch
            ? `Early exit saved ${arr.length - 1 - i} extra comparisons.`
            : undefined,
          formula: isMatch ? `arr[${i}] === ${target} → return ${i}` : `arr[${i}] (${arr[i]}) !== ${target}`,
          activeCodeLine: isMatch ? 3 : 2,
          operationCount: i + 1,
          statusLabel: isMatch ? 'MATCH FOUND' : 'SCANNING',
          statusTone: isMatch ? 'emerald' : 'amber',
          cells: arr.map((v, idx) => ({
            index: idx,
            value: v,
            status:
              idx === i
                ? isMatch
                  ? 'match'
                  : 'active'
                : idx < i
                  ? 'visited'
                  : 'idle',
          })),
          pointers: [
            {
              id: 'i',
              label: isMatch ? `found @ ${i}` : `i = ${i}`,
              index: i,
              tone: isMatch ? 'emerald' : 'amber',
              position: 'top',
            },
          ],
          variables: [
            { name: 'target', value: String(target) },
            { name: 'i', value: String(i), highlight: isMatch ? 'emerald' : 'amber' },
            { name: `arr[${i}]`, value: String(arr[i]) },
            { name: 'comparisons', value: String(i + 1), highlight: 'azure' },
          ],
        });

        if (isMatch) {
          foundIndex = i;
          break;
        }
      }

      if (foundIndex === -1) {
        frames.push({
          stepIndex: frames.length,
          headline: `Target ${target} not found — return -1`,
          explanation: `All ${arr.length} elements were checked without finding ${target}. Worst-case linear search performs n = ${arr.length} comparisons: O(n).`,
          insight: 'Try picking one of the values present in the array (17, 9, 64, 42, 23, 81, 35) to see early termination.',
          formula: `comparisons = n = ${arr.length} → O(n)`,
          activeCodeLine: 6,
          operationCount: arr.length,
          statusLabel: 'NOT FOUND (-1)',
          statusTone: 'coral',
          cells: arr.map((v, idx) => ({
            index: idx,
            value: v,
            status: 'visited',
          })),
          variables: [
            { name: 'target', value: String(target) },
            { name: 'comparisons', value: String(arr.length), highlight: 'coral' },
            { name: 'result', value: '-1', highlight: 'coral' },
            { name: 'complexity', value: 'O(n)' },
          ],
        });
      }

      return frames;
    },
  },
  {
    id: 'insert-delete-shift',
    chapter: 'arrays',
    chapterTitle: 'Arrays & Memory',
    route: '#/arrays/3',
    number: '03',
    title: 'Insert & Delete Shifting',
    shortTitle: 'Insert & Delete',
    category: 'Mutations',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    summary:
      'Inserting or removing in the middle breaks contiguity unless trailing elements shift one slot right or left.',
    mode: 'shift',
    defaultParams: { ...DEFAULT_SANDBOX_PARAMS, shiftMode: 'insert', targetIndex: 2, insertValue: 99 },
    pseudocode: [
      'function insertAt(arr, index, value) {',
      '  for (let i = arr.length; i > index; i--) {',
      '    arr[i] = arr[i - 1];',
      '  }',
      '  arr[index] = value;',
      '}',
    ],
    buildFrames: (params) => {
      const base = [12, 24, 36, 48, 60];
      const isInsert = params.shiftMode === 'insert';
      const idx = Math.max(0, Math.min(base.length - 1, params.targetIndex));
      const newVal = params.insertValue;
      const frames: SimulationFrame[] = [];

      type TrackedItem = { uid: string; value: number } | null;

      if (isInsert) {
        const working: TrackedItem[] = [
          ...base.map((v, i) => ({ uid: `el-${i}-${v}`, value: v })),
          null,
        ];
        frames.push({
          stepIndex: 0,
          headline: `Prepare to insert ${newVal} at index ${idx}`,
          explanation: `Index ${idx} currently holds ${base[idx]}. To keep memory contiguous, elements from index ${idx} to ${base.length - 1} must shift one slot right.`,
          formula: `shifts needed = n - index = ${base.length} - ${idx} = ${base.length - idx}`,
          activeCodeLine: 0,
          operationCount: 0,
          statusLabel: 'PLAN SHIFT',
          statusTone: 'azure',
          cells: working.map((item, i) => ({
            index: i,
            value: item ? item.value : '·',
            uid: item ? item.uid : undefined,
            status: item === null ? 'empty' : i === idx ? 'active' : 'idle',
          })),
          pointers: [{ id: 'target', label: `insert @ ${idx}`, index: idx, tone: 'azure', position: 'top' }],
          variables: [
            { name: 'mode', value: 'insertAt', highlight: 'azure' },
            { name: 'index', value: String(idx) },
            { name: 'value', value: String(newVal) },
            { name: 'shifts', value: '0' },
          ],
        });

        let ops = 0;
        for (let i = base.length; i > idx; i--) {
          const movedItem = working[i - 1];
          working[i] = movedItem;
          working[i - 1] = null;
          ops++;
          frames.push({
            stepIndex: frames.length,
            headline: `Shift arr[${i - 1}] (${movedItem?.value}) → arr[${i}]`,
            explanation: `Move from the back toward index ${idx} so we never overwrite an element before copying it.`,
            formula: `arr[${i}] = arr[${i - 1}] (${movedItem?.value})`,
            activeCodeLine: 2,
            operationCount: ops,
            statusLabel: 'SHIFTING RIGHT',
            statusTone: 'amber',
            cells: working.map((item, c) => ({
              index: c,
              value: item ? item.value : '·',
              uid: item ? item.uid : undefined,
              status: item === null ? 'empty' : c === i ? 'shifted' : 'idle',
            })),
            shiftArrows: [{ fromIndex: i - 1, toIndex: i, label: 'shift +1', tone: 'amber' }],
            pointers: [{ id: 'i', label: `i = ${i}`, index: i, tone: 'amber', position: 'top' }],
            variables: [
              { name: 'i', value: String(i), highlight: 'amber' },
              { name: 'moved', value: String(movedItem?.value) },
              { name: 'shifts', value: String(ops), highlight: 'amber' },
              { name: 'complexity', value: 'O(n)' },
            ],
          });
        }

        working[idx] = { uid: `inserted-${idx}-${newVal}`, value: newVal };
        frames.push({
          stepIndex: frames.length,
          headline: `Write ${newVal} into freed slot arr[${idx}]`,
          explanation: `All trailing items shifted safely. Writing ${newVal} into index ${idx} takes O(1), bringing total cost to ${ops} shifts + 1 write.`,
          insight: 'Inserting at index 0 shifts every element (worst-case O(n)); appending at the end shifts 0 elements.',
          formula: `arr[${idx}] = ${newVal} · total shifts = ${ops}`,
          activeCodeLine: 4,
          operationCount: ops + 1,
          statusLabel: 'INSERTED',
          statusTone: 'emerald',
          cells: working.map((item, c) => ({
            index: c,
            value: item ? item.value : '·',
            uid: item ? item.uid : undefined,
            status: c === idx ? 'match' : 'idle',
          })),
          pointers: [{ id: 'done', label: `arr[${idx}] = ${newVal}`, index: idx, tone: 'emerald', position: 'top' }],
          variables: [
            { name: `arr[${idx}]`, value: String(newVal), highlight: 'emerald' },
            { name: 'totalShifts', value: String(ops) },
            { name: 'totalWrites', value: String(ops + 1) },
            { name: 'complexity', value: 'O(n)', highlight: 'emerald' },
          ],
        });
      } else {
        const working: TrackedItem[] = base.map((v, i) => ({ uid: `el-${i}-${v}`, value: v }));
        const removed = working[idx];
        frames.push({
          stepIndex: 0,
          headline: `Remove arr[${idx}] (${removed?.value})`,
          explanation: `Deleting element ${removed?.value} at index ${idx} leaves a gap. Trailing elements must shift left so no hole remains in memory.`,
          formula: `shifts needed = (n - 1) - index = ${base.length - 1 - idx}`,
          activeCodeLine: 0,
          operationCount: 1,
          statusLabel: 'MARK DELETE',
          statusTone: 'coral',
          cells: working.map((item, i) => ({
            index: i,
            value: item ? item.value : '·',
            uid: item ? item.uid : undefined,
            status: i === idx ? 'dropped' : 'idle',
          })),
          pointers: [{ id: 'del', label: `delete @ ${idx}`, index: idx, tone: 'coral', position: 'top' }],
          variables: [
            { name: 'mode', value: 'deleteAt', highlight: 'coral' },
            { name: 'removed', value: String(removed?.value) },
            { name: 'index', value: String(idx) },
            { name: 'shifts', value: '0' },
          ],
        });

        working[idx] = null;
        let ops = 0;
        for (let i = idx; i < base.length - 1; i++) {
          const movedItem = working[i + 1];
          working[i] = movedItem;
          working[i + 1] = null;
          ops++;
          frames.push({
            stepIndex: frames.length,
            headline: `Shift arr[${i + 1}] (${movedItem?.value}) ← arr[${i}]`,
            explanation: `Pull ${movedItem?.value} one slot left into index ${i} to close the gap continuously.`,
            formula: `arr[${i}] = arr[${i + 1}] (${movedItem?.value})`,
            activeCodeLine: 2,
            operationCount: ops + 1,
            statusLabel: 'SHIFTING LEFT',
            statusTone: 'amber',
            cells: working.map((item, c) => ({
              index: c,
              value: item ? item.value : '·',
              uid: item ? item.uid : undefined,
              status: item === null ? 'empty' : c === i ? 'shifted' : 'idle',
            })),
            shiftArrows: [{ fromIndex: i + 1, toIndex: i, label: 'shift -1', tone: 'amber' }],
            pointers: [{ id: 'i', label: `i = ${i}`, index: i, tone: 'amber', position: 'top' }],
            variables: [
              { name: 'i', value: String(i), highlight: 'amber' },
              { name: 'moved', value: String(movedItem?.value) },
              { name: 'shifts', value: String(ops), highlight: 'amber' },
              { name: 'complexity', value: 'O(n)' },
            ],
          });
        }

        frames.push({
          stepIndex: frames.length,
          headline: 'Shrink logical length by 1',
          explanation: `All remaining elements are packed contiguously from index 0 to ${base.length - 2}. Total shifts: ${ops}.`,
          insight: 'Deleting from the end costs O(1) (0 shifts); deleting from index 0 costs O(n).',
          formula: `newLength = ${base.length - 1} · shifts = ${ops}`,
          activeCodeLine: 4,
          operationCount: ops + 1,
          statusLabel: 'COMPACTED',
          statusTone: 'emerald',
          cells: working.map((item, c) => ({
            index: c,
            value: item ? item.value : '·',
            uid: item ? item.uid : undefined,
            status: item === null ? 'empty' : 'match',
          })),
          variables: [
            { name: 'newLength', value: String(base.length - 1), highlight: 'emerald' },
            { name: 'totalShifts', value: String(ops) },
            { name: 'complexity', value: 'O(n)', highlight: 'emerald' },
          ],
        });
      }

      return frames;
    },
  },
  {
    id: 'dynamic-arrays',
    chapter: 'arrays',
    chapterTitle: 'Arrays & Memory',
    route: '#/arrays/4',
    number: '04',
    title: 'Dynamic Arrays & Capacity Doubling',
    shortTitle: 'Dynamic Resizing',
    category: 'Memory Growth',
    timeComplexity: 'O(1) amortized',
    spaceComplexity: 'O(n)',
    summary:
      'Dynamic arrays double their capacity whenever full, spreading occasional O(n) copy spikes across O(1) appends.',
    mode: 'dynamic',
    defaultParams: DEFAULT_SANDBOX_PARAMS,
    pseudocode: [
      'function push(value) {',
      '  if (length === capacity) {',
      '    const next = allocate(capacity * 2);',
      '    for (let i = 0; i < length; i++) next[i] = data[i];',
      '    data = next; capacity *= 2;',
      '  }',
      '  data[length++] = value;',
      '}',
    ],
    buildFrames: () => {
      const makeBuffer = (cap: number, vals: number[], activeIdx: number | null, copiedUpTo = -1): CellItem[] =>
        Array.from({ length: cap }, (_, i) => ({
          index: i,
          value: i < vals.length ? vals[i] : '·',
          status:
            i === activeIdx
              ? 'match'
              : i <= copiedUpTo
                ? 'copied'
                : i < vals.length
                  ? 'idle'
                  : 'empty',
        }));

      return [
        {
          stepIndex: 0,
          headline: 'Buffer at capacity (length 2 / capacity 2)',
          explanation:
            'Our backing array currently holds [10, 20] inside a capacity-2 block. Both slots are occupied—there is zero room for push(30).',
          formula: 'length (2) === capacity (2) → resize triggered',
          activeCodeLine: 1,
          operationCount: 2,
          statusLabel: 'BUFFER FULL',
          statusTone: 'coral',
          cells: makeBuffer(2, [10, 20], null),
          amortizedBars: [
            { label: 'push(10)', cost: 1 },
            { label: 'push(20)', cost: 1 },
          ],
          variables: [
            { name: 'length', value: '2', highlight: 'coral' },
            { name: 'capacity', value: '2', highlight: 'coral' },
            { name: 'pending', value: 'push(30)' },
            { name: 'lastOpCost', value: '1' },
          ],
        },
        {
          stepIndex: 1,
          headline: 'Allocate doubled buffer (capacity 4)',
          explanation:
            'Instead of growing by +1 every time, allocate a new contiguous region of size 2 × 2 = 4 elsewhere in heap memory.',
          insight: 'Growing geometrically (×2) ensures resizes become exponentially rarer as the array grows.',
          formula: 'newCapacity = capacity × 2 = 4 slots',
          activeCodeLine: 2,
          operationCount: 3,
          statusLabel: 'ALLOCATE 2×',
          statusTone: 'amber',
          cells: makeBuffer(2, [10, 20], null),
          secondaryLabel: 'New Heap Buffer (capacity = 4)',
          secondaryCells: makeBuffer(4, [], null),
          amortizedBars: [
            { label: 'push(10)', cost: 1 },
            { label: 'push(20)', cost: 1 },
          ],
          variables: [
            { name: 'oldCap', value: '2' },
            { name: 'newCap', value: '4', highlight: 'amber' },
            { name: 'copied', value: '0 / 2' },
            { name: 'amortized', value: 'O(1)' },
          ],
        },
        {
          stepIndex: 2,
          headline: 'Copy existing 2 elements to new buffer',
          explanation:
            'Copy index 0 (10) and index 1 (20) from the old block into the new capacity-4 block, then release the old memory.',
          formula: 'copy cost = 2 writes · total push(30) cost = 2 + 1 = 3',
          activeCodeLine: 3,
          operationCount: 5,
          statusLabel: 'COPYING ELEMENTS',
          statusTone: 'amber',
          cells: makeBuffer(2, [10, 20], null),
          secondaryLabel: 'New Heap Buffer (capacity = 4)',
          secondaryCells: makeBuffer(4, [10, 20], null, 1),
          copyArcs: [
            { fromIndex: 0, toIndex: 0, active: true },
            { fromIndex: 1, toIndex: 1, active: true },
          ],
          amortizedBars: [
            { label: 'push(10)', cost: 1 },
            { label: 'push(20)', cost: 1 },
            { label: 'push(30)', cost: 3, doubled: true },
          ],
          variables: [
            { name: 'copied', value: '2 / 2', highlight: 'amber' },
            { name: 'newCap', value: '4' },
            { name: 'opCost', value: '3 writes', highlight: 'amber' },
            { name: 'oldBuffer', value: 'freed' },
          ],
        },
        {
          stepIndex: 3,
          headline: 'Insert 30 and enjoy O(1) space for 40',
          explanation:
            'Write 30 at index 2 and 40 at index 3 with zero copying. Across 4 pushes, total writes = 1 + 1 + 3 + 1 = 6 (1.5 writes/push average).',
          formula: 'Average writes = (1 + 1 + 3 + 1) / 4 = 1.5 = O(1) amortized',
          activeCodeLine: 6,
          operationCount: 6,
          statusLabel: 'O(1) AMORTIZED',
          statusTone: 'emerald',
          cells: makeBuffer(4, [10, 20, 30, 40], 3),
          pointers: [{ id: 'len', label: 'length = 4', index: 3, tone: 'emerald', position: 'top' }],
          amortizedBars: [
            { label: 'push(10)', cost: 1 },
            { label: 'push(20)', cost: 1 },
            { label: 'push(30)', cost: 3, doubled: true },
            { label: 'push(40)', cost: 1 },
          ],
          variables: [
            { name: 'length', value: '4', highlight: 'emerald' },
            { name: 'capacity', value: '4' },
            { name: 'totalWrites', value: '6' },
            { name: 'avgCost', value: '1.5 / op', highlight: 'emerald' },
          ],
        },
        {
          stepIndex: 4,
          headline: 'Next spike at push(50) doubles to 8',
          explanation:
            'When push(50) arrives, capacity jumps 4 → 8, leaving 3 fresh O(1) slots open. Total cost across 5 pushes stays bounded by 2n = O(n).',
          insight: 'Geometric growth guarantees total copy work is 1 + 2 + 4 + ... + n/2 < n.',
          formula: 'Total work ≤ 2n writes across n pushes → O(1) amortized per push',
          activeCodeLine: 4,
          operationCount: 11,
          statusLabel: 'DOUBLED TO 8',
          statusTone: 'emerald',
          cells: makeBuffer(8, [10, 20, 30, 40, 50], 4),
          pointers: [{ id: 'len', label: 'length = 5', index: 4, tone: 'emerald', position: 'top' }],
          amortizedBars: [
            { label: '10', cost: 1 },
            { label: '20', cost: 1 },
            { label: '30', cost: 3, doubled: true },
            { label: '40', cost: 1 },
            { label: '50', cost: 5, doubled: true },
          ],
          variables: [
            { name: 'length', value: '5' },
            { name: 'capacity', value: '8', highlight: 'emerald' },
            { name: 'freeSlots', value: '3' },
            { name: 'amortized', value: 'O(1)', highlight: 'emerald' },
          ],
        },
      ];
    },
  },
  {
    id: 'two-pointers',
    chapter: 'arrays',
    chapterTitle: 'Arrays & Memory',
    route: '#/arrays/5',
    number: '05',
    title: 'Two Pointers (Sorted Pair Sum)',
    shortTitle: 'Two Pointers',
    category: 'Patterns',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    summary:
      'Use sorted monotonicity so opposing pointers L and R eliminate an entire row or column of pairs on every step.',
    mode: 'two-pointer',
    defaultParams: { ...DEFAULT_SANDBOX_PARAMS, twoPointerTarget: 24 },
    pseudocode: [
      'let left = 0, right = arr.length - 1;',
      'while (left < right) {',
      '  const sum = arr[left] + arr[right];',
      '  if (sum === target) return [left, right];',
      '  if (sum < target) left++;',
      '  else right--;',
      '}',
    ],
    buildFrames: (params) => {
      const arr = [2, 5, 8, 12, 16, 21, 27];
      const target = params.twoPointerTarget;
      const frames: SimulationFrame[] = [];
      let left = 0;
      let right = arr.length - 1;
      let ops = 0;

      frames.push({
        stepIndex: 0,
        headline: `Place L at start (0) and R at end (${right})`,
        explanation:
          'Because the array is sorted ascending, arr[left] + arr[right] gives us directional feedback: too small means move L right; too large means move R left.',
        formula: `target = ${target} · search space = [0 .. ${right}]`,
        activeCodeLine: 0,
        operationCount: 0,
        statusLabel: 'INITIALIZED',
        statusTone: 'azure',
        cells: arr.map((v, i) => ({
          index: i,
          value: v,
          status: i === left || i === right ? 'active' : 'idle',
        })),
        pointers: [
          { id: 'L', label: 'L', index: left, tone: 'azure', position: 'top' },
          { id: 'R', label: 'R', index: right, tone: 'amber', position: 'bottom' },
        ],
        variables: [
          { name: 'target', value: String(target) },
          { name: 'left', value: String(left), highlight: 'azure' },
          { name: 'right', value: String(right), highlight: 'amber' },
          { name: 'sum', value: '—' },
        ],
      });

      let matched = false;
      while (left < right) {
        const sum = arr[left] + arr[right];
        ops++;
        if (sum === target) {
          matched = true;
          frames.push({
            stepIndex: frames.length,
            headline: `Match: ${arr[left]} + ${arr[right]} = ${target}`,
            explanation: `arr[${left}] + arr[${right}] equals ${target}. Found the pair in ${ops} steps without nested loops!`,
            insight: 'Brute force checks up to n(n-1)/2 pairs; two pointers checks at most n - 1 pairs.',
            formula: `arr[${left}] (${arr[left]}) + arr[${right}] (${arr[right]}) = ${sum} === ${target}`,
            activeCodeLine: 3,
            operationCount: ops,
            statusLabel: 'PAIR FOUND',
            statusTone: 'emerald',
            cells: arr.map((v, i) => ({
              index: i,
              value: v,
              status: i === left || i === right ? 'match' : 'visited',
            })),
            pointers: [
              { id: 'L', label: `L=${left}`, index: left, tone: 'emerald', position: 'top' },
              { id: 'R', label: `R=${right}`, index: right, tone: 'emerald', position: 'bottom' },
            ],
            shiftArrows: [{ fromIndex: left, toIndex: right, label: `sum=${sum}`, tone: 'emerald' }],
            variables: [
              { name: 'left', value: String(left), highlight: 'emerald' },
              { name: 'right', value: String(right), highlight: 'emerald' },
              { name: 'sum', value: String(sum), highlight: 'emerald' },
              { name: 'steps', value: String(ops) },
            ],
          });
          break;
        }

        const moveLeft = sum < target;
        frames.push({
          stepIndex: frames.length,
          headline: moveLeft
            ? `${arr[left]} + ${arr[right]} = ${sum} < ${target} → advance L`
            : `${arr[left]} + ${arr[right]} = ${sum} > ${target} → retreat R`,
          explanation: moveLeft
            ? `Sum ${sum} is smaller than ${target}. Since arr[R] is already the largest remaining value, arr[${left}] cannot pair with anything ≤ R — move L to ${left + 1}.`
            : `Sum ${sum} exceeds ${target}. Since arr[L] is already the smallest remaining value, arr[${right}] cannot pair with anything ≥ L — move R to ${right - 1}.`,
          formula: `${arr[left]} + ${arr[right]} = ${sum} (${moveLeft ? 'left++' : 'right--'})`,
          activeCodeLine: moveLeft ? 4 : 5,
          operationCount: ops,
          statusLabel: moveLeft ? 'SUM TOO SMALL' : 'SUM TOO LARGE',
          statusTone: moveLeft ? 'azure' : 'amber',
          cells: arr.map((v, i) => ({
            index: i,
            value: v,
            status:
              i === left || i === right
                ? 'active'
                : i < left || i > right
                  ? 'visited'
                  : 'idle',
          })),
          pointers: [
            { id: 'L', label: `L=${left}`, index: left, tone: 'azure', position: 'top' },
            { id: 'R', label: `R=${right}`, index: right, tone: 'amber', position: 'bottom' },
          ],
          shiftArrows: [
            {
              fromIndex: left,
              toIndex: right,
              label: `${sum} ${moveLeft ? '<' : '>'} ${target}`,
              tone: moveLeft ? 'azure' : 'amber',
            },
          ],
          variables: [
            { name: 'left', value: String(left), highlight: moveLeft ? 'azure' : undefined },
            { name: 'right', value: String(right), highlight: !moveLeft ? 'amber' : undefined },
            { name: 'sum', value: String(sum), highlight: moveLeft ? 'azure' : 'amber' },
            { name: 'target', value: String(target) },
          ],
        });

        if (moveLeft) left++;
        else right--;
      }

      if (!matched) {
        frames.push({
          stepIndex: frames.length,
          headline: `Pointers met at index ${left} — no pair sums to ${target}`,
          explanation:
            'Once left >= right, every viable candidate pair has been ruled out in O(n) time and O(1) extra space.',
          formula: `left (${left}) >= right (${right}) → return []`,
          activeCodeLine: 6,
          operationCount: ops,
          statusLabel: 'NO PAIR FOUND',
          statusTone: 'coral',
          cells: arr.map((v, i) => ({ index: i, value: v, status: 'visited' })),
          variables: [
            { name: 'left', value: String(left) },
            { name: 'right', value: String(right) },
            { name: 'steps', value: String(ops) },
            { name: 'result', value: 'null', highlight: 'coral' },
          ],
        });
      }

      return frames;
    },
  },
  {
    id: 'sliding-window',
    chapter: 'arrays',
    chapterTitle: 'Arrays & Memory',
    route: '#/arrays/6',
    number: '06',
    title: 'Sliding Window (Max Subarray of Size k)',
    shortTitle: 'Sliding Window',
    category: 'Patterns',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    summary:
      'Reuse overlapping subarray work by subtracting the outgoing left element and adding the incoming right element.',
    mode: 'sliding-window',
    defaultParams: { ...DEFAULT_SANDBOX_PARAMS, windowSize: 3 },
    pseudocode: [
      'let winSum = sum(arr.slice(0, k));',
      'let maxSum = winSum;',
      'for (let r = k; r < arr.length; r++) {',
      '  winSum += arr[r] - arr[r - k];',
      '  maxSum = Math.max(maxSum, winSum);',
      '}',
      'return maxSum;',
    ],
    buildFrames: (params) => {
      const arr = [4, 2, 7, 1, 8, 5, 3];
      const k = Math.max(2, Math.min(4, params.windowSize));
      const frames: SimulationFrame[] = [];

      let winSum = arr.slice(0, k).reduce((a, b) => a + b, 0);
      let maxSum = winSum;
      let bestStart = 0;

      frames.push({
        stepIndex: 0,
        headline: `Seed initial window [0 .. ${k - 1}]`,
        explanation: `Compute the first window sum across k = ${k} elements once. Every subsequent shift will update this sum in O(1) without recounting the middle.`,
        formula: `winSum = ${arr.slice(0, k).join(' + ')} = ${winSum}`,
        activeCodeLine: 0,
        operationCount: k,
        statusLabel: 'INITIAL WINDOW',
        statusTone: 'azure',
        cells: arr.map((v, i) => ({
          index: i,
          value: v,
          status: i < k ? 'window' : 'idle',
        })),
        windowRange: { start: 0, end: k - 1, label: `sum = ${winSum}`, tone: 'azure' },
        variables: [
          { name: 'k', value: String(k) },
          { name: 'winSum', value: String(winSum), highlight: 'azure' },
          { name: 'maxSum', value: String(maxSum), highlight: 'emerald' },
          { name: 'window', value: `[0..${k - 1}]` },
        ],
      });

      let ops = k;
      for (let r = k; r < arr.length; r++) {
        const dropIdx = r - k;
        const start = dropIdx + 1;
        const dropped = arr[dropIdx];
        const added = arr[r];
        winSum = winSum - dropped + added;
        const improved = winSum > maxSum;
        if (improved) {
          maxSum = winSum;
          bestStart = start;
        }
        ops += 2;

        frames.push({
          stepIndex: frames.length,
          headline: `Slide to [${start} .. ${r}]: -${dropped} +${added} = ${winSum}`,
          explanation: `Drop arr[${dropIdx}] (${dropped}) from the left and absorb arr[${r}] (${added}) on the right. ${
            improved ? `New maximum sum found: ${maxSum}!` : `Current max remains ${maxSum}.`
          }`,
          insight: improved ? 'Only 2 arithmetic operations needed regardless of window size k.' : undefined,
          formula: `winSum = oldSum - ${dropped} + ${added} = ${winSum}`,
          activeCodeLine: improved ? 4 : 3,
          operationCount: ops,
          statusLabel: improved ? 'NEW MAX' : 'SLIDING O(1)',
          statusTone: improved ? 'emerald' : 'azure',
          cells: arr.map((v, i) => ({
            index: i,
            value: v,
            status:
              i === dropIdx
                ? 'dropped'
                : i === r
                  ? 'match'
                  : i >= start && i < r
                    ? 'window'
                    : 'idle',
          })),
          windowRange: {
            start,
            end: r,
            label: `sum = ${winSum}`,
            tone: improved ? 'emerald' : 'azure',
          },
          pointers: [
            { id: 'drop', label: `-${dropped}`, index: dropIdx, tone: 'coral', position: 'bottom' },
            { id: 'add', label: `+${added}`, index: r, tone: 'emerald', position: 'top' },
          ],
          variables: [
            { name: 'dropped', value: `-${dropped}`, highlight: 'coral' },
            { name: 'added', value: `+${added}`, highlight: 'emerald' },
            { name: 'winSum', value: String(winSum), highlight: 'azure' },
            { name: 'maxSum', value: String(maxSum), highlight: improved ? 'emerald' : undefined },
          ],
        });
      }

      frames.push({
        stepIndex: frames.length,
        headline: `Maximum window sum is ${maxSum} at [${bestStart} .. ${bestStart + k - 1}]`,
        explanation: `Completed in O(n) total operations instead of O(n × k) brute-force summation.`,
        formula: `maxSum = ${maxSum} · range = [${bestStart}..${bestStart + k - 1}]`,
        activeCodeLine: 6,
        operationCount: ops,
        statusLabel: 'COMPLETE',
        statusTone: 'emerald',
        cells: arr.map((v, i) => ({
          index: i,
          value: v,
          status: i >= bestStart && i <= bestStart + k - 1 ? 'match' : 'idle',
        })),
        windowRange: {
          start: bestStart,
          end: bestStart + k - 1,
          label: `best = ${maxSum}`,
          tone: 'emerald',
        },
        variables: [
          { name: 'maxSum', value: String(maxSum), highlight: 'emerald' },
          { name: 'bestWindow', value: `[${bestStart}..${bestStart + k - 1}]` },
          { name: 'k', value: String(k) },
          { name: 'complexity', value: 'O(n)', highlight: 'emerald' },
        ],
      });

      return frames;
    },
  },
  {
    id: 'prefix-sums',
    chapter: 'arrays',
    chapterTitle: 'Arrays & Memory',
    route: '#/arrays/7',
    number: '07',
    title: 'Prefix Sums & O(1) Range Queries',
    shortTitle: 'Prefix Sums',
    category: 'Precomputation',
    timeComplexity: 'O(n) build · O(1) query',
    spaceComplexity: 'O(n)',
    summary:
      'Precompute running totals once so any subarray sum query [L..R] resolves with a single subtraction.',
    mode: 'prefix-sum',
    defaultParams: { ...DEFAULT_SANDBOX_PARAMS, rangeLeft: 1, rangeRight: 4 },
    pseudocode: [
      'const prefix = new Array(arr.length + 1).fill(0);',
      'for (let i = 0; i < arr.length; i++) {',
      '  prefix[i + 1] = prefix[i] + arr[i];',
      '}',
      'function rangeSum(L, R) {',
      '  return prefix[R + 1] - prefix[L];',
      '}',
    ],
    buildFrames: (params) => {
      const arr = [3, 1, 4, 2, 5, 2];
      const L = Math.max(0, Math.min(arr.length - 1, params.rangeLeft));
      const R = Math.max(L, Math.min(arr.length - 1, params.rangeRight));
      const prefix: number[] = [0];
      for (const v of arr) prefix.push(prefix[prefix.length - 1] + v);

      const frames: SimulationFrame[] = [
        {
          stepIndex: 0,
          headline: 'Initialize prefix[0] = 0 sentinel',
          explanation:
            'Allocate prefix[] with length n + 1 and prefix[0] = 0. Keeping a leading zero eliminates edge cases when querying from index 0.',
          formula: 'prefix[i] = sum of arr[0 .. i-1]',
          activeCodeLine: 0,
          operationCount: 1,
          statusLabel: 'SENTINEL ZERO',
          statusTone: 'azure',
          cells: arr.map((v, i) => ({ index: i, value: v, status: 'idle' })),
          secondaryLabel: 'prefix[] running totals (length n + 1)',
          secondaryCells: prefix.map((_, i) => ({
            index: i,
            value: i === 0 ? 0 : '·',
            status: i === 0 ? 'match' : 'empty',
          })),
          variables: [
            { name: 'prefix[0]', value: '0', highlight: 'emerald' },
            { name: 'queryRange', value: `[${L}..${R}]` },
            { name: 'buildCost', value: 'O(n)' },
            { name: 'queryCost', value: 'O(1)' },
          ],
        },
      ];

      for (let i = 0; i < arr.length; i++) {
        frames.push({
          stepIndex: frames.length,
          headline: `Build prefix[${i + 1}] = ${prefix[i]} + ${arr[i]} = ${prefix[i + 1]}`,
          explanation: `Add arr[${i}] (${arr[i]}) to the running sum prefix[${i}] (${prefix[i]}) and store ${prefix[i + 1]} at prefix[${i + 1}].`,
          formula: `prefix[${i + 1}] = prefix[${i}] (${prefix[i]}) + arr[${i}] (${arr[i]}) = ${prefix[i + 1]}`,
          activeCodeLine: 2,
          operationCount: i + 1,
          statusLabel: 'BUILDING PREFIX',
          statusTone: 'amber',
          cells: arr.map((v, idx) => ({
            index: idx,
            value: v,
            status: idx === i ? 'active' : idx < i ? 'visited' : 'idle',
          })),
          secondaryLabel: 'prefix[] running totals (length n + 1)',
          secondaryCells: prefix.map((p, idx) => ({
            index: idx,
            value: idx <= i + 1 ? p : '·',
            status: idx === i + 1 ? 'copied' : idx <= i ? 'idle' : 'empty',
          })),
          variables: [
            { name: 'i', value: String(i) },
            { name: `arr[${i}]`, value: String(arr[i]), highlight: 'amber' },
            { name: `prefix[${i + 1}]`, value: String(prefix[i + 1]), highlight: 'azure' },
            { name: 'ops', value: String(i + 1) },
          ],
        });
      }

      const rangeTotal = prefix[R + 1] - prefix[L];
      frames.push({
        stepIndex: frames.length,
        headline: `Query sum(${L}..${R}) = prefix[${R + 1}] - prefix[${L}] = ${rangeTotal}`,
        explanation: `Subtract the sum before index ${L} (${prefix[L]}) from the sum through index ${R} (${prefix[R + 1]}). No loop needed!`,
        insight: 'Even across a 10-million-element array, any range sum query takes 1 subtraction.',
        formula: `prefix[${R + 1}] (${prefix[R + 1]}) - prefix[${L}] (${prefix[L]}) = ${rangeTotal}`,
        activeCodeLine: 5,
        operationCount: 1,
        statusLabel: 'O(1) RANGE QUERY',
        statusTone: 'emerald',
        cells: arr.map((v, idx) => ({
          index: idx,
          value: v,
          status: idx >= L && idx <= R ? 'match' : 'idle',
        })),
        windowRange: { start: L, end: R, label: `sum = ${rangeTotal}`, tone: 'emerald' },
        secondaryLabel: 'prefix[] lookup indices',
        secondaryCells: prefix.map((p, idx) => ({
          index: idx,
          value: p,
          status: idx === R + 1 ? 'match' : idx === L ? 'dropped' : 'idle',
        })),
        variables: [
          { name: `prefix[${R + 1}]`, value: String(prefix[R + 1]), highlight: 'emerald' },
          { name: `prefix[${L}]`, value: String(prefix[L]), highlight: 'coral' },
          { name: `sum[${L}..${R}]`, value: String(rangeTotal), highlight: 'emerald' },
          { name: 'queryOps', value: '1 (O(1))', highlight: 'emerald' },
        ],
      });

      return frames;
    },
  },
  {
    id: 'matrix-row-major',
    chapter: 'arrays',
    chapterTitle: 'Arrays & Memory',
    route: '#/arrays/8',
    number: '08',
    title: '2D Matrix Row-Major Layout',
    shortTitle: '2D Row-Major',
    category: 'Memory Mapping',
    timeComplexity: 'O(1)',
    spaceComplexity: 'O(r × c)',
    summary:
      'Computer RAM is 1-dimensional; 2D grids map row-by-row into contiguous linear memory using row × cols + col.',
    mode: 'matrix-2d',
    defaultParams: { ...DEFAULT_SANDBOX_PARAMS, matrixRow: 1, matrixCol: 2 },
    pseudocode: [
      'const rows = 3, cols = 4;',
      'const flatIndex = row * cols + col;',
      'const address = base + flatIndex * 4;',
      'return flatMemory[flatIndex];',
    ],
    buildFrames: (params) => {
      const grid = [
        [11, 12, 13, 14],
        [21, 22, 23, 24],
        [31, 32, 33, 34],
      ];
      const rows = 3;
      const cols = 4;
      const r = Math.max(0, Math.min(rows - 1, params.matrixRow));
      const c = Math.max(0, Math.min(cols - 1, params.matrixCol));
      const flatIndex = r * cols + c;
      const flat = grid.flat();
      const targetValue = grid[r][c];

      const makeFlatCells = (highlightMode: 'none' | 'row' | 'exact'): CellItem[] =>
        flat.map((v, i) => ({
          index: i,
          value: v,
          address: `0x${(0x2000 + i * 4).toString(16).toUpperCase()}`,
          status:
            highlightMode === 'exact' && i === flatIndex
              ? 'match'
              : highlightMode === 'row' && i >= r * cols && i < (r + 1) * cols
                ? 'active'
                : highlightMode === 'exact' && i >= r * cols && i < flatIndex
                  ? 'visited'
                  : 'idle',
        }));

      return [
        {
          stepIndex: 0,
          headline: 'Hardware memory is strictly 1D',
          explanation:
            'Although we draw a 3×4 table with rows and columns, RAM is a flat sequence of 12 addresses stored row after row (row-major order).',
          formula: `total slots = rows × cols = ${rows} × ${cols} = 12`,
          activeCodeLine: 0,
          operationCount: 1,
          statusLabel: 'ROW-MAJOR RAM',
          statusTone: 'azure',
          cells: makeFlatCells('none'),
          matrix: {
            rows,
            cols,
            values: grid,
            activeRow: r,
            activeCol: c,
            highlightedFlatIndex: flatIndex,
          },
          variables: [
            { name: 'rows × cols', value: '3 × 4' },
            { name: 'target', value: `(${r}, ${c})`, highlight: 'azure' },
            { name: 'flatIndex', value: '—' },
            { name: 'value', value: String(targetValue) },
          ],
        },
        {
          stepIndex: 1,
          headline: `Skip ${r} full row${r === 1 ? '' : 's'}: ${r} × ${cols} = ${r * cols}`,
          explanation: `Each complete row consumes ${cols} linear slots. Multiplying row (${r}) by cols (${cols}) jumps straight to the start of row ${r}.`,
          formula: `rowStart = ${r} × ${cols} = ${r * cols}`,
          activeCodeLine: 1,
          operationCount: 1,
          statusLabel: 'ROW STRIDE',
          statusTone: 'amber',
          cells: makeFlatCells('row'),
          matrix: {
            rows,
            cols,
            values: grid,
            activeRow: r,
            activeCol: c,
            highlightedFlatIndex: r * cols,
          },
          variables: [
            { name: 'row', value: String(r), highlight: 'amber' },
            { name: 'cols', value: String(cols) },
            { name: 'rowStart', value: String(r * cols), highlight: 'amber' },
            { name: 'colOffset', value: `+${c}` },
          ],
        },
        {
          stepIndex: 2,
          headline: `Add column ${c} → flat index ${flatIndex} (value ${targetValue})`,
          explanation: `Adding column offset ${c} lands directly on flatMemory[${flatIndex}] in O(1) time. Traversing row-by-row stays CPU cache-friendly!`,
          insight: 'Iterating by rows reads sequential RAM addresses; iterating column-first jumps by cols × 4 bytes each step.',
          formula: `flatIndex = (${r} × ${cols}) + ${c} = ${flatIndex} → ${targetValue}`,
          activeCodeLine: 3,
          operationCount: 1,
          statusLabel: 'O(1) MAPPED',
          statusTone: 'emerald',
          cells: makeFlatCells('exact'),
          matrix: {
            rows,
            cols,
            values: grid,
            activeRow: r,
            activeCol: c,
            highlightedFlatIndex: flatIndex,
          },
          variables: [
            { name: 'flatIndex', value: String(flatIndex), highlight: 'emerald' },
            { name: 'address', value: `0x${(0x2000 + flatIndex * 4).toString(16).toUpperCase()}`, highlight: 'emerald' },
            { name: `grid[${r}][${c}]`, value: String(targetValue), highlight: 'emerald' },
            { name: 'complexity', value: 'O(1)' },
          ],
        },
      ];
    },
  },
];
