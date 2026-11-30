import { values, windowSize, windows, steps, pseudocode, equation, lessonTimeline } from "./sliding-window.mjs";

const $ = selector => document.querySelector(selector);
const NS = "http://www.w3.org/2000/svg";
const diagram = $("#windowDiagram");
const rail = $("#stepRail");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const themeKey = "algo-lab-theme";
let stepIndex = readStep();
let animation = null;
let currentState = visualState(-1);
let visited = new Set();
try { visited = new Set(JSON.parse(localStorage.getItem("algo-lab-sliding-window-visited") || "[]").filter(i => Number.isInteger(i) && i >= 0 && i < steps.length)); } catch { /* Storage is optional. */ }

function readStep() {
  const match = /^#\/sliding-window\/([1-6])$/.exec(location.hash);
  return match ? Number(match[1]) - 1 : 0;
}
function svg(name, attrs = {}, text) {
  const node = document.createElementNS(NS, name);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  if (text !== undefined) node.textContent = text;
  return node;
}
function polygon(points, className, attrs = {}) { return svg("polygon", { points, class: className, ...attrs }); }
function textNode(x, y, value, className, attrs = {}) { return svg("text", { x, y, class: className, ...attrs }, value); }
const rowX = 127.54;
const rowY = 115.06;
const dx = 62.31;
const dy = 29.055;
const scene = svg("g");
const defs = svg("defs");
const hatch = svg("pattern", { id: "swHatch", width: 4.3, height: 8, patternUnits: "userSpaceOnUse", patternTransform: "rotate(32)" });
hatch.append(svg("rect", { width: 2.4, height: 8, fill: "#ea8068" }));
const bandHatch = svg("pattern", { id: "swBandHatch", width: 4.4, height: 8, patternUnits: "userSpaceOnUse", patternTransform: "rotate(-38)" });
bandHatch.append(svg("rect", { x: .75, width: 2.9, height: 8, fill: "#e27354" }));
const gridPattern = svg("pattern", { id: "swGrid", width: 49.85, height: 23.24, patternUnits: "userSpaceOnUse" });
gridPattern.append(svg("path", { d: "M0 11.62 24.925 0 49.85 11.62 24.925 23.24Z", class: "floor-grid" }));
const gradient = svg("radialGradient", { id: "swFade" });
gradient.append(svg("stop", { offset: "35%", "stop-color": "white" }), svg("stop", { offset: "100%", "stop-color": "black" }));
const mask = svg("mask", { id: "swGridMask" });
mask.append(svg("rect", { x: -11, y: -128, width: 651, height: 687, fill: "url(#swFade)" }));
defs.append(hatch, bandHatch, gridPattern, gradient, mask);
scene.append(defs, svg("rect", { x: -11, y: -128, width: 651, height: 687, class: "floor-background" }), svg("rect", { x: -11, y: -128, width: 651, height: 687, fill: "url(#swGrid)", mask: "url(#swGridMask)" }));
const geometry = svg("g", { transform: "translate(10 5) scale(.97)" });
scene.append(geometry);
// One fixed platform; the window and tags move over it.
geometry.append(polygon("22.8,144.1 488.9,361.5 488.9,391.5 22.8,174.1", "platform-front"));
geometry.append(polygon("488.9,361.5 606.1,306.8 606.1,336.8 488.9,391.5", "platform-side"));
geometry.append(polygon("488.9,361.5 606.1,306.8 606.1,336.8 488.9,391.5", "", { fill: "url(#swHatch)" }));
geometry.append(polygon("22.8,144.1 140,89.5 606.1,306.8 488.9,361.5", "platform-top"));
for (let i = 0; i < values.length; i++) {
  const x = rowX + i * dx;
  const y = rowY + i * dy;
  geometry.append(polygon(`${x - 54},${y + 25} ${x},${y} ${x + 54},${y + 25} ${x},${y + 50}`, "slot"));
  geometry.append(textNode(x - 62, y + 71, i, "index"));
}
const band = svg("g", { "data-actor": "window" });
band.append(polygon("60.7,142.94 242.18,227.57 227.68,234.33 46.2,149.7", "window-rim"), polygon("60.7,142.94 242.18,227.57 227.68,234.33 46.2,149.7", "", { fill: "url(#swBandHatch)" }));
geometry.append(band);
const cubeNodes = values.map((value, i) => {
  const group = svg("g", { "data-actor": `cell-${i}` });
  const shadow = polygon("-50,23.3 0,46.6 50,23.3 0,0", "cube-shadow");
  const body = svg("g");
  const top = polygon("-50,-20.7 0,2.6 50,-20.7 0,-44", "cube-top");
  body.append(polygon("-50,-20.7 0,2.6 0,46.6 -50,23.3", "cube-face"), polygon("0,2.6 50,-20.7 50,23.3 0,46.6", "cube-side"), polygon("0,2.6 50,-20.7 50,23.3 0,46.6", "", { fill: "url(#swHatch)" }), top, textNode(0, 0, value, "cube-label", { transform: "matrix(.91 .42 0 1 -24.9 12.9)" }));
  group.append(shadow, body);
  geometry.append(group);
  return { group, body, top, shadow };
});
function tag(className, above) {
  const group = svg("g", { class: className });
  const content = svg("g", { class: "tag-content" });
  const label = textNode(0, above ? -36 : 35, "", "");
  const box = svg("rect", { x: above ? -62 : -34, y: above ? -54 : 16, width: above ? 124 : 68, height: 27, rx: 6 });
  content.append(svg("line", { x1: 0, y1: 0, x2: 0, y2: above ? -27 : 16 }), svg("circle", { r: 3.5 }), box, label);
  group.append(content);
  geometry.append(group);
  return { group, label };
}
const bestTag = tag("best-tag", false);
const sumTag = tag("say-tag", true);
diagram.append(scene);

