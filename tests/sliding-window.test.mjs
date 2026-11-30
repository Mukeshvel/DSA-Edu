import test from "node:test";
import assert from "node:assert/strict";
import { values, windows, traceWindows, equation, lessonTimeline, steps } from "../sliding-window.mjs";

test("sliding window sums and best positions follow every entering and leaving value", () => {
  assert.deepEqual(windows.map(item => item.sum), [13, 10, 16, 12, 17]);
  assert.deepEqual(windows.map(item => item.best), [13, 13, 16, 16, 17]);
  assert.deepEqual(windows.map(item => item.bestStart), [0, 0, 2, 2, 4]);
  windows.forEach(item => assert.equal(item.sum, values.slice(item.start, item.start + 3).reduce((a, b) => a + b, 0)));
  assert.equal(equation(3), "16 − 7 + 3 = 12");
  assert.equal(equation(4), "12 − 1 + 6 = 17");
});

test("window trace handles negatives, ties, and boundary widths", () => {
  assert.equal(traceWindows([-8, -2, -5], 2).at(-1).best, -7);
  assert.equal(traceWindows([2, 2, 2], 2).at(-1).bestStart, 0);
  assert.deepEqual(traceWindows([3, -1], 1).map(item => item.sum), [3, -1]);
  assert.equal(traceWindows([3, -1], 2).length, 1);
  for (const width of [0, 4, 1.5]) assert.throws(() => traceWindows([1, 2, 3], width), RangeError);
  assert.throws(() => traceWindows([1, Infinity], 1), TypeError);
});

test("slide five includes both remaining windows and a pause before the winner", () => {
  const frames = lessonTimeline(4);
  assert.deepEqual(frames.map(frame => frame.window), [2, 3, 3, 4]);
  assert.ok(frames[2].at > frames[1].at);
  assert.equal(steps[5].window, 4);
  assert.throws(() => lessonTimeline(-1), RangeError);
});
