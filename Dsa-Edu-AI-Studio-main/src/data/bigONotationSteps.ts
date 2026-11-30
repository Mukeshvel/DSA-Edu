export interface BigOStepSpec {
  step: number;
  route: string;
  shortLabel: string;
  badgeTag: string;
  headline: string;
  paragraphs: { text: string; boldPart?: string; afterBold?: string }[];
  ruleTitle: string;
  ruleBody: string;
  activeTier: 'input-2' | 'input-4' | 'input-8' | 'O(1)' | 'O(log n)' | 'O(n)' | 'O(n²)';
  pseudocode: string[];
  highlightCodeLine: number;
  stepsTaken: {
    key: 'O(1)' | 'O(log n)' | 'O(n)' | 'O(n²)';
    label: string;
    sublabel: string;
    count: number;
  }[];
}

export const BIG_O_NOTATION_STEPS: BigOStepSpec[] = [
  {
    step: 1,
    route: '#/big-o/1',
    shortLabel: 'Start input',
    badgeTag: 'INPUT SIZE',
    headline: 'Start with a tiny input: n = 2',
    paragraphs: [
      {
        text: 'Before measuring an algorithm, we define ',
        boldPart: 'n',
        afterBold: ' — the number of items it receives.',
      },
      {
        text: 'At n = 2, almost any approach finishes immediately. To see an algorithm’s true shape, we watch what happens as n grows.',
      },
    ],
    ruleTitle: 'RULE OF THUMB',
    ruleBody: 'Always ask: how do step counts react when n doubles, not just for n = 2?',
    activeTier: 'input-2',
    pseudocode: [
      'let n = items.length;  // n = 2',
      'process(items);',
    ],
    highlightCodeLine: 0,
    stepsTaken: [
      { key: 'O(1)', label: 'O(1)', sublabel: 'constant', count: 1 },
    ],
  },
  {
    step: 2,
    route: '#/big-o/2',
    shortLabel: 'Double it',
    badgeTag: 'SCALING ×2',
    headline: 'Double the input: n = 4',
    paragraphs: [
      {
        text: 'Doubling n from 2 to ',
        boldPart: '4 items',
        afterBold: ' reveals the first split between algorithms.',
      },
      {
        text: 'Some operations still take 1 step, while loops begin stretching proportionally with the input.',
      },
    ],
    ruleTitle: 'RULE OF THUMB',
    ruleBody: 'Watch the gap between constant, logarithmic, and linear work as n grows.',
    activeTier: 'input-4',
    pseudocode: [
      'let n = items.length;  // n = 4',
      'for (let i = 0; i < n; i++) step();',
    ],
    highlightCodeLine: 1,
    stepsTaken: [
      { key: 'O(1)', label: 'O(1)', sublabel: 'constant', count: 1 },
      { key: 'O(log n)', label: 'O(log n)', sublabel: 'logarithmic', count: 2 },
      { key: 'O(n)', label: 'O(n)', sublabel: 'linear', count: 4 },
    ],
  },
  {
    step: 3,
    route: '#/big-o/3',
    shortLabel: 'Double it again',
    badgeTag: 'BENCHMARK n=8',
    headline: 'Double it again: n = 8',
    paragraphs: [
      {
        text: 'With ',
        boldPart: '8 items',
        afterBold: ', our benchmark size is large enough to compare all four core complexity tiers side-by-side.',
      },
      {
        text: 'Next, we will step through O(1), O(log n), O(n), and O(n²) on this exact same n = 8 input.',
      },
    ],
    ruleTitle: 'RULE OF THUMB',
    ruleBody: 'Comparing different algorithms on the same input size n makes scaling crystal clear.',
    activeTier: 'input-8',
    pseudocode: [
      'const items = [a0, a1, ..., a7]; // n = 8',
      '// Compare 4 strategies on n = 8',
    ],
    highlightCodeLine: 0,
    stepsTaken: [
      { key: 'O(1)', label: 'O(1)', sublabel: 'constant', count: 1 },
      { key: 'O(log n)', label: 'O(log n)', sublabel: 'logarithmic', count: 3 },
      { key: 'O(n)', label: 'O(n)', sublabel: 'linear', count: 8 },
      { key: 'O(n²)', label: 'O(n²)', sublabel: 'quadratic', count: 64 },
    ],
  },
  {
    step: 4,
    route: '#/big-o/4',
    shortLabel: 'O(1): constant',
    badgeTag: 'CONSTANT',
    headline: 'O(1): constant',
    paragraphs: [
      {
        text: 'One direct jump. Whether n is 8 or 8 million, reading a single slot takes ',
        boldPart: '1 step',
        afterBold: '.',
      },
      {
        text: 'Array indexing by offset and hash table lookups belong here — they never loop over the input.',
      },
    ],
    ruleTitle: 'RULE OF THUMB',
    ruleBody: 'No loops or recursion depending on n usually means O(1) constant time.',
    activeTier: 'O(1)',
    pseudocode: [
      'function getFirst(a):',
      '  return a[0]   // 1 step, always',
    ],
    highlightCodeLine: 1,
    stepsTaken: [
      { key: 'O(1)', label: 'O(1)', sublabel: 'constant', count: 1 },
      { key: 'O(log n)', label: 'O(log n)', sublabel: 'logarithmic', count: 3 },
      { key: 'O(n)', label: 'O(n)', sublabel: 'linear', count: 8 },
      { key: 'O(n²)', label: 'O(n²)', sublabel: 'quadratic', count: 64 },
    ],
  },
  {
    step: 5,
    route: '#/big-o/5',
    shortLabel: 'O(log n): logarithmic',
    badgeTag: 'LOGARITHMIC',
    headline: 'O(log n): logarithmic',
    paragraphs: [
      {
        text: 'Each step cuts the remaining work in half. For 8 items, binary search needs at most ',
        boldPart: '3 steps',
        afterBold: '.',
      },
      {
        text: 'Double n to 16 and it only adds one more step. Even a billion items finish in ~30 checks.',
      },
    ],
    ruleTitle: 'RULE OF THUMB',
    ruleBody: 'Whenever an algorithm halves the problem size each iteration, expect O(log n).',
    activeTier: 'O(log n)',
    pseudocode: [
      'search(a, x):',
      '  repeat: look at the middle, keep one',
      '  half',
    ],
    highlightCodeLine: 1,
    stepsTaken: [
      { key: 'O(1)', label: 'O(1)', sublabel: 'constant', count: 1 },
      { key: 'O(log n)', label: 'O(log n)', sublabel: 'logarithmic', count: 3 },
      { key: 'O(n)', label: 'O(n)', sublabel: 'linear', count: 8 },
      { key: 'O(n²)', label: 'O(n²)', sublabel: 'quadratic', count: 64 },
    ],
  },
  {
    step: 6,
    route: '#/big-o/6',
    shortLabel: 'O(n): linear',
    badgeTag: 'LINEAR',
    headline: 'O(n): linear',
    paragraphs: [
      {
        text: 'Touch every item once from start to finish. For 8 items, that takes ',
        boldPart: '8 steps',
        afterBold: '.',
      },
      {
        text: 'Double the input and the work doubles cleanly. A single pass is often the best possible bound when you must read all data.',
      },
    ],
    ruleTitle: 'RULE OF THUMB',
    ruleBody: 'A single loop over all n elements scales linearly: O(n).',
    activeTier: 'O(n)',
    pseudocode: [
      'contains(a, x):',
      '  for each item in a:',
      '    if item == x: return true',
    ],
    highlightCodeLine: 1,
    stepsTaken: [
      { key: 'O(1)', label: 'O(1)', sublabel: 'constant', count: 1 },
      { key: 'O(log n)', label: 'O(log n)', sublabel: 'logarithmic', count: 3 },
      { key: 'O(n)', label: 'O(n)', sublabel: 'linear', count: 8 },
      { key: 'O(n²)', label: 'O(n²)', sublabel: 'quadratic', count: 64 },
    ],
  },
  {
    step: 7,
    route: '#/big-o/7',
    shortLabel: 'O(n²): quadratic',
    badgeTag: 'QUADRATIC',
    headline: 'O(n²): quadratic',
    paragraphs: [
      {
        text: 'Every item is compared with every other: a loop inside a loop. Twice the input, ',
        boldPart: 'four times',
        afterBold: ' the work.',
      },
      {
        text: 'Fine for 8 items. For a million it is a trillion steps, and it is usually the first thing worth fixing.',
      },
    ],
    ruleTitle: 'RULE OF THUMB',
    ruleBody: 'Much of this course is turning an O(n²) idea into O(n) or O(n log n).',
    activeTier: 'O(n²)',
    pseudocode: [
      'search(a, x):',
      '  repeat: look at the middle, keep one',
      '  half',
    ],
    highlightCodeLine: 1,
    stepsTaken: [
      { key: 'O(1)', label: 'O(1)', sublabel: 'constant', count: 1 },
      { key: 'O(log n)', label: 'O(log n)', sublabel: 'logarithmic', count: 3 },
      { key: 'O(n)', label: 'O(n)', sublabel: 'linear', count: 8 },
      { key: 'O(n²)', label: 'O(n²)', sublabel: 'quadratic', count: 64 },
    ],
  },
];