function visualState(index) {
  const item = index >= 0 ? windows[index] : null;
  return { position: Math.max(0, index), visible: item ? 1 : 0, bestPosition: item?.bestStart || 0, best: item?.best ?? null, logicalWindow: index, lifts: values.map((_, i) => item && i >= index && i < index + windowSize ? 12 : 0) };
}
function blend(from, to, fraction) {
  const t = 1 - (1 - fraction) ** 3;
  const lerp = (a, b) => a + (b - a) * t;
  return { position: lerp(from.position, to.position), visible: lerp(from.visible, to.visible), bestPosition: lerp(from.bestPosition, to.bestPosition), best: fraction < .7 && from.best !== null ? from.best : to.best, logicalWindow: to.logicalWindow, lifts: from.lifts.map((value, i) => lerp(value, to.lifts[i])) };
}
function paint(state, arrival = 1) {
  currentState = state;
  band.setAttribute("transform", `translate(${state.position * dx} ${state.position * dy})`);
  band.setAttribute("opacity", state.visible);
  cubeNodes.forEach((cube, i) => {
    cube.group.setAttribute("transform", `translate(${rowX + i * dx} ${rowY + i * dy})`);
    const entrance = (1 - arrival) * Math.max(0, 125 - i * 9);
    cube.body.setAttribute("transform", `translate(0 ${-state.lifts[i] - entrance})`);
    cube.body.setAttribute("opacity", arrival);
    const amount = Math.max(0, Math.min(1, state.lifts[i] / 12));
    const start = [239, 237, 231], end = [244, 180, 158];
    cube.top.style.fill = `rgb(${start.map((v, j) => Math.round(v + (end[j] - v) * amount)).join(",")})`;
    cube.shadow.setAttribute("opacity", .15 + amount * .35);
  });
  sumTag.group.setAttribute("transform", `translate(${rowX + dx * (state.position + 1)} ${111.35 + state.position * dy})`);
  sumTag.group.setAttribute("opacity", state.visible);
  sumTag.label.textContent = equation(state.logicalWindow);
  bestTag.group.setAttribute("transform", `translate(${rowX + state.bestPosition * dx} ${226.41 + state.bestPosition * dy})`);
  bestTag.group.setAttribute("opacity", state.visible);
  bestTag.label.textContent = state.best === null ? "" : `best ${state.best}`;
  diagram.dataset.windowStart = String(state.logicalWindow);
  diagram.dataset.best = state.best === null ? "" : String(state.best);
  const current = state.logicalWindow >= 0 ? windows[state.logicalWindow] : null;
  diagram.setAttribute("aria-label", `Sliding Window. Values ${values.join(", ")}. ${current ? `Indices ${current.start} through ${current.start + windowSize - 1}; sum ${current.sum}; best ${state.best}. ${equation(current.start)}.` : "Find the best group of three neighboring values."}`);
  updateFacts(state.logicalWindow, state.best);
}

