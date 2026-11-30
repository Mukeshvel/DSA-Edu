// Fixed-window lesson data and deterministic animation states.
export const values = Object.freeze([4, 2, 7, 1, 8, 3, 6]);
export const windowSize = 3;

export function traceWindows(input, width) {
  if (!Array.isArray(input) || !input.length || !input.every(Number.isFinite)) throw new TypeError("Use a nonempty array of finite numbers.");
  if (!Number.isInteger(width) || width < 1 || width > input.length) throw new RangeError("Window width must be between 1 and the array length.");
  let sum = input.slice(0, width).reduce((total, value) => total + value, 0);
  let best = sum;
  let bestStart = 0;
  const result = [{ start: 0, sum, best, bestStart, leaving: null, entering: null }];
  for (let start = 1; start <= input.length - width; start++) {
    const leaving = input[start - 1];
    const entering = input[start + width - 1];
    sum = sum - leaving + entering;
    if (sum > best) { best = sum; bestStart = start; }
    result.push({ start, sum, best, bestStart, leaving, entering });
  }
  return result;
}

export const windows = traceWindows(values, windowSize);
export const pseudocode = [
  "best_run(a, k):",
  "    sum ← total of the first k items",
  "    best ← sum",
  "    for each step to the right:",
  "        sum ← sum − the item leaving",
  "        sum ← sum + the item entering",
  "        if sum > best: best ← sum",
  "    return best"
];

export const steps = [
  { title: "Best run of three", kind: "Problem", paragraphs: ["Which three neighboring values in this row have the largest total? The values must be next to each other.", "You could add every group of three from scratch. But neighboring groups share two values, so that repeats most of the work."], note: ["Picture it", "A window three cells wide, sliding along the row."], lines: [], window: -1 },
  { title: "The first window", kind: "Start", paragraphs: ["Place the window over the first three values and add them together.", "4 + 2 + 7 = 13. This is our first total, so 13 is also the best so far."], lines: [2, 3], window: 0 },
  { title: "Slide, don’t start over", kind: "Slide", paragraphs: ["Move the window one cell right. One value leaves on the left and one enters on the right. The two shared values are already counted.", "Keep the previous total, subtract the value leaving, and add the new one: 13 − 4 + 1 = 10."], note: ["Notice", "Only two operations, however wide the window is."], lines: [5, 6], window: 1 },
  { title: "Keep the best", kind: "Slide", paragraphs: ["Slide again: 10 − 2 + 8 = 16.", "16 beats the previous best of 13. Remember this window as the best so far."], lines: [7], window: 2 },
  { title: "To the end", kind: "Slide", paragraphs: ["Two more slides give totals of 12, then 17.", "The winning group is 8, 3, 6, with a total of 17."], lines: [4, 5, 6, 7], window: 4 },
  { title: "Why it is fast", kind: "Cost", paragraphs: ["Build the first total once. Then subtract and add for each slide: O(n) work across the row.", "Re-adding each group takes O(n × k). Keeping only the running sum, best, and indices needs O(1) extra space."], note: ["Elsewhere", "A window can also grow and shrink, for example when finding a stretch of text without repeated letters."], lines: [1, 2, 3, 4, 5, 6, 7, 8], window: 4 }
];

export function equation(index) {
  if (index < 0) return "";
  const item = windows[index];
  return index === 0 ? "4 + 2 + 7 = 13" : `${windows[index - 1].sum} − ${item.leaving} + ${item.entering} = ${item.sum}`;
}

// Slide 5 deliberately visits the penultimate window before the final one.
export function lessonTimeline(index) {
  if (!Number.isInteger(index) || index < 0 || index >= steps.length) throw new RangeError("Unknown lesson step.");
  return index === 4 ? [{ at: 0, window: 2 }, { at: 700, window: 3 }, { at: 1100, window: 3 }, { at: 1750, window: 4 }] : [{ at: 700, window: steps[index].window }];
}
