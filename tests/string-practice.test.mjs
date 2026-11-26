import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";
import handler from "../api/problem-submissions.js";

function response() { return { setHeader() {}, end(body) { this.body = JSON.parse(body); } }; }

test("Strings problems are published while submissions remain closed without a limit", async () => {
  const oldLimit = process.env.PROBLEM_LIMIT_PER_TOPIC;
  const oldToken = process.env.GITHUB_TOKEN;
  delete process.env.PROBLEM_LIMIT_PER_TOPIC; delete process.env.GITHUB_TOKEN;
  try {
    const get = response();
    await handler({ method: "GET", url: "/api/problem-submissions?topic=strings", headers: {} }, get);
    assert.equal(get.statusCode, 200);
    assert.equal(get.body.publishedCount, 2);
    assert.equal(get.body.accepting, false);
    assert.deepEqual(get.body.problems.map(problem => problem.slug).sort(), ["length-of-last-word", "longest-common-prefix"]);
    const post = response();
    await handler({ method: "POST", url: "/api/problem-submissions?topic=strings", headers: {} }, post);
    assert.equal(post.statusCode, 503);
  } finally {
    if (oldLimit === undefined) delete process.env.PROBLEM_LIMIT_PER_TOPIC; else process.env.PROBLEM_LIMIT_PER_TOPIC = oldLimit;
    if (oldToken === undefined) delete process.env.GITHUB_TOKEN; else process.env.GITHUB_TOKEN = oldToken;
  }
});

test("both Strings solutions handle examples and boundary cases", async () => {
  const last = JSON.parse(await readFile(new URL("../content/problems/strings/length-of-last-word.json", import.meta.url), "utf8"));
  const prefix = JSON.parse(await readFile(new URL("../content/problems/strings/longest-common-prefix.json", import.meta.url), "utf8"));
  assert.equal(last.walkthrough.length, 4);
  assert.equal(prefix.walkthrough.length, 4);
  const lengthOfLastWord = runInNewContext(`${last.solutionCode}\nlengthOfLastWord;`);
  const longestCommonPrefix = runInNewContext(`${prefix.solutionCode}\nlongestCommonPrefix;`);
  assert.equal(lengthOfLastWord("Hello World"), 5);
  assert.equal(lengthOfLastWord("   fly me   to   the moon  "), 4);
  assert.equal(lengthOfLastWord("a "), 1);
  assert.equal(longestCommonPrefix(["flower", "flow", "flight"]), "fl");
  assert.equal(longestCommonPrefix(["dog", "racecar", "car"]), "");
  assert.equal(longestCommonPrefix([""]), "");
});
