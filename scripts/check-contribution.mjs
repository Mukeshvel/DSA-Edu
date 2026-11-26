import { readFile } from "node:fs/promises";

const repository = process.env.GITHUB_REPOSITORY;
const token = process.env.GITHUB_TOKEN;
const pullNumber = process.env.GITHUB_PR_NUMBER;
const baseSha = process.env.GITHUB_BASE_SHA;
const headSha = process.env.GITHUB_HEAD_SHA;
const rawLimit = process.env.PROBLEM_LIMIT_PER_TOPIC;
const limit = /^\d+$/.test(rawLimit || "") ? Number(rawLimit) : 0;

function fail(message) {
  console.error("Contribution boundary: " + message);
  process.exit(1);
}

if (!repository || !token || !pullNumber || !baseSha || !headSha) fail("GitHub pull request metadata is unavailable.");
if (!Number.isSafeInteger(limit) || limit <= 0) fail("Set the positive Actions variable PROBLEM_LIMIT_PER_TOPIC before accepting problem contributions.");

async function api(route, allow404 = false) {
  const response = await fetch("https://api.github.com/repos/" + repository + "/" + route, {
    headers: { Accept: "application/vnd.github+json", Authorization: "Bearer " + token, "X-GitHub-Api-Version": "2022-11-28" }
  });
  const data = await response.json().catch(() => ({}));
  if (response.status === 404 && allow404) return null;
  if (!response.ok) fail("GitHub API returned " + response.status + " for " + route + ": " + (data.message || "unknown error"));
  return data;
}

async function paged(route) {
  const items = [];
  for (let page = 1; page <= 10; page += 1) {
    const result = await api(route + (route.includes("?") ? "&" : "?") + "per_page=100&page=" + page);
    if (!Array.isArray(result)) fail("Expected a paginated GitHub list from " + route + ".");
    items.push(...result);
    if (result.length < 100) return items;
  }
  fail("The GitHub list exceeded the supported paging limit.");
}

async function filesFor(number) {
  return paged("pulls/" + number + "/files");
}

const eventPath = process.env.GITHUB_EVENT_PATH;
const event = JSON.parse(await readFile(eventPath, "utf8"));
const pull = event.pull_request;
const changes = await filesFor(pullNumber);
if (!changes.length) fail("The pull request contains no files.");

const topics = JSON.parse(await readFile("content/topics.json", "utf8"));
const additions = [];
for (const file of changes) {
  const match = /^content\/problems\/([a-z0-9-]+)\/([a-z0-9-]+)\.json$/.exec(file.filename);
  if (!match) fail("Only new files under content/problems/<topic>/<slug>.json are allowed. Rejected: " + file.filename);
  if (file.status !== "added") fail("Problem content is append-only; existing entries cannot be changed, renamed, or removed: " + file.filename);
  additions.push({ topic: match[1], slug: match[2], filename: file.filename });
}
if (additions.length !== 1) fail("Submit exactly one new problem file per pull request.");

const added = additions[0];
const topic = topics.find(item => item.slug === added.topic && item.problemContributions === true);
if (!topic) fail("The topic is not enabled for problem contributions: " + added.topic);

const proposed = await api("contents/" + added.filename + "?ref=" + encodeURIComponent(headSha));
if (proposed.type !== "file" || proposed.encoding !== "base64" || typeof proposed.content !== "string" || proposed.size > 64_000) fail("The proposed problem must be a JSON file smaller than 64 KB.");
let problem;
try { problem = JSON.parse(Buffer.from(proposed.content, "base64").toString("utf8")); }
catch { fail("The new problem file is not valid JSON: " + added.filename); }

const expectedKeys = ["schemaVersion", "topic", "slug", "title", "url", "difficulty", "approach", "language", "solutionCode", "walkthrough"].sort();
if (Object.keys(problem).sort().join("|") !== expectedKeys.join("|")) fail("Problem JSON does not match schema version 1.");
if (problem.schemaVersion !== 1 || problem.topic !== added.topic || problem.slug !== added.slug) fail("Problem topic or slug does not match its file path.");
if (typeof problem.title !== "string" || problem.title.trim().length < 3 || problem.title.length > 100) fail("Problem title is invalid.");
if (!new Set(["Easy", "Medium", "Hard"]).has(problem.difficulty)) fail("Problem difficulty must be Easy, Medium, or Hard.");
if (typeof problem.url !== "string") fail("Problem URL is missing.");
let problemSlug;
try {
  const parsed = new URL(problem.url);
  if (parsed.protocol !== "https:" || parsed.hostname !== "leetcode.com" || parsed.search || parsed.hash || parsed.username || parsed.password || !/^\/problems\/[a-z0-9-]+\/?$/.test(parsed.pathname)) fail("Problem URL must be a canonical LeetCode problem URL.");
  problemSlug = parsed.pathname.split("/").filter(Boolean).at(-1);
} catch { fail("Problem URL is invalid."); }
if (problemSlug !== added.slug) fail("The file slug must match the LeetCode URL.");
if (typeof problem.approach !== "string" || problem.approach.trim().length < 30 || problem.approach.length > 1200) fail("Approach must contain 30 to 1,200 characters.");
if (!new Set(["JavaScript", "Python", "Java", "C++", "TypeScript"]).has(problem.language)) fail("Solution language is not supported.");
if (typeof problem.solutionCode !== "string" || problem.solutionCode.trim().length < 20 || problem.solutionCode.length > 20000) fail("Solution code is missing or too long.");
if (!Array.isArray(problem.walkthrough) || problem.walkthrough.length < 3 || problem.walkthrough.length > 12) fail("Walkthrough must contain 3 to 12 steps.");
for (const step of problem.walkthrough) {
  if (!step || Object.keys(step).sort().join("|") !== ["code", "explanation", "title"].sort().join("|")) fail("Each walkthrough step must contain title, explanation, and code fields.");
  if (typeof step.title !== "string" || step.title.trim().length < 2 || step.title.length > 90) fail("A walkthrough step title is invalid.");
  if (typeof step.explanation !== "string" || step.explanation.trim().length < 12 || step.explanation.length > 900) fail("A walkthrough step needs a clear explanation.");
  if (typeof step.code !== "string" || step.code.length > 4000) fail("A walkthrough code snapshot is invalid.");
}

const baseFiles = await api("contents/content/problems/" + added.topic + "?ref=" + encodeURIComponent(baseSha), true) || [];
const published = new Set(Array.isArray(baseFiles) ? baseFiles.filter(item => item.type === "file" && /^[a-z0-9-]+\.json$/.test(item.name)).map(item => item.path) : []);
const candidates = new Set();
const openPulls = await paged("pulls?state=open");
for (const openPull of openPulls) {
  const files = await filesFor(openPull.number);
  for (const file of files) {
    const prefix = "content/problems/" + added.topic + "/";
    if (file.status !== "removed" && file.filename.startsWith(prefix) && /^[a-z0-9-]+\.json$/.test(file.filename.slice(prefix.length)) && !published.has(file.filename)) candidates.add(file.filename);
  }
}
if (published.size + candidates.size > limit) fail("The owner-set limit of " + limit + " problems for " + topic.title + " would be exceeded by published and open submissions.");

console.log("Contribution accepted for review: one new " + topic.title + " problem entry. Quota: " + (published.size + candidates.size) + "/" + limit + ".");
