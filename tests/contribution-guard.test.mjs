import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const mock = new URL("./fixtures/mock-github.mjs", import.meta.url).href;
const event = fileURLToPath(new URL("./fixtures/pr-event.json", import.meta.url));

function check(scenario, limit) {
  return spawnSync(process.execPath, ["--import", mock, "scripts/check-contribution.mjs"], {
    cwd: root,
    encoding: "utf8",
    env: { ...process.env, GITHUB_REPOSITORY: "Mukeshvel/DSA-Edu", GITHUB_TOKEN: "test-only", GITHUB_PR_NUMBER: "17", GITHUB_BASE_SHA: "base", GITHUB_HEAD_SHA: "head", GITHUB_EVENT_PATH: event, PROBLEM_LIMIT_PER_TOPIC: limit, MOCK_SCENARIO: scenario }
  });
}

test("the required check accepts exactly one valid new problem within quota", () => {
  const result = check("valid", "3");
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /Contribution accepted for review/);
});

test("the required check rejects application code in a pull request", () => {
  const result = check("out-of-scope", "3");
  assert.equal(result.status, 1);
  assert.match(result.stderr, /Only new files under content\/problems/);
});

test("the required check fails closed when pending plus published reaches the owner cap", () => {
  const result = check("valid", "2");
  assert.equal(result.status, 1);
  assert.match(result.stderr, /limit of 2 problems/);
});

test("the required check fails closed without an owner-chosen cap", () => {
  const result = check("valid", "");
  assert.equal(result.status, 1);
  assert.match(result.stderr, /Set the positive Actions variable/);
});
