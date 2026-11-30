# Sliding Window review — 2026-11-30

Reference: [Algo Lab Sliding Window](https://byte-sized-algorithms.vercel.app/#/sliding-window/1).

Local preview: [Sliding Window](http://127.0.0.1:3101/sliding-window.html#/sliding-window/1). Start it with `$env:PORT='3101'; node dev-server.mjs` in PowerShell when the server is not running.

This is a single lesson awaiting owner review. Nothing was staged, committed, pushed, or deployed for this milestone.

## Observed behavior and implementation

REA drove an isolated Edge browser through every reference slide, captured DOM/accessibility and screenshots, and separately observed the two-move transition on slide 5. Each scenario reported `terminated-owned-process` cleanup. The implementation uses its own SVG geometry, lesson copy, data model, and cancellable animation loop.

| Slide | Window indices | Total | Best | Teaching behavior |
| --- | --- | --- | --- | --- |
| 1. Best run of three | None yet | — | — | Seven fixed values enter the diagram. |
| 2. The first window | 0–2 | 13 | 13 | The first three cubes lift; band and total appear. |
| 3. Slide, don’t start over | 1–3 | 10 | 13 | Band and total slide right; best marker stays behind. |
| 4. Keep the best | 2–4 | 16 | 16 | The new total wins; best marker follows. |
| 5. To the end | 3–5, then 4–6 | 12, then 17 | 16, then 17 | Pause at the first window, then move again. |
| 6. Why it is fast | 4–6 | 17 | 17 | Final result stays visible alongside the O(n) explanation. |

Fixed input: `[4, 2, 7, 1, 8, 3, 6]`; width: `3`; winning group: `[8, 3, 6]`.

On mobile, the diagram stays at the top while the explanation, code, and sums scroll below it. Back/Next stay at the bottom. Callout labels grow for readability. Reduced-motion mode skips movement and shows the correct final state immediately.

## Comparison images

Desktop reference and implementation, slide 3, at 1265 × 720:

| Reference | Implementation |
| --- | --- |
| ![Reference desktop](reviews/sliding-window/reference-desktop-step-3.png) | ![Local desktop](reviews/sliding-window/local-desktop-step-3.png) |

Mobile reference and implementation after scrolling, slide 3, at 390 × 844:

| Reference | Implementation |
| --- | --- |
| ![Reference mobile](reviews/sliding-window/reference-mobile-step-3.png) | ![Local mobile](reviews/sliding-window/local-mobile-step-3.png) |

REA's full-desktop pixel comparison found 106,064 of 910,800 pixels different at a channel threshold of 24 (11.65%). This is a raw screenshot difference, **not an animation accuracy score**. Sidebar contents, fonts, original wording, header controls, and geometry differ. Intermediate motion frames were also inspected manually; matching settled screenshots alone does not prove matching motion.

## Verification

- REA sequential local replay through all six slides, with correct URL, sums, best values, and pseudocode highlights.
- REA slide 5 captured total 12/best 16, then total 17/best 17; the reference timing sequence was observed separately.
- REA Back, per-step replay, lesson restart, numbered rail selection, and rail scrolling.
- REA mobile pinned diagram and fixed controls at 390 pixels; 320-pixel review prompted a smaller stage scale to keep the row inside the viewport.
- REA light theme, search filtering, mobile menu open/close, reduced-motion final state, and arrow-key URLs after a focused Next button.
- Pure algorithm checks cover every sum, best position, negative values, ties, invalid widths, and the two-move timeline.
- Final `npm test`: 28/28 passed. `npm run check`, explicit syntax checks for both Sliding Window modules, and `git diff --check` passed.

## Intentional differences and review limits

The sidebar lists the three available lessons instead of advertising all 86 reference lessons. Header links lead to implemented sections. The last button replays this lesson because Prefix Sums has not been built. A separate replay button makes each animation easy to inspect. Lesson wording is original, and the complexity explanation also includes O(1) extra space.

This is a close reconstruction, not a claim of pixel-identical geometry, typography, or easing. Vercel remains on the existing published commit until the owner reviews and commits these changes.

## Evidence references

- Full reference path: `ev_88218abf2f97de4a442cb6de422c082096ffe400659264311463ea0500f6f123`.
- Reference slide 5 timing: `ev_2bc6cd6059a5a34bb8c9102ef2029c8baa01425847091c714a219c3a220c1d2e`.
- Reference mobile: `ev_5bc943f2f8c4097465ee0ae9d89202d268440c40289f1e35b9410ec560b8f182`.
- Full local path: `ev_62376dc980e24b3257f25e1c9e35051f4758124725d64bb76dea85cfead8f340`.
- Local slide 5 timing: `ev_f7aa08ea1dc7305172eb7493752485d200e10dcabcf70a20f707e7c48ef4d99a`.
- Local mobile/replay: `ev_7dd7d66b215d1b73d736d4a2857f5e2c07f3cc648229a1a40e02b431ded8b337`.
- Keyboard/restart: `ev_2ccd9801688282f055145e46dea4c6d14622c64d1f62da96f9c245d2d81957ad`.
- Screenshot comparison: `ev_c45dbcabdfc1f552ab161d43a4dbeffb66bfa6b8cceb8bdacffeecfda5bbeac4`.

Evidence describes these controlled replays, not every possible browser or user action. Console/network event capture was not requested, so it does not establish the absence of browser console errors.

The complete retained REA bundle was checkpointed locally to `.qa/sliding-window-2026-11-30.evidence.json` before releasing the investigation. It contains 71 records (36,356,649 bytes). Keep that local archive out of the lesson commit; the four portable comparison images above belong in the commit. The preview server on port 3101 is left running for owner testing.

## Commit scope

Include only `sliding-window.html`, `sliding-window.css`, `sliding-window.js`, `sliding-window.mjs`, `tests/sliding-window.test.mjs`, `index.html`, this report, its four comparison images, and the appended `MEMORY.md` ledger. In `dev-server.mjs`, stage **only** the separate hunk beginning `// Published visual lesson assets` using `git add -p -- dev-server.mjs`; skip the earlier Hash Maps hunks. Leave the earlier Hash Maps, Strings, package, shared CSS, topic config, and AI Studio drafts unstaged.

After reviewing the preview, run these from the `edu` folder. For the interactive server staging command, reject the two Hash Maps hunks and accept only the Sliding Window registration hunk.

```powershell
git add -- MEMORY.md index.html sliding-window.html sliding-window.css sliding-window.js sliding-window.mjs tests/sliding-window.test.mjs docs/sliding-window-review.md docs/reviews/sliding-window/reference-desktop-step-3.png docs/reviews/sliding-window/local-desktop-step-3.png docs/reviews/sliding-window/reference-mobile-step-3.png docs/reviews/sliding-window/local-mobile-step-3.png
git add -p -- dev-server.mjs
git commit -m "Add Sliding Window lesson"
```
