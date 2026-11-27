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
      "An array reserves a row of equal-size cells. Each cell has an index, starting at zero, so a value has a predictable place.",
      "This example has seven cells. Five hold values and two are free. Watch those free cells as we read, insert, and remove."
    ],
    noteLabel: "PICTURE IT", note: "Seven lockers in one row, each with a number on the door.",
    values: [7, 12, 19, 25, 31, null, null], active: [], movement: null,
    diagramLabel: "5 values · 2 free cells", codeLines: [], cost: null
  },
  {
    slug: "read", label: "Jump straight there", category: "READ",
    title: "Jump straight there",
    paragraphs: [
      "The computer knows the start of the row and the width of one cell. It computes the address of index 3 and reads 25 there.",
      "Cells 0, 1, and 2 do not need to be visited. A known index takes one read even when the array is much longer."
    ],
    noteLabel: "COST", note: "One address calculation and one read: O(1) time.",
    values: [7, 12, 19, 25, 31, null, null], active: [3], movement: null,
    diagramLabel: "a[3] → 25", codeLines: [1, 2], cost: "read"
  },
  {
    slug: "insert", label: "Insert in the middle", category: "INSERT",
    title: "Insert in the middle",
    paragraphs: [
      "To insert 15 at index 2, the values 19, 25, and 31 move one cell to the right. Moving from the end first prevents a value from being overwritten.",
      "Only after the gap exists can 15 enter cell 2. More values after the insertion point mean more shifts."
    ],
    noteLabel: "COST", note: "Three shifts in this row; up to n shifts in general: O(n) time.",
    values: [7, 12, 15, 19, 25, 31, null], active: [2, 3, 4, 5], movement: "right",
    diagramLabel: "3 shifts → 15 enters", codeLines: [4, 5, 6, 7], cost: "insert"
  },
  {
    slug: "remove", label: "Remove from the middle", category: "REMOVE",
    title: "Remove from the middle",
    paragraphs: [
      "Remove 12 at index 1. The values 15, 19, 25, and 31 slide left so the array has no hole in the middle.",
      "The last occupied cell becomes free. Removing near the front can move almost every remaining value."
    ],
    noteLabel: "COST", note: "Four values slide here; the worst case is O(n) time.",
    values: [7, 15, 19, 25, 31, null, null], active: [1, 2, 3, 4], movement: "left",
    diagramLabel: "remove 12 · shift left", codeLines: [9, 10, 11], cost: "remove"
  },
  {
    slug: "append", label: "Add at the end", category: "APPEND",
    title: "Add at the end",
    paragraphs: [
      "Adding 40 at the end uses index 5, the first free cell. Every earlier value stays where it is.",
      "When capacity is available, appending is one write. A growable array may occasionally need to allocate and copy, which is why its average cost is described as amortized O(1)."
    ],
    noteLabel: "COST", note: "One write while there is room: O(1) for this append.",
    values: [7, 15, 19, 25, 31, 40, null], active: [5], movement: null,
    diagramLabel: "a[5] ← 40", codeLines: [13, 14], cost: "append"
  },
  {
    slug: "full", label: "When it is full", category: "CAPACITY",
    title: "When it is full",
    paragraphs: [
      "Adding 52 fills index 6. The fixed row cannot grow into neighboring memory that may belong to something else.",
      "A dynamic array handles growth by reserving a larger row and copying values across. That copy costs O(n) when it happens."
    ],
    noteLabel: "RULE OF THUMB", note: "Use indexed arrays for fast reads; expect movement for middle edits and occasional copies when growing.",
    values: [7, 15, 19, 25, 31, 40, 52], active: [6], movement: null,
    diagramLabel: "7 / 7 cells full", codeLines: [13, 14], cost: "append"
  }
];
