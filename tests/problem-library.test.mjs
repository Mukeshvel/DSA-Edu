import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";
import handler from "../api/problem-submissions.js";

function response() {
  return {
    headers: {},
    setHeader(name, value) { this.headers[name] = value; },
    end(value) { this.body = JSON.parse(value); }
  };
}

test("the public API lists Arrays practice and keeps submissions closed without an owner limit", async () => {
  const previousLimit = process.env.PROBLEM_LIMIT_PER_TOPIC;
  const previousToken = process.env.GITHUB_TOKEN;
  delete process.env.PROBLEM_LIMIT_PER_TOPIC;
  delete process.env.GITHUB_TOKEN;
  try {
    const get = response();
    await handler({ method: "GET", url: "/api/problem-submissions?topic=arrays", headers: {} }, get);
    assert.equal(get.statusCode, 200);
    assert.equal(get.body.publishedCount, 2);
    assert.equal(get.body.accepting, false);
    assert.equal(get.body.availability, "not_configured");
    assert.deepEqual(get.body.problems.map(problem => problem.slug).sort(), ["best-time-to-buy-and-sell-stock", "running-sum-of-1d-array"]);
    const post = response();
    await handler({ method: "POST", url: "/api/problem-submissions?topic=arrays", headers: {} }, post);
    assert.equal(post.statusCode, 503);
    assert.equal(post.body.error, "submissions_not_configured");
  } finally {
    if (previousLimit === undefined) delete process.env.PROBLEM_LIMIT_PER_TOPIC; else process.env.PROBLEM_LIMIT_PER_TOPIC = previousLimit;
    if (previousToken === undefined) delete process.env.GITHUB_TOKEN; else process.env.GITHUB_TOKEN = previousToken;
  }
});

test("the published JavaScript solutions solve their sample and edge cases", async () => {
  const folder = new URL("../content/problems/arrays/", import.meta.url);
  const sum = JSON.parse(await readFile(new URL("running-sum-of-1d-array.json", folder), "utf8"));
  const stock = JSON.parse(await readFile(new URL("best-time-to-buy-and-sell-stock.json", folder), "utf8"));
  assert.ok(sum.walkthrough.length >= 3 && stock.walkthrough.length >= 3);
  const runningSum = runInNewContext(`${sum.solutionCode}\nrunningSum;`);
  const maxProfit = runInNewContext(`${stock.solutionCode}\nmaxProfit;`);
  assert.deepEqual(Array.from(runningSum([1, 2, 3, 4])), [1, 3, 6, 10]);
  assert.deepEqual(Array.from(runningSum([-2, 3, 0])), [-2, 1, 1]);
  assert.equal(maxProfit([7, 1, 5, 3, 6, 4]), 5);
  assert.equal(maxProfit([7, 6, 4, 3, 1]), 0);
});
