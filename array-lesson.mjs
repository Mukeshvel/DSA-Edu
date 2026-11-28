// Original, reviewable teaching content for the six-step visual Arrays lesson.
export const arrayLessonCode = [
  "read(i):",
  "  return a[i]",
  "",
  "insert(i, x):",
  "  for each item from the last down to i:",
  "    move it one cell right",
  "  a[i] ← x",
  "",
  "remove(i):",
  "  for each item after i, from left to right:",
  "    move it one cell left",
  "",
  "append(x):",
  "  put x in the first free cell"
];

export const arrayLessonCosts = [
  { id: "read", label: "Read a[i]", value: "O(1)" },
  { id: "insert", label: "Insert in the middle", value: "O(n)" },
  { id: "remove", label: "Remove from the middle", value: "O(n)" },
  { id: "append", label: "Add at the end", value: "O(1)" }
];

export const arrayLessonSteps = [
  {
    slug: "row", label: "Cells in a row", category: "CONCEPT",
    title: "Cells in a row",
    paragraphs: [
      "An array is one row of equal-size cells, numbered from zero. Its values sit together, in order, with no gaps.",
      "This row has room for seven values. Five cells are occupied and two are free."
    ],
    noteLabel: "PICTURE IT", note: "Think of seven numbered lockers in one row.",
    values: [7, 12, 19, 25, 31, null, null], active: [], movement: null,
    diagramLabel: "5 values · 2 free cells", codeLines: [], cost: null
  },
  {
    slug: "read", label: "Jump straight there", category: "READ",
    title: "Jump straight there",
    paragraphs: [
      "Every cell has the same width. From the row's starting address, the computer can calculate exactly where index 3 is.",
      "It reads 25 there directly. It never has to visit cells 0, 1, or 2 along the way."
    ],
    noteLabel: "COST", note: "One direct read takes O(1) time, even in a longer array.",
    values: [7, 12, 19, 25, 31, null, null], active: [3], movement: null,
    diagramLabel: "a[3] → 25", codeLines: [1, 2], cost: "read"
  },
  {
    slug: "insert", label: "Insert in the middle", category: "INSERT",
    title: "Insert in the middle",
    paragraphs: [
      "To put 15 at index 2, move 31, 25, and 19 one cell right, starting at the end so none is overwritten.",
      "Then place 15 in the new gap."
    ],
    noteLabel: "COST", note: "The farther from the end, the more cells move: O(n).",
    values: [7, 12, 15, 19, 25, 31, null], active: [2, 3, 4, 5], movement: "right",
    diagramLabel: "3 shifts → 15 enters", codeLines: [4, 5, 6, 7], cost: "insert"
  },
  {
    slug: "remove", label: "Remove from the middle", category: "REMOVE",
    title: "Remove from the middle",
    paragraphs: [
      "Removing 12 leaves a hole at index 1. The row cannot keep a gap between its values.",
      "So 15, 19, 25, and 31 each move one cell left. The last occupied cell becomes free."
    ],
    noteLabel: "COST", note: "Four values move here; removal can take O(n) time.",
    values: [7, 15, 19, 25, 31, null, null], active: [1, 2, 3, 4], movement: "left",
    diagramLabel: "remove 12 · shift left", codeLines: [9, 10, 11], cost: "remove"
  },
  {
    slug: "append", label: "Add at the end", category: "APPEND",
    title: "Add at the end",
    paragraphs: [
      "The first free cell is index 5. Put 40 there and every earlier value stays in place.",
      "With spare capacity, this append takes one write."
    ],
    noteLabel: "COST", note: "Appending into a free cell takes O(1) time.",
    values: [7, 15, 19, 25, 31, 40, null], active: [5], movement: null,
    diagramLabel: "a[5] ← 40", codeLines: [13, 14], cost: "append"
  },
  {
    slug: "full", label: "When it is full", category: "CAPACITY",
    title: "When it is full",
    paragraphs: [
      "Add 52 at index 6 and every cell is occupied. This fixed row cannot extend into memory that belongs to something else.",
      "To hold more, reserve a larger row and copy the values across. A dynamic array does this for you."
    ],
    noteLabel: "RULE OF THUMB", note: "Use arrays for fast indexed reads; expect work when editing the middle.",
    values: [7, 15, 19, 25, 31, 40, 52], active: [6], movement: null,
    diagramLabel: "7 / 7 cells full", codeLines: [13, 14], cost: "append"
  }
];
