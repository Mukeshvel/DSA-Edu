# Architecture and contribution boundary

## Read-only public learning app

- `index.html`, `styles.css`, and `app.js` are the public Arrays lesson and its local interactive array simulator. `array-trace.mjs` builds the operation result and each code step from the same input snapshot, so the trace cannot disagree with the final array.
- `strings.html`, `strings.js`, and `string-trace.mjs` are the independent Strings lesson and trace engine. Both topics share site styles and the same server-side problem API. `practice-library.mjs` is a reusable read-only problem renderer for new topics.
- `content/topics.json` is the owner-maintained topic registry. It enables topics and controls their curriculum order.
- `content/problems/<topic>/*.json` is the only community-managed content area. Each file contains a problem, complete solution, and guided code walkthrough.
- `api/problem-submissions.js` is the server-side contribution endpoint. `GET` reads published entries; `POST` validates a submission, applies the configured per-topic cap, writes one new problem file to a temporary GitHub branch, and opens a pull request. It never accepts a destination path from the browser.
- `dev-server.mjs` serves only the public app assets and the same API locally. Vercel deploys the static page and the `api/` function.
- `.github/workflows/contribution-guard.yml` is the merge gate for community pull requests.

## Trust boundary

The front end cannot write to GitHub directly. The token exists only in the server environment. The backend builds the destination from an enabled topic slug and the canonical LeetCode URL slug. The repository check permits only one new JSON file beneath `content/problems/`; it rejects application code, backend code, topic configuration, workflows, changed existing files, and removals. The workflow runs the guard script from the base revision and reads proposed JSON from the PR head through the GitHub API, so a PR cannot replace its own validator. Branch protection must require the check so an upstream merge cannot bypass it.

## Extending the curriculum

The 14 requested topics are listed in priority order in `content/topics.json`. Arrays and Strings have active lessons and problem libraries. An owner adds a topic and lesson shell, then enables its problem submissions in the registry. Lesson pages remain application-owned. New problem files follow schema version 1 and can be rendered by the same practice library. The owner-set `PROBLEM_LIMIT_PER_TOPIC` is required by both server submissions and contribution validation; it intentionally has no guessed default.
