import { randomBytes } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const TOPICS_FILE = path.join(ROOT, "content", "topics.json");
const MAX_BODY_BYTES = 64_000;
const MAX_STEPS = 12;
const API_VERSION = "2022-11-28";

function reply(res, status, value) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(value));
}

function configuredLimit() {
  const value = process.env.PROBLEM_LIMIT_PER_TOPIC;
  if (!value || !/^\d+$/.test(value)) return null;
  const limit = Number(value);
  return Number.isSafeInteger(limit) && limit > 0 ? limit : null;
}

async function readTopics() {
  return JSON.parse(await fs.readFile(TOPICS_FILE, "utf8"));
}

async function readRequest(req) {
  if (req.body && typeof req.body === "object") {
    if (Buffer.byteLength(JSON.stringify(req.body)) > MAX_BODY_BYTES) throw Object.assign(new Error("Request is too large."), { status: 413 });
    return req.body;
  }
  let raw = "";
  for await (const chunk of req) {
    raw += chunk.toString();
    if (Buffer.byteLength(raw) > MAX_BODY_BYTES) throw Object.assign(new Error("Request is too large."), { status: 413 });
  }
  try { return JSON.parse(raw || "{}"); }
  catch { throw Object.assign(new Error("Send a valid JSON request."), { status: 400 }); }
}

function cleanText(value, min, max) {
  return typeof value === "string" && value.trim().length >= min && value.length <= max && !/[<>]/.test(value);
}

function validCode(value, min, max) {
  return typeof value === "string" && value.trim().length >= min && value.length <= max;
}

function validateProblem(body, allowedTopic) {
  if (!body || typeof body !== "object" || Array.isArray(body)) return "Send a problem object.";
  if (body.website) return "Submission rejected.";
  if (body.topic !== allowedTopic.slug) return "This topic is not open for problem contributions.";
  if (!cleanText(body.title, 3, 100)) return "Add a title between 3 and 100 characters.";
  if (!cleanText(body.approach, 30, 1200)) return "Add an explanation of at least 30 characters.";
  if (!validCode(body.solutionCode, 20, 20000)) return "Add a complete solution (20,000 characters maximum).";
  if (!new Set(["Easy", "Medium", "Hard"]).has(body.difficulty)) return "Choose Easy, Medium, or Hard.";
  if (!new Set(["JavaScript", "Python", "Java", "C++", "TypeScript"]).has(body.language)) return "Choose a supported solution language.";

  let problemUrl;
  try { problemUrl = new URL(body.url); }
  catch { return "Enter a valid LeetCode problem URL."; }
  if (problemUrl.protocol !== "https:" || problemUrl.hostname !== "leetcode.com" || problemUrl.search || problemUrl.hash || problemUrl.username || problemUrl.password || !/^\/problems\/[a-z0-9-]+\/?$/.test(problemUrl.pathname)) {
    return "Use a link in the form https://leetcode.com/problems/problem-name/.";
  }
  if (!Array.isArray(body.walkthrough) || body.walkthrough.length < 3 || body.walkthrough.length > MAX_STEPS) return "Add 3 to 12 walkthrough steps.";
  for (let i = 0; i < body.walkthrough.length; i += 1) {
    const step = body.walkthrough[i];
    if (!step || !cleanText(step.title, 2, 90) || !cleanText(step.explanation, 12, 900) || (step.code && (!validCode(step.code, 1, 4000)))) {
      return "Each walkthrough step needs a short title and an explanation of at least 12 characters.";
    }
  }

  const unknownKeys = Object.keys(body).filter(key => !["topic", "title", "url", "difficulty", "approach", "language", "solutionCode", "walkthrough", "website"].includes(key));
  if (unknownKeys.length) return "The submission contains unsupported fields.";
  return null;
}

function repositorySettings() {
  const repository = process.env.GITHUB_REPOSITORY || "";
  const token = process.env.GITHUB_TOKEN || "";
  const branch = process.env.GITHUB_DEFAULT_BRANCH || "main";
  const limit = configuredLimit();
  const validRepo = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repository);
  return { repository, token, branch, limit, ready: validRepo && Boolean(token) && Boolean(limit) };
}

