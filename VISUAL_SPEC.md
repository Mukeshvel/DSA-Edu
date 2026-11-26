# Visual specification — Big-O lesson, step 7

## Reference and inspection scope

- Reference: [Byte-Sized Algorithms — Big-O Notation](https://byte-sized-algorithms.vercel.app/#/big-o/7)
- Captured lesson state: step 7 of 7, `O(n²): quadratic`, with input `n = 8`.
- The detailed pixel measurements below are from the rendered in-app browser viewport at approximately 718 × 626 CSS pixels (content area about 703 pixels wide, with a vertical scrollbar). Positions are approximate and are useful as reconstruction targets, not as intrinsic design constants.
- Responsive behavior below was read from the page’s CSS rules. The reference was rendered at the viewport above; the other breakpoint layouts are CSS-defined behavior rather than separately captured screen states.

## Page structure and hierarchy

The page uses a dark, nearly black application shell. At wide desktop sizes it has a header, course navigation on the left, a central lesson, and a right-side lesson rail. In the captured tablet-width layout, the sidebars collapse and the lesson content becomes a single vertical sequence.

1. **Top application bar** — fixed-height horizontal header with course menu, wordmark, topic search, locale selector, theme control, and external link.
2. **Lesson heading row** — large `Big-O Notation` heading at left; course location and lesson progress at right, with a small staircase/complexity icon.
3. **Complexity diagram** — large bordered SVG stage showing four isometric platforms and their step counts.
4. **Step explanation card** — current step number/category, title, short explanation, rule-of-thumb note, and previous/next controls.
5. **Lesson step selector** — horizontally scrollable seven-step progress rail.
6. **Pseudocode card** — syntax-colored pseudocode with line numbers and current-complexity highlighting.
7. **Steps-taken card** — four complexity rows with current input’s step counts.

At the captured width, the main lesson column begins about 12 px from each edge. The heading starts near y=76. The diagram frame spans approximately x=12–691, y=147–447 (679 × 300 px, 1 px border, 12 px corner radius). The explanation card begins near y=459 and is about 312 px tall. The step selector follows around y=783 (about 107 px high), then the pseudocode card begins near y=903 (about 351 px high). The Steps taken card follows below it, beginning around document y=1259. The page scrolls vertically; the diagram stage is sticky at the tablet breakpoint.

## Header, navigation, and lesson heading

The header is 64 px high at the captured width, with a fine bottom divider and a dark shell background. Its controls are vertically centered and roughly 40 px high:

- A square hamburger/course-contents button at the leading edge.
- A 32 px brand tile followed by the `Algo Lab` wordmark. `Algo` is light text; `Lab` sits in a coral accent treatment.
- A wide search field with a magnifier and placeholder `Search topics, algorithms`.
- An `EN` locale button with globe and caret.
- A sun-style theme toggle.
- An `X` external-link control.

The heading row uses a strong left/right split. `Big-O Notation` is the primary page title. The secondary trail identifies `01 Foundations` and `LESSON 1 OF 4`; a small isometric stair icon reinforces the current topic. At widths below 900 px, navigation items are hidden and the lesson heading and content take the full width.

## Isometric Big-O diagram

### Stage geometry

The diagram sits inside a panel with a 1 px `--line` border, 12 px radius, and `--stage` background. At the captured width the panel is about 679 × 300 px. The SVG stage itself is approximately 662 × 279 px, inset by around 9 px horizontally and 10 px from the top. Its viewBox is `-219 -88.9 1193.24 502.89`.

The floor is a dark isometric grid with low-contrast thin lines and a soft radial vignette. Four raised parallelogram platforms climb diagonally from lower left to upper right. They are visually aligned to a shared isometric ground plane and each has a front-facing label. The increasing platforms are intentionally more prominent so the work difference reads immediately.

### Platforms and counts

The example input is `n = 8`. Platform groups and displayed counts are:

| Complexity | Example work | Count label | Approximate extent in captured view |
| --- | ---: | --- | --- |
| `O(1)` | One cube | `1 step` | x=192, y=241, w=50, h=35 px |
| `O(log n)` | Three cubes | `3 steps` | x=220, y=205, w=78, h=58 px |
| `O(n)` | Eight cubes in a strip | `8 steps` | x=226, y=160, w=147, h=101 px |
| `O(n²)` | 8 × 8 = 64 cubes | `64 steps` | x=268, y=85, w=243, h=156 px |

The cells are small isometric cubes. In SVG viewBox units, a unit top face is about 38 × 17.75 and the vertical riser is about 16 units, which renders at roughly 21 × 10 CSS px per top face and 9 px in height at this viewport. Cube tops use warm chalk/beige fills and dark outlines. The active complexity adds coral faces/riser accents and diagonal hatch/edge details. The `n = 8` callout is coral and sits above the quadratic platform. Platform text and count badges are placed near each platform so labels remain associated with their group.

On step 7, the quadratic grid is the selected group: its coral faces and stronger contrast draw focus, while other groups stay visible as subdued comparisons. The diagram communicates the escalating workload through both footprint and count, not only color.

## Step selector and progress rail

The selector is a separate raised panel (`--paper-raised`) with a 1 px border, 12 px radius, and about 12–16 px internal spacing. Its header has `IN THIS LESSON` at left and `Step 7 of 7` at right. Beneath it is one horizontal track with seven numbered nodes, each about 30 px in diameter, joined by a narrow connector bar.

The seven labels, in order, are:

1. `Count steps, not seconds`
2. `Double the input`
3. `Double it again`
4. `O(1): constant`
5. `O(log n): logarithmic`
6. `O(n): linear`
7. `O(n²): quadratic`

Completed connector segments and nodes use coral/dark-coral tones; future segments use a subdued gray. The active node is filled with `--coral`, with a darker 3 px halo/shadow and light numeral. Completed nodes have a muted coral fill and pale coral numeral. Future nodes use a dark fill, thin gray outline, and muted number/label. Labels sit below their circles; the active label is brighter and heavier. At the captured width, the rail scrolls horizontally, so only about steps 3–7 are visible. Rounded 28 × 30 px arrow buttons at the ends scroll the rail and expose earlier/later steps. At step 7 the later arrow is disabled and reduced to about 40% opacity; at step 1 the earlier arrow is disabled.

Selecting a node changes the URL hash to the corresponding `#/big-o/<step>` route and updates the explanation, diagram emphasis/counts, pseudocode focus, and Steps taken emphasis. The rail retains completed/active/future status across the lesson.

## Step explanation card

The explanation card uses `--paper`, a fine `--line` border, and 14 px corners. At the captured width it begins about 12 px below the diagram and is roughly 312 px tall. Padding is approximately 15 px 18 px 16 px 19 px.

At step 7 its content is:

- Eyebrow: `STEP 7 / 7`
- Category chip: `QUADRATIC`
- Heading: `O(n²): quadratic`
- Explanation: “Every item is compared with every other: a loop inside a loop. Twice the input, four times the work.”
- Follow-up: “Fine for 8 items. For a million it is a trillion steps, and it is usually the first thing worth fixing.”
- Inset callout with label `RULE OF THUMB`: “Much of this course is turning an O(n²) idea into O(n) or O(n log n).”
- Previous/next lesson controls along the card’s lower region.

The callout is a dark red inset with coral-tinted border/text, visually subordinate to the title but distinct from the card. Back and Next actions map to adjacent lesson steps; at the final step, Next moves on to `Memory & Pointers`.

## Pseudocode card

The pseudocode section is a rounded card with a compact title band about 51 px high and a code pane below. The title band says `Pseudocode` and includes a coral list/code icon. The card uses a 14 px radius; the pane is `--code-bg`, with bottom corners matching the card, around 10 px top/side padding and 12 px bottom padding.

The code is in JetBrains Mono Variable at about 12.3 px with 19.8 px line height and a line-number gutter. The gutter is low contrast. Four small examples occupy 14 numbered lines:

```text
first(a):
  return a[0]

search(a, x):
  repeat:
    look at the middle, keep one half

total(a):
  for each item in a:
    add it on

any_pair(a):
  for each item in a:
    for each other item in a:
      compare the two
```

Syntax colors distinguish keywords (warm coral), strings (muted gold), types/identifiers (soft teal), normal code (warm off-white), and secondary comments/text (blue-gray). When a complexity is selected, the corresponding pseudocode block receives a low-opacity dark coral background and brighter text. Unselected code dims to roughly 42% opacity while code has focus. The step-to-code mapping is `O(1)` → lines 1–3, `O(log n)` → 4–6, `O(n)` → 8–10, and `O(n²)` → 11–14. On step 7, lines 11–14 are highlighted.

## Steps taken card

Below the pseudocode is the `Steps taken` card. It presents four rows as a small definition/list display: complexity label at left and current count at right, followed by the note `Steps for n = 8 items.` Rows are `O(1)` constant → 1, `O(log n)` logarithmic → 3, `O(n)` linear → 8, and `O(n²)` quadratic → 64. The selected row receives a subtle coral background and coral value chip; inactive values use dark neutral chips. For step 7, the `64` row is selected.

## Color and typography tokens

Use these observed CSS custom-property values as a starting palette. Preserve the role of each token if exact pixel reproduction is not needed.

| Token | Value | Role |
| --- | --- | --- |
| `--page` | `#0b0c0e` | Application/page canvas |
| `--paper` | `#141518` | Cards and panels |
| `--paper-raised` | `#1a1b1f` | Raised selector and controls |
| `--paper-sunk` | `#24262b` | Inset and pressed surfaces |
| `--paper-sunk-strong` | `#2e3036` | Strong inset/hover surface |
| `--stage` | `#0f1012` | Diagram stage |
| `--line` | `#26282d` | Main borders |
| `--line-strong` | `#383b42` | Strong separators/connectors |
| `--line-soft` | `#1f2125` | Subtle borders |
| `--ink` | `#f2f0eb` | Primary text |
| `--ink-2` | `#c8c5bf` | Secondary text |
| `--ink-3` | `#908d87` | Muted text |
| `--ink-4` | `#66645f` | Disabled/quiet text |
| `--coral` | `#e8694e` | Primary action and active state |
| `--coral-deep` | `#f07a5f` | Stronger coral accent |
| `--coral-ink` | `#f6ab98` | Pale coral text |
| `--coral-100` | `#4c2219` | Deep coral surface |
| `--coral-200` | `#6e2f21` | Mid coral surface |
| `--coral-300` | `#94402e` | Strong coral edge/surface |
| `--code-bg` | `#101114` | Code pane |
| `--code-fg` | `#e9e6e0` | Default code text |
| `--code-dim` | `#9da1b0` | Secondary syntax text |
| `--code-gutter` | `#6c6e77` | Line numbers |
| `--code-kw` | `#f08a6d` | Keywords |
| `--code-str` | `#e6c477` | Strings |
| `--code-type` | `#93cfc6` | Types/identifiers |
| `--grid-line` | `#212327` | Diagram grid |

The UI uses Inter Variable or a close sans-serif. Base text is about 15 px / 21 px. Body copy on the step card is about 14.2 px / 21 px. Desktop H1 is about 38 px; it drops to 30 px below 900 px and 27 px below 640 px. The step title is about 21 px at weight 780 (20 px on narrow phones). Use short all-caps labels with tracking for section/eyebrow text. Code uses JetBrains Mono Variable, around 12.3 px / 19.8 px, weight about 470. Text colors should follow the token roles above rather than introducing extra accent hues.

## Interaction states and motion

- **Step changes:** Clicking a numbered node or Back/Next changes the selected lesson step and URL hash. The explanation copy, active category, diagram group/count, code block, and highlighted count row update together.
- **Input progression:** The narrative grows the sample size through `n = 2`, `n = 4`, then `n = 8`. The final comparisons at `n = 8` display 1, 3, 8, and 64 steps for constant, logarithmic, linear, and quadratic growth.
- **Complexity comparison:** The active platform is colored more strongly, the corresponding example’s code lines brighten, and its Steps taken row is emphasized. Other categories remain visible for direct comparison.
- **Text and values:** Count values animate upward with a roughly 0.3 s `tick-up` effect. Diagram faces transition fill over about 0.4 s. Step markers transition over about 0.25 s.
- **Card movement:** Outgoing explanation content slides about 30 px and fades over roughly 0.15 s. Incoming content starts about 30 px offset and settles over roughly 0.32 s with a cubic-bezier easing and about 110 ms delay. Decorative dot/bead effects last about 1.4 s and 0.5 s respectively.
- **Hover/focus:** Navigation rows use a low-opacity white hover fill (`#ffffff0f`). Search border brightens toward `--ink-4`. Raised controls brighten on hover; step-node outlines and arrow-button borders strengthen. Keyboard focus gets a 2 px coral outline with 2 px offset.
- **Disabled controls:** At lesson ends, the unavailable arrow/action is visibly muted and disabled.
- **Reduced motion:** Under `prefers-reduced-motion`, transitions and animations are disabled.
- **Header controls:** Search opens the topic picker; locale opens a language menu; theme toggles light/dark appearance. The captured page is dark. These controls were inspected visually but were not needed to recreate the step interaction.

## Responsive behavior

The page’s CSS defines these layout shifts:

- **At 1260 px and wider:** App shell has a 100 vh layout and a minimum width near 1260 px, with three columns: left course sidebar (`clamp(262px, 14.2vw, 276px)`), flexible lesson center, and right rail (`clamp(400px, 23.5vw, 440px)`), separated by about 14 px. Minimum app height is about 860 px.
- **At 1259 px and below:** Shell becomes full-width with a 100 dvh minimum; the course sidebar moves off-canvas and a menu button appears. Main workspace uses two columns, with a right rail about `clamp(340px, 37vw, 430px)`. Navigation spacing compresses and diagram minimum height is about 220 px.
- **At 899 px and below:** Header navigation items hide. Workspace becomes a vertical block/flex stack with about 12 px gaps. Lesson and rail use `display: contents` to interleave the content in this order: heading, diagram, explanation card, step selector, remaining rail content. The diagram is sticky at `top: 8px`, with height `clamp(260px, 48dvh, 540px)` and a shadow. On short landscape screens up to 520 px high, it becomes static and about `78dvh` tall without the sticky shadow.
- **At 639 px and below:** Header height becomes 56 px and spacing tightens. Search collapses to a 40 px icon control; locale text/icon details simplify. The title row stacks and H1 becomes 27 px. Diagram spans edge to edge without corner rounding, uses `clamp(230px, 44dvh, 400px)`, and sticks at `top: 0`. Back/Next controls become a fixed bottom bar with a blurred surface and safe-area inset padding; extra bottom workspace space of about 84 px prevents content from being hidden under it.
- **At 379 px and below:** Brand wordmark hides, leaving the compact mark.

## Recreation guidance

Keep the visual hierarchy legible in grayscale: the title and active step should read before the explanatory paragraphs; the diagram should dominate the lesson; coral should signal the selected step and selected complexity consistently across the diagram, selector, code, and count list. Preserve the isometric floor and platform alignment, but favor clear labels and correct quantities over tiny decorative cube detail on small screens. The selector should remain operable by horizontal scrolling and the selected step should remain evident without relying on color alone (number, weight, border, and text all change with state).
