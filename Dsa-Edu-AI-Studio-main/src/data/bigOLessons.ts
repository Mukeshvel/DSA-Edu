import { ArrayLesson, CellStatus, SimulationFrame } from '../types/lesson';
import { DEFAULT_SANDBOX_PARAMS } from './arrayLessons';

export const BIG_O_LESSONS: ArrayLesson[] = [
  {
    id: 'big-o-intro',
    chapter: 'big-o',
    chapterTitle: 'Big-O Notation',
    route: '#/big-o/1',
    number: '01',
    title: 'Growth Rate vs. Hardware Speed',
    shortTitle: 'Why Big-O Matters',
    category: 'Foundations',
    timeComplexity: 'O(n) vs O(n²)',
    spaceComplexity: 'O(1)',
    summary:
      'Big-O measures how operations scale with input size n, independent of CPU clock speed or programming language.',
    mode: 'big-o-intro',
    defaultParams: { ...DEFAULT_SANDBOX_PARAMS, inputSizeN: 32 },
    pseudocode: [
      '// Algorithm A: Single pass O(n)',
      'for (let i = 0; i < n; i++) work();',
      '',
      '// Algorithm B: Nested pairs O(n²)',
      'for (let i = 0; i < n; i++)',
      '  for (let j = 0; j < n; j++) work();',
    ],
    buildFrames: (params) => {
      const n = Math.max(4, Math.min(64, params.inputSizeN));
      const fastCpuOps = n * n;
      const slowCpuOps = n;
      return [
        {
          stepIndex: 0,
          headline: 'Small inputs hide slow algorithms',
          explanation:
            'When n = 4, an O(n²) algorithm does 16 steps and an O(n) algorithm does 4 steps. A fast machine makes both feel instantaneous.',
          formula: 'n = 4 → O(n) = 4 ops · O(n²) = 16 ops',
          activeCodeLine: 1,
          operationCount: 4,
          statusLabel: 'SMALL INPUT (n=4)',
          statusTone: 'emerald',
          cells: [],
          bigOBars: [
            { label: 'Linear O(n)', sublabel: '1× baseline CPU', value: 4, maxValue: 400, tone: 'emerald', unit: 'ops' },
            { label: 'Quadratic O(n²)', sublabel: '10× faster CPU', value: 16, maxValue: 400, tone: 'azure', unit: 'ops' },
          ],
          variables: [
            { name: 'n', value: '4' },
            { name: 'O(n)', value: '4 ops', highlight: 'emerald' },
            { name: 'O(n²)', value: '16 ops' },
            { name: 'winner', value: 'tie (ms)' },
          ],
        },
        {
          stepIndex: 1,
          headline: `Scale input to n = ${n}`,
          explanation: `At n = ${n}, linear time grows to ${slowCpuOps} operations, while quadratic time explodes to ${fastCpuOps.toLocaleString()} operations—even a 10× faster CPU falls behind.`,
          insight: 'Hardware gives a constant multiplier; Big-O governs the shape of the curve.',
          formula: `n = ${n} → O(n) = ${slowCpuOps} · O(n²) = ${fastCpuOps.toLocaleString()}`,
          activeCodeLine: 5,
          operationCount: fastCpuOps,
          statusLabel: 'SCALING CROSSOVER',
          statusTone: 'amber',
          cells: [],
          bigOBars: [
            {
              label: 'Linear O(n)',
              sublabel: '1× baseline CPU',
              value: slowCpuOps,
              maxValue: Math.max(100, fastCpuOps),
              tone: 'emerald',
              unit: 'ops',
            },
            {
              label: 'Quadratic O(n²)',
              sublabel: '10× faster CPU',
              value: fastCpuOps,
              maxValue: Math.max(100, fastCpuOps),
              tone: 'coral',
              unit: 'ops',
            },
          ],
          variables: [
            { name: 'n', value: String(n), highlight: 'amber' },
            { name: 'O(n)', value: `${slowCpuOps} ops`, highlight: 'emerald' },
            { name: 'O(n²)', value: `${fastCpuOps.toLocaleString()} ops`, highlight: 'coral' },
            { name: 'ratio', value: `${n}× slower` },
          ],
        },
        {
          stepIndex: 2,
          headline: 'At n = 1,000, the gap becomes 1,000×',
          explanation:
            'Big-O strips away hardware differences and focuses solely on how step count reacts as n approaches infinity.',
          formula: '1,000² = 1,000,000 ops vs. 1,000 ops',
          activeCodeLine: 5,
          operationCount: 1000000,
          statusLabel: 'ASYMPTOTIC RULE',
          statusTone: 'coral',
          cells: [],
          bigOBars: [
            { label: 'Linear O(n)', sublabel: 'n = 1,000', value: 1000, maxValue: 1000000, tone: 'emerald', unit: 'ops' },
            { label: 'Quadratic O(n²)', sublabel: 'n = 1,000', value: 1000000, maxValue: 1000000, tone: 'coral', unit: 'ops' },
          ],
          variables: [
            { name: 'n', value: '1,000' },
            { name: 'O(n)', value: '1,000 ops', highlight: 'emerald' },
            { name: 'O(n²)', value: '1,000,000 ops', highlight: 'coral' },
            { name: 'speedup', value: '1,000×' },
          ],
        },
      ];
    },
  },
  {
    id: 'big-o-constant',
    chapter: 'big-o',
    chapterTitle: 'Big-O Notation',
    route: '#/big-o/2',
    number: '02',
    title: 'Constant Time — O(1)',
    shortTitle: 'O(1) Constant Time',
    category: 'Complexity Classes',
    timeComplexity: 'O(1)',
    spaceComplexity: 'O(1)',
    summary:
      'An O(1) operation executes the same fixed number of instructions whether the dataset holds 4 items or 4 million.',
    mode: 'big-o-constant',
    defaultParams: { ...DEFAULT_SANDBOX_PARAMS, inputSizeN: 8, targetIndex: 4 },
    pseudocode: [
      'function getMiddleOrFirst(arr, idx) {',
      '  // Direct offset lookup: 1 step',
      '  const value = arr[idx];',
      '  return value;',
      '}',
    ],
    buildFrames: (params) => {
      const count = Math.max(4, Math.min(8, Math.round(params.inputSizeN / 4) * 2 || 8));
      const idx = Math.max(0, Math.min(count - 1, params.targetIndex));
      const values = Array.from({ length: count }, (_, i) => (i + 1) * 10);

      return [
        {
          stepIndex: 0,
          headline: `Dataset size n = ${count} elements`,
          explanation:
            'Notice that even if we double or triple the number of elements in memory, direct indexing only ever touches one slot.',
          formula: `n = ${count} · ops = 1`,
          activeCodeLine: 0,
          operationCount: 0,
          statusLabel: 'CONSTANT WORK',
          statusTone: 'azure',
          cells: values.map((v, i) => ({ index: i, value: v, status: 'idle' })),
          variables: [
            { name: 'n', value: String(count) },
            { name: 'targetIdx', value: String(idx) },
            { name: 'ops', value: '0' },
            { name: 'class', value: 'O(1)', highlight: 'emerald' },
          ],
        },
        {
          stepIndex: 1,
          headline: `Jump directly to arr[${idx}] in 1 step`,
          explanation: `No loop runs. Computing the target address resolves arr[${idx}] = ${values[idx]} in constant O(1) time.`,
          insight: 'Fixed arithmetic, variable assignments, push/pop at the end, and hash lookups are all O(1).',
          formula: `arr[${idx}] → ${values[idx]} (1 operation)`,
          activeCodeLine: 2,
          operationCount: 1,
          statusLabel: 'O(1) RESOLVED',
          statusTone: 'emerald',
          cells: values.map((v, i) => ({
            index: i,
            value: v,
            status: i === idx ? 'match' : 'idle',
          })),
          pointers: [{ id: 'direct', label: `1 step → ${values[idx]}`, index: idx, tone: 'emerald', position: 'top' }],
          variables: [
            { name: 'n', value: String(count) },
            { name: `arr[${idx}]`, value: String(values[idx]), highlight: 'emerald' },
            { name: 'ops', value: '1', highlight: 'emerald' },
            { name: 'class', value: 'O(1)', highlight: 'emerald' },
          ],
        },
      ];
    },
  },
  {
    id: 'big-o-log',
    chapter: 'big-o',
    chapterTitle: 'Big-O Notation',
    route: '#/big-o/3',
    number: '03',
    title: 'Logarithmic Time — O(log n)',
    shortTitle: 'O(log n) Halving',
    category: 'Complexity Classes',
    timeComplexity: 'O(log n)',
    spaceComplexity: 'O(1)',
    summary:
      'Algorithms that discard half of the remaining search space on every step scale logarithmically—doubling n adds just 1 extra step.',
    mode: 'big-o-log',
    defaultParams: { ...DEFAULT_SANDBOX_PARAMS, targetValue: 41 },
    pseudocode: [
      'let low = 0, high = arr.length - 1;',
      'while (low <= high) {',
      '  const mid = Math.floor((low + high) / 2);',
      '  if (arr[mid] === target) return mid;',
      '  if (arr[mid] < target) low = mid + 1;',
      '  else high = mid - 1;',
      '}',
    ],
    buildFrames: (): SimulationFrame[] => {
      const arr = [4, 9, 15, 22, 28, 35, 41, 52];
      const target = 41;
      const steps = [
        { low: 0, high: 7, mid: 3, msg: 'Check middle index 3 (22 < 41) → discard left half [0..3]' },
        { low: 4, high: 7, mid: 5, msg: 'Check middle index 5 (35 < 41) → discard left half [4..5]' },
        { low: 6, high: 7, mid: 6, msg: 'Check middle index 6 (41 === 41) → Match in 3 steps!' },
      ];

      return [
        {
          stepIndex: 0,
          headline: `Search 8 sorted items for ${target}`,
          explanation:
            'Binary search starts with all 8 candidates active. Each comparison cuts the active search window in half.',
          formula: 'candidates = 8 · max steps = log₂(8) = 3',
          activeCodeLine: 0,
          operationCount: 0,
          statusLabel: '8 CANDIDATES',
          statusTone: 'azure',
          cells: arr.map((v, i) => ({ index: i, value: v, status: 'window' as CellStatus })),
          windowRange: { start: 0, end: 7, label: '8 active', tone: 'azure' },
          variables: [
            { name: 'target', value: String(target) },
            { name: 'remaining', value: '8' },
            { name: 'steps', value: '0' },
            { name: 'maxLogN', value: 'log₂(8) = 3' },
          ],
        },
        ...steps.map((s, idx): SimulationFrame => {
          const isMatch = arr[s.mid] === target;
          const tone: 'emerald' | 'amber' = isMatch ? 'emerald' : 'amber';
          return {
            stepIndex: idx + 1,
            headline: s.msg,
            explanation: isMatch
              ? `Found ${target} at index ${s.mid}. Out of 8 elements, we inspected only 3—and even for 1,000,000 elements, we need at most 20 checks!`
              : `arr[${s.mid}] = ${arr[s.mid]} is smaller than ${target}, so everything to its left is impossible. Eliminate ${s.mid - s.low + 1} items at once.`,
            insight: isMatch ? 'Doubling input size n only adds +1 step to O(log n).' : undefined,
            formula: `active range [${s.low}..${s.high}] · mid = ${s.mid}`,
            activeCodeLine: isMatch ? 3 : 4,
            operationCount: idx + 1,
            statusLabel: isMatch ? 'FOUND IN 3 STEPS' : `HALVED (${s.high - s.low + 1} LEFT)`,
            statusTone: tone,
            cells: arr.map((v, i): { index: number; value: number; status: CellStatus } => ({
              index: i,
              value: v,
              status:
                i === s.mid
                  ? isMatch
                    ? 'match'
                    : 'active'
                  : i >= s.low && i <= s.high
                    ? 'window'
                    : 'visited',
            })),
            windowRange: {
              start: s.low,
              end: s.high,
              label: isMatch ? `found @ ${s.mid}` : `${s.high - s.low + 1} left`,
              tone,
            },
            pointers: [
              {
                id: 'mid',
                label: `mid=${s.mid}`,
                index: s.mid,
                tone,
                position: 'top',
              },
            ],
            variables: [
              { name: 'low..high', value: `[${s.low}..${s.high}]` },
              { name: 'mid', value: String(s.mid), highlight: tone },
              { name: `arr[${s.mid}]`, value: String(arr[s.mid]) },
              { name: 'steps', value: String(idx + 1), highlight: 'azure' },
            ],
          };
        }),
      ];
    },
  },
  {
    id: 'big-o-linear',
    chapter: 'big-o',
    chapterTitle: 'Big-O Notation',
    route: '#/big-o/4',
    number: '04',
    title: 'Linear Time — O(n)',
    shortTitle: 'O(n) Linear Growth',
    category: 'Complexity Classes',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    summary:
      'When work touches each element a constant number of times, total operations grow in direct 1:1 proportion to n.',
    mode: 'big-o-linear',
    defaultParams: DEFAULT_SANDBOX_PARAMS,
    pseudocode: [
      'let max = -Infinity;',
      'for (let i = 0; i < arr.length; i++) {',
      '  if (arr[i] > max) max = arr[i];',
      '}',
      'return max;',
    ],
    buildFrames: () => {
      const arr = [14, 52, 29, 78, 41, 63];
      let maxVal = -Infinity;
      return arr.map((val, i) => {
        if (val > maxVal) maxVal = val;
        const isLast = i === arr.length - 1;
        return {
          stepIndex: i,
          headline: `Step ${i + 1}: Inspect arr[${i}] = ${val} (running max = ${maxVal})`,
          explanation: isLast
            ? `Visited all ${arr.length} items exactly once. Doubling the array doubles the loop iterations: O(n).`
            : `Every element must be checked at least once because the true maximum could sit at the very last slot.`,
          formula: `iterations = ${i + 1} / ${arr.length} · max = ${maxVal}`,
          activeCodeLine: 2,
          operationCount: i + 1,
          statusLabel: isLast ? 'O(n) COMPLETE' : 'LINEAR SCAN',
          statusTone: isLast ? 'emerald' : 'azure',
          cells: arr.map((v, idx) => ({
            index: idx,
            value: v,
            status: idx === i ? (isLast ? 'match' : 'active') : idx < i ? 'visited' : 'idle',
          })),
          pointers: [{ id: 'scan', label: `i = ${i}`, index: i, tone: isLast ? 'emerald' : 'azure', position: 'top' }],
          variables: [
            { name: 'i', value: String(i) },
            { name: `arr[${i}]`, value: String(val) },
            { name: 'max', value: String(maxVal), highlight: 'emerald' },
            { name: 'ops', value: `${i + 1} / ${arr.length}`, highlight: 'azure' },
          ],
        };
      });
    },
  },
  {
    id: 'big-o-quadratic',
    chapter: 'big-o',
    chapterTitle: 'Big-O Notation',
    route: '#/big-o/5',
    number: '05',
    title: 'Quadratic Time — O(n²)',
    shortTitle: 'O(n²) Nested Loops',
    category: 'Complexity Classes',
    timeComplexity: 'O(n²)',
    spaceComplexity: 'O(1)',
    summary:
      'Nested loops that pair every element with every other element form an n × n grid of work—doubling n quadruples runtime.',
    mode: 'big-o-quadratic',
    defaultParams: { ...DEFAULT_SANDBOX_PARAMS, inputSizeN: 4 },
    pseudocode: [
      'for (let i = 0; i < n; i++) {',
      '  for (let j = 0; j < n; j++) {',
      '    compare(arr[i], arr[j]);',
      '  }',
      '}',
    ],
    buildFrames: (params) => {
      const size = Math.max(3, Math.min(5, params.inputSizeN > 5 ? 4 : params.inputSizeN));
      const total = size * size;
      const checkpoints = [
        { r: 0, c: 0, filled: 1, headline: 'Outer i = 0, Inner j = 0 (first pair)' },
        { r: 0, c: size - 1, filled: size, headline: `Finished row 0 (${size} operations already)` },
        { r: 1, c: size - 1, filled: size * 2, headline: `Finished row 1 (${size * 2} / ${total} operations)` },
        {
          r: size - 1,
          c: size - 1,
          filled: total,
          headline: `All ${size} × ${size} = ${total} pairs checked`,
        },
      ];

      return checkpoints.map((cp, idx) => ({
        stepIndex: idx,
        headline: cp.headline,
        explanation:
          idx === checkpoints.length - 1
            ? `Each of the ${size} outer iterations triggers ${size} inner steps, filling the entire ${size}×${size} matrix (${total} total operations).`
            : `For every step of i, the inner loop sweeps across all ${size} columns of j.`,
        insight: idx === checkpoints.length - 1 ? `Doubling n from ${size} to ${size * 2} multiplies work by 4× (${total * 4} ops).` : undefined,
        formula: `operations = ${size} × ${size} = ${total} (O(n²))`,
        activeCodeLine: 2,
        operationCount: cp.filled,
        statusLabel: idx === checkpoints.length - 1 ? 'N×N FILLED' : 'NESTED SWEEP',
        statusTone: idx === checkpoints.length - 1 ? 'coral' : 'amber',
        cells: [],
        bigOGrid: {
          size,
          activeRow: cp.r,
          activeCol: cp.c,
          filledCount: cp.filled,
        },
        variables: [
          { name: 'n', value: String(size) },
          { name: '(i, j)', value: `(${cp.r}, ${cp.c})`, highlight: 'amber' },
          { name: 'opsDone', value: `${cp.filled} / ${total}`, highlight: 'coral' },
          { name: 'class', value: 'O(n²)' },
        ],
      }));
    },
  },
  {
    id: 'big-o-simplify',
    chapter: 'big-o',
    chapterTitle: 'Big-O Notation',
    route: '#/big-o/6',
    number: '06',
    title: 'Drop Constants & Lower Terms',
    shortTitle: 'Simplifying Big-O',
    category: 'Asymptotic Rules',
    timeComplexity: 'O(n²)',
    spaceComplexity: 'O(1)',
    summary:
      'In Big-O notation, O(3n² + 50n + 100) simplifies to O(n²) because the fastest-growing term dwarfs everything else at scale.',
    mode: 'big-o-simplify',
    defaultParams: DEFAULT_SANDBOX_PARAMS,
    pseudocode: [
      '// Total operations: 3n² + 50n + 100',
      'initSetup(100);          // +100 (constant)',
      'for (i = 0; i < 50*n; )  // +50n (linear)',
      'for (i..n) for (j..n)    // +3n² (quadratic)',
      '// Result: drop 3, 50n, 100 → O(n²)',
    ],
    buildFrames: () => {
      const stages = [
        {
          n: 4,
          headline: 'At n = 4, constants & linear terms look huge',
          explanation:
            'At tiny n = 4, the constant 100 and linear 50n = 200 actually outweigh 3n² = 48. Small inputs can mislead!',
          tone: 'azure' as const,
          label: 'TINY n = 4',
        },
        {
          n: 30,
          headline: 'At n = 30, quadratic 3n² overtakes the rest',
          explanation:
            'Now 3n² = 2,700 surpasses 50n (1,500) and 100 combined. The dominant term begins dictating total runtime.',
          tone: 'amber' as const,
          label: 'CROSSOVER n = 30',
        },
        {
          n: 200,
          headline: 'At n = 200, 3n² is 92% of all work → O(n²)',
          explanation:
            '3n² = 120,000 while 50n = 10,000 and 100 is negligible (<0.1%). That is why Big-O drops constants and lower-order terms.',
          tone: 'emerald' as const,
          label: 'SIMPLIFIED → O(n²)',
        },
      ];

      return stages.map((st, idx) => {
        const dom = 3 * st.n * st.n;
        const lin = 50 * st.n;
        const con = 100;
        const total = dom + lin + con;
        return {
          stepIndex: idx,
          headline: st.headline,
          explanation: st.explanation,
          insight:
            idx === 2
              ? 'Always keep only the single highest-order term and strip its leading coefficient.'
              : undefined,
          formula: `3(${st.n})² + 50(${st.n}) + 100 = ${total.toLocaleString()} ops`,
          activeCodeLine: idx === 2 ? 4 : idx + 1,
          operationCount: total,
          statusLabel: st.label,
          statusTone: st.tone,
          cells: [],
          bigOSimplify: {
            n: st.n,
            dominant: dom,
            linear: lin,
            constant: con,
            expression: '3n² + 50n + 100',
            simplified: 'O(n²)',
          },
          variables: [
            { name: 'n', value: String(st.n) },
            { name: '3n² share', value: `${Math.round((dom / total) * 100)}%`, highlight: 'coral' },
            { name: '50n share', value: `${Math.round((lin / total) * 100)}%`, highlight: 'amber' },
            { name: '100 share', value: `${((con / total) * 100).toFixed(1)}%` },
          ],
        };
      });
    },
  },
  {
    id: 'big-o-landscape',
    chapter: 'big-o',
    chapterTitle: 'Big-O Notation',
    route: '#/big-o/7',
    number: '07',
    title: 'Big-O Growth Landscape & Space Trade-Offs',
    shortTitle: 'Complexity Landscape',
    category: 'Master Summary',
    timeComplexity: 'O(1) → O(2ⁿ)',
    spaceComplexity: 'Time ↔ Space',
    summary:
      'Compare all canonical complexity curves side-by-side and see how trading extra O(n) memory unlocks faster O(n) or O(1) runtimes.',
    mode: 'big-o-landscape',
    defaultParams: { ...DEFAULT_SANDBOX_PARAMS, inputSizeN: 16, selectedCurve: 'all' },
    pseudocode: [
      '// 1. Optimal:    O(1), O(log n)',
      '// 2. Scalable:   O(n), O(n log n)',
      '// 3. Expensive:  O(n²)',
      '// 4. Intractable: O(2ⁿ)',
      '',
      '// Trade-off: Cache in Set/Map → O(n) space',
      '// lowers O(n²) pair scan down to O(n) time.',
    ],
    buildFrames: (params) => {
      const n = Math.max(4, Math.min(32, params.inputSizeN));
      const logN = Math.max(1, Math.round(Math.log2(n)));
      const nLogN = n * logN;
      const nSq = n * n;
      const expN = n <= 12 ? Math.pow(2, n) : Math.pow(2, 12);

      return [
        {
          stepIndex: 0,
          headline: 'The 6 canonical Big-O growth tiers',
          explanation:
            'Every algorithm falls into a recognizable scaling curve. Optimal tiers O(1) and O(log n) stay near the bottom axis even as input size n climbs.',
          insight: 'Drag the Input Size (n) slider or click any curve legend to isolate and inspect exact operation counts.',
          formula: `At n = ${n}: O(1)=1 · O(log n)=${logN} · O(n)=${n} · O(n log n)=${nLogN}`,
          activeCodeLine: 0,
          operationCount: n,
          statusLabel: 'OPTIMAL & SCALABLE',
          statusTone: 'emerald',
          cells: [],
          bigOCurves: {
            activeClass: params.selectedCurve,
            cursorN: n,
            showZones: true,
          },
          variables: [
            { name: 'n', value: String(n), highlight: 'azure' },
            { name: 'O(1) / O(log n)', value: `1 / ${logN}`, highlight: 'emerald' },
            { name: 'O(n) / O(n log n)', value: `${n} / ${nLogN}`, highlight: 'azure' },
            { name: 'O(n²)', value: nSq.toLocaleString(), highlight: 'amber' },
          ],
        },
        {
          stepIndex: 1,
          headline: 'Where quadratic O(n²) and exponential O(2ⁿ) diverge',
          explanation:
            'Once n passes ~16, O(2ⁿ) shoots vertically off the chart (2¹⁶ = 65,536) and O(n²) climbs steeply. Avoiding nested brute-force loops is the #1 optimization goal.',
          formula: `n = ${n} → O(n²) = ${nSq.toLocaleString()} · O(2^${Math.min(n, 16)}) = ${Math.pow(2, Math.min(n, 16)).toLocaleString()}`,
          activeCodeLine: 3,
          operationCount: nSq,
          statusLabel: 'EXPONENTIAL CLIFF',
          statusTone: 'coral',
          cells: [],
          bigOCurves: {
            activeClass: params.selectedCurve === 'all' ? 'O(n²)' : params.selectedCurve,
            cursorN: n,
            showZones: true,
          },
          variables: [
            { name: 'n', value: String(n) },
            { name: 'O(n log n)', value: nLogN.toLocaleString(), highlight: 'azure' },
            { name: 'O(n²)', value: nSq.toLocaleString(), highlight: 'amber' },
            { name: 'O(2ⁿ) @ 12', value: expN.toLocaleString(), highlight: 'coral' },
          ],
        },
        {
          stepIndex: 2,
          headline: 'Space vs. Time Trade-Off: Buy speed with memory',
          explanation:
            'Example (Two-Sum): Nested loops take O(n²) time and O(1) space. Storing seen numbers in a hash map uses O(n) extra space, slashing time down to O(n)!',
          insight: 'Prefix sums, hash tables, and memoization all trade O(n) space to eliminate repeated O(n) work.',
          formula: 'Brute Force: O(n²) time / O(1) space  ⇄  Hash Map: O(n) time / O(n) space',
          activeCodeLine: 6,
          operationCount: n,
          statusLabel: 'TIME ↔ SPACE TRADE-OFF',
          statusTone: 'azure',
          cells: [],
          bigOCurves: {
            activeClass: params.selectedCurve,
            cursorN: n,
            showZones: true,
            tradeoffComparison: {
              labelA: 'Nested Loops',
              timeA: nSq,
              spaceA: 1,
              timeLabelA: `O(n²) = ${nSq} ops`,
              spaceLabelA: 'O(1) = 1 slot',
              labelB: 'Hash / Prefix Cache',
              timeB: n,
              spaceB: n,
              timeLabelB: `O(n) = ${n} ops`,
              spaceLabelB: `O(n) = ${n} slots`,
            },
          },
          variables: [
            { name: 'Brute Time', value: `${nSq} ops`, highlight: 'coral' },
            { name: 'Brute Space', value: 'O(1)', highlight: 'emerald' },
            { name: 'Cached Time', value: `${n} ops`, highlight: 'emerald' },
            { name: 'Cached Space', value: `${n} slots`, highlight: 'amber' },
          ],
        },
      ];
    },
  },
];
