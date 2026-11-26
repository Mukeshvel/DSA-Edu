import test from "node:test";
import assert from "node:assert/strict";
import { traceStringOperation } from "../string-trace.mjs";

test("string access and search show the exact checked indices", () => {
  const access = traceStringOperation("banana", "access", { index: 2 });
  assert.equal(access.result, 'Index 2 contains "n".');
  assert.equal(access.work, 1);
  const found = traceStringOperation("banana", "find", { target: "a" });
  assert.equal(found.work, 2);
  assert.deepEqual(found.frames[2].active, [1]);
  const missing = traceStringOperation("banana", "find", { target: "z" });
  assert.equal(missing.work, 6);
  assert.match(missing.result, /not found/);
});

test("reverse builds a new value and palindrome stops at a mismatch", () => {
  const reversed = traceStringOperation("cat", "reverse");
  assert.equal(reversed.frames.at(-2).output, "tac");
  assert.match(reversed.result, /"tac"/);
  assert.equal(reversed.space, "O(n)");
  const yes = traceStringOperation("level", "palindrome");
  assert.equal(yes.work, 2);
  assert.match(yes.result, /same forwards/);
  const no = traceStringOperation("lamp", "palindrome");
  assert.equal(no.work, 1);
  assert.match(no.result, /not a palindrome/);
});

test("the lab rejects unsupported symbols and invalid positions", () => {
  assert.throws(() => traceStringOperation("", "access", { index: 0 }), /1 to 24/);
  assert.throws(() => traceStringOperation("abc", "access", { index: 3 }), /index from 0 to 2/);
  assert.throws(() => traceStringOperation("abc", "find", { target: "aa" }), /exactly one/);
  assert.throws(() => traceStringOperation("a🙂", "reverse"), /English letters or spaces/);
});