async function github(settings, route, options = {}) {
  const response = await fetch("https://api.github.com/repos/" + settings.repository + "/" + route, {
    method: options.method || "GET",
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: "Bearer " + settings.token,
      "X-GitHub-Api-Version": API_VERSION,
      "Content-Type": "application/json",
      "User-Agent": "AlgoLab-problem-contributions"
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
    signal: AbortSignal.timeout(15_000)
  });
  const data = await response.json().catch(() => ({}));
  if (response.status === 404 && options.allow404) return null;
  if (!response.ok) throw Object.assign(new Error(data.message || "GitHub request failed."), { status: response.status });
  return data;
}

async function publishedPaths(settings, topic) {
  const folder = "content/problems/" + topic;
  const data = await github(settings, "contents/" + folder + "?ref=" + encodeURIComponent(settings.branch), { allow404: true });
  if (!Array.isArray(data)) return new Set();
  return new Set(data.filter(item => item.type === "file" && /^[a-z0-9-]+\.json$/.test(item.name)).map(item => item.path));
}

async function pagedGithub(settings, route) {
  const items = [];
  for (let page = 1; page <= 10; page += 1) {
    const result = await github(settings, route + (route.includes("?") ? "&" : "?") + "per_page=100&page=" + page);
    if (!Array.isArray(result)) throw new Error("GitHub returned an invalid list.");
    items.push(...result);
    if (result.length < 100) return items;
  }
  throw new Error("The open review list is too large to validate safely.");
}

async function pendingProblemPaths(settings, topic) {
  const pullRequests = await pagedGithub(settings, "pulls?state=open");
  const folder = "content/problems/" + topic + "/";
  const paths = new Set();
  for (const pull of pullRequests) {
    const files = await pagedGithub(settings, "pulls/" + pull.number + "/files");
    for (const file of files) {
      if (file.status !== "removed" && file.filename.startsWith(folder) && /^[a-z0-9-]+\.json$/.test(path.posix.basename(file.filename))) paths.add(file.filename);
    }
  }
  return paths;
}

async function listLocalProblems(topic) {
  const folder = path.join(ROOT, "content", "problems", topic);
  let names;
  try { names = await fs.readdir(folder); }
  catch (error) { if (error.code === "ENOENT") return []; throw error; }
  const problems = [];
  for (const name of names.filter(item => /^[a-z0-9-]+\.json$/.test(item)).sort()) {
    const problem = JSON.parse(await fs.readFile(path.join(folder, name), "utf8"));
    problems.push(problem);
  }
  return problems;
}