let factsSignature = "";
function updateFacts(index, best) {
  const signature = `${index}:${best}`;
  if (signature === factsSignature) return;
  factsSignature = signature;
  const history = $("#sumHistory");
  history.replaceChildren();
  const sums = index >= 0 ? windows.slice(0, index + 1) : [];
  if (!sums.length) {
    const empty = document.createElement("span"); empty.className = "chip quiet"; empty.textContent = "none yet"; history.append(empty);
  }
  for (const item of sums) {
    const chip = document.createElement("span"); chip.className = `chip${item.sum === best ? " best" : ""}`; chip.textContent = item.sum; history.append(chip);
  }
  const chip = document.createElement("span"); chip.className = `chip${best !== null ? " best" : ""}`; chip.textContent = best ?? "–";
  $("#bestValue").replaceChildren(chip);
  $(".best-row").classList.toggle("has-best", best !== null);
}

function runAnimation(index, replay = false, initial = false) {
  if (animation !== null) cancelAnimationFrame(animation);
  const final = visualState(steps[index].window);
  if (reducedMotion.matches) { paint(final); animation = null; return; }
  const timeline = lessonTimeline(index);
  let from = replay ? visualState(index === 0 ? -1 : steps[index - 1].window) : currentState;
  if (initial && index > 0) from = visualState(steps[index - 1].window);
  const points = [{ at: 0, state: from }, ...timeline.map(frame => ({ at: frame.at, state: visualState(frame.window) }))];
  const start = performance.now();
  const duration = points.at(-1).at;
  const tick = now => {
    const elapsed = Math.min(duration, now - start);
    let segment = 1;
    while (segment < points.length - 1 && elapsed > points[segment].at) segment++;
    const before = points[segment - 1];
    const after = points[segment];
    const fraction = after.at === before.at ? 1 : Math.max(0, Math.min(1, (elapsed - before.at) / (after.at - before.at)));
    paint(blend(before.state, after.state, fraction), initial && index === 0 ? Math.min(1, elapsed / 650) : 1);
    if (elapsed < duration) animation = requestAnimationFrame(tick);
    else { animation = null; paint(final); }
  };
  animation = requestAnimationFrame(tick);
}

const stepButtons = steps.map((step, index) => {
  const button = document.createElement("button"); button.type = "button"; button.className = "step-button";
  const number = document.createElement("span"); number.className = "step-number"; number.textContent = index + 1;
  const title = document.createElement("span"); title.textContent = step.title;
  button.append(number, title);
  button.addEventListener("click", () => { $(".diagram-stage").scrollIntoView({ block: "center", behavior: "instant" }); selectStep(index); });
  rail.append(button);
  return button;
});

