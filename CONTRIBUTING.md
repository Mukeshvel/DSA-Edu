# Contributing problems

The public learning interface and lesson code are read-only for community contributors. A contribution is exactly one new JSON problem entry, submitted through the site or as a pull request under `content/problems/<topic>/<problem-slug>.json`.

## What a problem entry contains

- LeetCode title and canonical problem URL
- Difficulty and a plain-language approach
- A complete solution in one supported language
- At least three walkthrough steps, each with an explanation and optional code snapshot

The site endpoint validates the fields and opens a pull request. It cannot write to application, lesson, backend, workflow, or configuration paths. Maintainers review and merge accepted entries.

## Scope enforced for pull requests

The `Contribution boundary` workflow rejects every changed path outside `content/problems/`, rejects edits/removals/renames of existing problems, and allows at most one new problem JSON file per pull request. It also checks the topic schema and the owner-configured quota, counting published entries and open problem pull requests.

For GitHub to enforce this boundary on `main`, the repository owner must require the `Contribution boundary` check before merging pull requests and protect the branch from direct contributor pushes. A public repository cannot prevent somebody from changing their own clone or fork; this check controls what can enter the upstream project.

## Owner configuration

Set the Actions repository variable `PROBLEM_LIMIT_PER_TOPIC` to the chosen positive integer. Set the server environment variables from `.env.example` in the deployment. Keep `GITHUB_TOKEN` server-side; never add it to browser code or commit it. The token needs repository Contents read/write and Pull requests read/write permissions so the server can create a temporary branch and a review request. The backend itself only constructs paths beneath `content/problems/<enabled-topic>/`.

To open contributions for a future topic, an owner changes `content/topics.json` and redeploys. Community pull requests cannot change that file.

## Local run

Use Node.js 20.12 or later. Copy `.env.example` to `.env`, configure the server values if you want to test real pull-request creation, then run `npm run dev` and open `http://localhost:3000`. Without the owner-set limit and GitHub credentials, viewing and the array simulator work while submissions clearly remain disabled.