export default async function handler(req, res) {
  const origin = req.headers.origin;
  const host = req.headers.host;
  if (origin && host) {
    try { if (new URL(origin).host !== host) return reply(res, 403, { error: "origin_not_allowed", message: "This request did not come from this site." }); }
    catch { return reply(res, 403, { error: "origin_not_allowed", message: "This request did not come from this site." }); }
  }

  let topics;
  try { topics = await readTopics(); }
  catch { return reply(res, 500, { error: "content_unavailable", message: "Topic configuration is unavailable." }); }

  const url = new URL(req.url, "http://localhost");
  const topicSlug = url.searchParams.get("topic") || "arrays";
  const topic = topics.find(item => item.slug === topicSlug && item.problemContributions === true);
  if (!topic) return reply(res, 404, { error: "topic_not_found", message: "Problem contributions are not enabled for that topic." });

  if (req.method === "GET") {
    try {
      const problems = await listLocalProblems(topic.slug);
      const settings = repositorySettings();
      let accepting = false;
      let pendingCount = 0;
      let availability = settings.ready ? "full" : "not_configured";
      if (settings.ready && problems.length < settings.limit) {
        try {
          const [published, pending] = await Promise.all([publishedPaths(settings, topic.slug), pendingProblemPaths(settings, topic.slug)]);
          pendingCount = [...pending].filter(item => !published.has(item)).length;
          accepting = published.size + pendingCount < settings.limit;
          availability = accepting ? "open" : "full";
        } catch (error) { availability = "unavailable"; console.error("Contribution availability check failed:", error.message); }
      }
      return reply(res, 200, {
        topic: topic.slug,
        problems,
        publishedCount: problems.length,
        pendingCount,
        limit: settings.limit,
        availability,
        accepting
      });
    } catch {
      return reply(res, 500, { error: "content_unavailable", message: "Published problem content could not be loaded." });
    }
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    return reply(res, 405, { error: "method_not_allowed", message: "Use GET or POST." });
  }

  const settings = repositorySettings();
  if (!settings.ready) return reply(res, 503, { error: "submissions_not_configured", message: "Problem suggestions are not open yet. The owner must configure the per-topic limit and GitHub server credentials." });

  let body;
  try { body = await readRequest(req); }
  catch (error) { return reply(res, error.status || 400, { error: "invalid_request", message: error.message }); }
  const invalid = validateProblem(body, topic);
  if (invalid) return reply(res, 422, { error: "invalid_problem", message: invalid });

  const slug = new URL(body.url).pathname.split("/").filter(Boolean).at(-1);
  const destination = "content/problems/" + topic.slug + "/" + slug + ".json";
  try {
    const [published, pending] = await Promise.all([
      publishedPaths(settings, topic.slug),
      pendingProblemPaths(settings, topic.slug)
    ]);
    if (published.has(destination) || pending.has(destination)) return reply(res, 409, { error: "already_submitted", message: "A problem with this LeetCode URL is already published or awaiting review." });
    if (published.size + [...pending].filter(item => !published.has(item)).length >= settings.limit) return reply(res, 409, { error: "topic_limit_reached", message: "This topic has reached its owner-set problem limit, including open reviews." });

    const reference = await github(settings, "git/ref/heads/" + encodeURIComponent(settings.branch));
    const branch = "community/problem-" + slug + "-" + randomBytes(4).toString("hex");
    await github(settings, "git/refs", { method: "POST", body: { ref: "refs/heads/" + branch, sha: reference.object.sha } });

    const entry = {
      schemaVersion: 1,
      topic: topic.slug,
      slug,
      title: body.title.trim(),
      url: body.url,
      difficulty: body.difficulty,
      approach: body.approach.trim(),
      language: body.language,
      solutionCode: body.solutionCode,
      walkthrough: body.walkthrough.map(step => ({ title: step.title.trim(), explanation: step.explanation.trim(), code: (step.code || "").trim() }))
    };
    const encoded = Buffer.from(JSON.stringify(entry, null, 2) + "\n", "utf8").toString("base64");
    await github(settings, "contents/" + destination, {
      method: "PUT",
      body: { message: "Add problem suggestion: " + entry.title, content: encoded, branch }
    });
    const pull = await github(settings, "pulls", {
      method: "POST",
      body: {
        title: "Problem submission: [" + topic.slug + "] " + entry.title,
        head: branch,
        base: settings.branch,
        body: "## Community problem suggestion\n\n- Topic: " + topic.title + "\n- Difficulty: " + entry.difficulty + "\n- Problem: " + entry.url + "\n\nThis pull request adds one validated JSON problem entry under `content/problems/" + topic.slug + "/`. No application, lesson, or backend files are included.\n\nPlease review the approach, code, and walkthrough before merging."
      }
    });
    return reply(res, 201, { ok: true, pullRequestUrl: pull.html_url, message: "Your suggestion is ready for maintainer review." });
  } catch (error) {
    console.error("Problem contribution failed:", error.message);
    if (error.status === 409) return reply(res, 409, { error: "submission_conflict", message: "A review request conflicted with another submission. Refresh the page and try again." });
    return reply(res, 502, { error: "submission_failed", message: "The review request could not be created. Check the contribution settings or try again later." });
  }
}