function renderCode(lines) {
  $("#codeLines").replaceChildren(...pseudocode.map((line, index) => {
    const neutral = !lines.length || lines.length === pseudocode.length;
    const row = document.createElement("div"); row.className = `code-line${neutral ? " neutral" : lines.includes(index + 1) ? " active" : ""}`;
    const number = document.createElement("span"); number.className = "code-number"; number.textContent = index + 1;
    const code = document.createElement("code"); code.textContent = line;
    row.append(number, code); return row;
  }));
}
function updateRail() {
  $("#earlierSteps").disabled = rail.scrollLeft <= 2;
  $("#laterSteps").disabled = rail.scrollLeft >= rail.scrollWidth - rail.clientWidth - 2;
}
function render(initial = false) {
  const step = steps[stepIndex];
  visited.add(stepIndex);
  try { localStorage.setItem("algo-lab-sliding-window-visited", JSON.stringify([...visited])); } catch { /* No account or storage is required. */ }
  $("#lessonProgress").replaceChildren(document.createTextNode("Sliding Window "));
  const progress = document.createElement("span"); progress.textContent = `${visited.size} / 6`; $("#lessonProgress").append(progress);
  $("#stepCounter").textContent = `STEP ${stepIndex + 1} / 6`;
  $("#stepPosition").textContent = `Step ${stepIndex + 1} of 6`;
  $("#stepKind").textContent = step.kind;
  $("#stepTitle").textContent = step.title;
  $("#copyOne").textContent = step.paragraphs[0];
  $("#copyTwo").textContent = step.paragraphs[1];
  $("#lessonNote").hidden = !step.note;
  $("#noteTitle").textContent = step.note?.[0] || "";
  $("#noteCopy").textContent = step.note?.[1] || "";
  $("#previousStep").disabled = stepIndex === 0;
  const next = $("#nextStep"); next.replaceChildren(document.createTextNode(stepIndex === steps.length - 1 ? "Replay lesson" : `Next: ${steps[stepIndex + 1].title}`));
  const arrow = document.createElement("span"); arrow.setAttribute("aria-hidden", "true"); arrow.textContent = stepIndex === steps.length - 1 ? "↻" : "→"; next.append(arrow);
  $("#costNote").hidden = stepIndex !== steps.length - 1;
  stepButtons.forEach((button, i) => { if (i === stepIndex) button.setAttribute("aria-current", "step"); else button.removeAttribute("aria-current"); });
  rail.scrollTo({ left: Math.max(0, (stepIndex - 1) * 130), behavior: reducedMotion.matches ? "instant" : "smooth" });
  renderCode(step.lines);
  updateRail();
  runAnimation(stepIndex, false, initial);
}
function selectStep(index) {
  if (!Number.isInteger(index) || index < 0 || index >= steps.length) return;
  stepIndex = index;
  history.pushState(null, "", `#/sliding-window/${index + 1}`);
  render();
}
$("#previousStep").addEventListener("click", () => selectStep(stepIndex - 1));
$("#nextStep").addEventListener("click", () => selectStep(stepIndex === steps.length - 1 ? 0 : stepIndex + 1));
$("#replayMotion").addEventListener("click", () => { $(".diagram-stage").scrollIntoView({ block: "center", behavior: "instant" }); runAnimation(stepIndex, true, stepIndex === 0); });
$("#earlierSteps").addEventListener("click", () => rail.scrollBy({ left: -260, behavior: reducedMotion.matches ? "instant" : "smooth" }));
$("#laterSteps").addEventListener("click", () => rail.scrollBy({ left: 260, behavior: reducedMotion.matches ? "instant" : "smooth" }));
rail.addEventListener("scroll", updateRail);
window.addEventListener("resize", updateRail);
window.addEventListener("hashchange", () => { stepIndex = readStep(); render(); });
document.addEventListener("keydown", event => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.target.closest("input,textarea,summary,dialog") || $("#courseSidebar").classList.contains("open")) return;
  if (event.key === "ArrowRight" && stepIndex < steps.length - 1) { event.preventDefault(); selectStep(stepIndex + 1); }
  if (event.key === "ArrowLeft" && stepIndex > 0) { event.preventDefault(); selectStep(stepIndex - 1); }
});
reducedMotion.addEventListener("change", () => { if (animation !== null) cancelAnimationFrame(animation); animation = null; paint(visualState(steps[stepIndex].window)); });

function setTheme(light) {
  document.documentElement.classList.toggle("light-theme", light);
  $("#themeToggle").textContent = light ? "☾" : "☼";
  $("#themeToggle").setAttribute("aria-label", `Switch to ${light ? "dark" : "light"} theme`);
}
try { setTheme(localStorage.getItem(themeKey) === "light"); } catch { setTheme(false); }
$("#themeToggle").addEventListener("click", () => {
  const light = !document.documentElement.classList.contains("light-theme"); setTheme(light);
  try { localStorage.setItem(themeKey, light ? "light" : "dark"); } catch { /* Theme still works. */ }
});
function setMenu(open) {
  $("#courseSidebar").classList.toggle("open", open);
  $("#menuToggle").setAttribute("aria-expanded", String(open));
  $("#menuToggle").setAttribute("aria-label", `${open ? "Close" : "Open"} course contents`);
  $("#sidebarScrim").hidden = !open;
}
$("#menuToggle").addEventListener("click", () => setMenu($("#menuToggle").getAttribute("aria-expanded") !== "true"));
$("#sidebarScrim").addEventListener("click", () => setMenu(false));
document.addEventListener("keydown", event => { if (event.key === "Escape") setMenu(false); });
const search = $("#searchDialog");
$("#searchOpen").addEventListener("click", () => { search.showModal(); $("#searchInput").focus(); });
$("#searchClose").addEventListener("click", () => search.close());
$("#searchInput").addEventListener("input", () => {
  let count = 0;
  for (const link of search.querySelectorAll("[data-topic]")) { link.hidden = !link.dataset.topic.includes($("#searchInput").value.trim().toLowerCase()); if (!link.hidden) count++; }
  $("#searchEmpty").hidden = count > 0;
});
search.querySelector('[data-topic="sliding window"]').addEventListener("click", event => { event.preventDefault(); selectStep(0); search.close(); });
if (!/^#\/sliding-window\/[1-6]$/.test(location.hash)) history.replaceState(null, "", "#/sliding-window/1");
render(true);
