import test from "node:test";
import assert from "node:assert/strict";
import { traceHashMapOperation } from "../hash-map-trace.mjs";

test("put adds a unique key or replaces its value", () => {
  const original = [["apple", 2], ["pear", 1]];
  const added = traceHashMapOperation(original, "put", { key: "kiwi", value: 3 });
  assert.deepEqual(added.entries, [["apple", 2], ["pear", 1], ["kiwi", 3]]);
  assert.equal(added.work, 1);
  const updated = traceHashMapOperation(original, "put", { key: "apple", value: 5 });
  assert.deepEqual(updated.entries, [["apple", 5], ["pear", 1]]);
  assert.deepEqual(original, [["apple", 2], ["pear", 1]]);
});

test("get and delete explain present and absent keys", () => {
  const source = [["apple", 2]];
  assert.equal(traceHashMapOperation(source, "get", { key: "apple" }).result, "apple contains 2.");
  assert.equal(traceHashMapOperation(source, "get", { key: "pear" }).result, "pear is not in the map.");
  assert.deepEqual(traceHashMapOperation(source, "delete", { key: "apple" }).entries, []);
  assert.deepEqual(traceHashMapOperation(source, "delete", { key: "pear" }).entries, source);
});

test("frequency makes a new map and traces every character", () => {
  const trace = traceHashMapOperation([["apple", 2]], "frequency", { text: "banana" });
  assert.deepEqual(trace.entries, [["b", 1], ["a", 3], ["n", 2]]);
  assert.equal(trace.work, 6);
  assert.equal(trace.frames.length, 8);
  assert.equal(trace.space, "O(k)");
});

test("bad keys and invalid values are rejected", () => {
  assert.throws(() => traceHashMapOperation([], "put", { key: "A", value: 1 }), /lowercase key/);
  assert.throws(() => traceHashMapOperation([], "put", { key: "a", value: NaN }), /numeric value/);
  assert.throws(() => traceHashMapOperation([], "frequency", { text: "A!" }), /lowercase letters/);
});
