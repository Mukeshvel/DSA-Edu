import test from "node:test";
import assert from "node:assert/strict";
import { traceArrayOperation } from "../array-trace.mjs";

test("access and update touch only the chosen slot", () => {
  const source = [18, 42, 7];
  const access = traceArrayOperation(source, "access", { index: 2 });
  assert.equal(access.result, "Index 2 contains 7.");
  assert.equal(access.work, 1);
  assert.deepEqual(access.values, source);
  const update = traceArrayOperation(source, "update", { index: 1, value: 24 });
  assert.deepEqual(update.values, [18, 24, 7]);
  assert.deepEqual(source, [18, 42, 7]);
  assert.equal(update.frames.at(-1).code, "array[index] = value");
});

test("insertion and deletion expose each physical shift", () => {
  const insert = traceArrayOperation([1, 2, 3], "insert", { index: 1, value: 9 });
  assert.deepEqual(insert.values, [1, 9, 2, 3]);
  assert.equal(insert.work, 2);
  assert.deepEqual(insert.frames[1].values, [1, 2, 3, null]);
  assert.deepEqual(insert.frames[2].values, [1, 2, 3, 3]);
  const remove = traceArrayOperation([1, 2, 3, 4], "delete", { index: 1 });
  assert.deepEqual(remove.values, [1, 3, 4]);
  assert.equal(remove.work, 2);
  assert.equal(remove.frames.at(-1).code, "length -= 1");
});

test("search stops at the first match, and traversal visits all items", () => {
  const found = traceArrayOperation([4, 5, 4], "search", { value: 4 });
  assert.equal(found.work, 1);
  assert.deepEqual(found.highlights, [0]);
  const missing = traceArrayOperation([4, 5], "search", { value: 9 });
  assert.equal(missing.work, 2);
  assert.equal(missing.frames.at(-1).code, "return -1");
  const traverse = traceArrayOperation([4, 5], "traverse");
  assert.equal(traverse.work, 2);
  assert.match(traverse.result, /total is 9/);
});

test("empty arrays and invalid input produce clear behavior", () => {
  assert.equal(traceArrayOperation([], "traverse").work, 0);
  assert.equal(traceArrayOperation([], "search", { value: 1 }).work, 0);
  assert.deepEqual(traceArrayOperation([], "insert", { index: 0, value: 3 }).values, [3]);
  assert.throws(() => traceArrayOperation([], "access", { index: 0 }), /empty/);
  assert.throws(() => traceArrayOperation([1], "insert", { index: 2, value: 3 }), /index from 0 to 1/);
  assert.throws(() => traceArrayOperation([1], "update", { index: 0, value: NaN }), /valid number/);
});
