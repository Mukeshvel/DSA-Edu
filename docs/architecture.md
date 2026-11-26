# Architecture and contribution boundary

## Read-only public learning app

- `index.html`, `styles.css`, and `app.js` are the public Arrays lesson and its local interactive array simulator.
- `content/topics.json` is the owner-maintained topic registry. It enables topics and controls their curriculum order.
- `content/problems/<topic>/*.json` is the only community-managed content area. Each file contains a problem, complete solution, and guided code walkthrough.
- `api/problem-submissions.js` is the server-side contribution endpoint. `GET` reads published entries; `POST` validates a submission, applies the configured per-topic cap, writes one new problem file to a temporary GitHub branch, and opens a pull request. It never accepts a destination path from the browser.
- `dev-server.mjs` serves the static app and the same API locally. Vercel deploys the static page and the `api/` function.
- `.github/workflows/contribution-guard.yml` is the merge gate for community pull requests.

## Trust boundary

The front end cannot write to GitHub directly. The token exists only in the server environment. The backend builds the destination from an enabled topic slug and the canonical LeetCode URL slug. The repository check permits only one new JSON file beneath `content/problems/`; it rejects application code, backend code, topic configuration, workflows, changed existing files, and removals. Branch protection must require the check so an upstream merge cannot bypass it.

## Extending the curriculum

An owner adds a topic and lesson shell, then enables its problem submissions in `content/topics.json`. Lesson pages remain application-owned. New problem files follow schema version 1 and can be rendered by the same practice library. The owner-set `PROBLEM_LIMIT_PER_TOPIC` is required by both server submissions and contribution validation; it intentionally has no guessed default.
