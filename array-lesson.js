import { arrayLessonCode, arrayLessonCosts, arrayLessonSteps } from "./array-lesson.mjs";

const NS = "http://www.w3.org/2000/svg";
const $ = selector => document.querySelector(selector);
const diagram = $("#arrayStoryDiagram");
const stepTrack = $("#arrayStorySteps");
const codeList = $("#arrayStoryCode");
const costList = $("#arrayStoryCosts");
const progressKey = "algo-lab-arrays-visual-progress";
const hashStep = /^#array-step-([1-6])$/.exec(window.location?.hash || "");
let stepIndex = hashStep ? Number(hashStep[1]) - 1 : 0;
let furthestSeen = 0;
try {
  const saved = Number(localStorage.getItem(progressKey));
  if (Number.isInteger(saved) && saved >= 0 && saved < arrayLessonSteps.length) furthestSeen = saved;
} catch { /* The lesson works without storage. */ }

function svgElement(name, attributes = {}, content) {
  const element = document.createElementNS(NS, name);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, String(value));
  if (content !== undefined) element.textContent = String(content);
  return element;
}

function label(parent, x, y, value, attributes = {}) {
  parent.append(svgElement("text", { x, y, "text-anchor": "middle", ...attributes }, value));
}

function renderDiagram(step) {
  const scene = svgElement("g");
  const defs = svgElement("defs");
  const hatch = svgElement("pattern", { id: "arrayStoryHatch", width: 9, height: 9, patternUnits: "userSpaceOnUse" });
  hatch.append(svgElement("rect", { width: 9, height: 9, fill: "#f4ece4" }));
  hatch.append(svgElement("path", { d: "M -2 9 L 9 -2 M 3 12 L 12 3", stroke: "#dd8a75", "stroke-width": 2, fill: "none" }));
  defs.append(hatch);
  scene.append(defs);
  scene.append(svgElement("rect", { x: 0, y: 0, width: 520, height: 550, fill: "#101114" }));
  const grid = svgElement("g", { stroke: "#292b30", "stroke-width": .8, opacity: .5 });
  for (let line = -18; line <= 32; line++) {
    const offset = line * 26;
    grid.append(svgElement("path", { d: `M ${offset} 0 L ${offset + 520} 550` }));
    grid.append(svgElement("path", { d: `M ${offset} 550 L ${offset + 520} 0` }));
  }
  scene.append(grid);

  // A seven-cell strip, with a chalk top, numbered dark front, and hatched edge.
  scene.append(svgElement("polygon", { points: "34,221 390,395 390,425 34,251", fill: "#303238", stroke: "#373940", "stroke-width": 1.5 }));
  scene.append(svgElement("polygon", { points: "390,395 480,351 480,382 390,425", fill: "url(#arrayStoryHatch)", stroke: "#c87965", "stroke-width": 1.5 }));
  scene.append(svgElement("polygon", { points: "34,221 124,177 480,351 390,395", fill: "#eeeae3", stroke: "#f7f4ed", "stroke-width": 1.5 }));

  step.values.forEach((value, index) => {
    const x = 74 + index * 48;
    const y = 204 + index * 24;
    const selected = step.active.includes(index);
    scene.append(svgElement("polygon", {
      points: `${x},${y} ${x + 40},${y - 20} ${x + 80},${y} ${x + 40},${y + 20}`,
      fill: selected ? "#f6b5a480" : "#e9b7a82c",
      stroke: selected ? "#e86c50" : "#d78a78",
      "stroke-width": selected ? 1.7 : 1.2
    }));
    label(scene, 66 + index * 48, 246 + index * 24, index, { class: "platform-index" });
  });

  function drawCube(index, value, lift = 0, ghost = false) {
    const x = 74 + index * 48;
    const y = 163 + index * 24 - lift;
    const selected = step.active.includes(index);
    const cube = svgElement("g", { class: "memory-cube", opacity: ghost ? .38 : 1, style: `animation-delay:${index * 35}ms` });
    cube.append(svgElement("polygon", { points: `${x},${y} ${x + 40},${y + 20} ${x + 40},${y + 60} ${x},${y + 40}`, fill: selected ? "#f1d2c8" : "#dddcd8", stroke: "#3c3837", "stroke-width": 1.5 }));
    cube.append(svgElement("polygon", { points: `${x + 40},${y + 20} ${x + 80},${y} ${x + 80},${y + 40} ${x + 40},${y + 60}`, fill: selected ? "#e9a28c" : "url(#arrayStoryHatch)", stroke: "#3c3837", "stroke-width": 1.5 }));
    cube.append(svgElement("polygon", { points: `${x},${y} ${x + 40},${y - 20} ${x + 80},${y} ${x + 40},${y + 20}`, fill: selected ? "#f4c0af" : "#f1efea", stroke: "#3c3837", "stroke-width": 1.5 }));
    label(cube, x + 19, y + 36, value, { class: "cube-value" });
    scene.append(cube);
  }

  step.values.forEach((value, index) => {
    if (value === null) return;
    drawCube(index, value, step.slug === "insert" && index === 2 ? 74 : 0);
  });
  if (step.slug === "remove") drawCube(1, 12, 76, true);
  if (step.slug === "read") {
    const x = 74 + 3 * 48;
    const y = 163 + 3 * 24;
    scene.append(svgElement("circle", { cx: x + 40, cy: y - 1, r: 6, fill: "#e8694e", stroke: "#7c2d1e", "stroke-width": 2 }));
  }
  diagram.replaceChildren(scene);
  diagram.setAttribute("aria-label", `${step.title}. Seven array cells: ${step.values.map((value, index) => `index ${index} ${value === null ? "empty" : value}`).join(", ")}. ${step.diagramLabel}.`);
  $("#arrayStoryDiagramCaption").textContent = step.diagramLabel;
}

const stepButtons = arrayLessonSteps.map((step, index) => {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "story-step-button";
  const number = document.createElement("span"); number.className = "story-step-number"; number.textContent = String(index + 1);
  const name = document.createElement("span"); name.className = "story-step-name"; name.textContent = step.label;
  button.append(number, name);
  button.addEventListener("click", () => selectStep(index));
  return button;
});
stepTrack.replaceChildren(...stepButtons);

function renderCode(step) {
  codeList.replaceChildren(...arrayLessonCode.map((line, index) => {
    const row = document.createElement("div");
    row.className = `story-code-line${step.codeLines.includes(index + 1) ? " is-active" : ""}`;
    const number = document.createElement("span"); number.className = "story-code-number"; number.textContent = String(index + 1);
    const code = document.createElement("code"); code.textContent = line || " ";
    row.append(number, code);
    return row;
  }));
  const firstLine = step.codeLines[0] || 1;
  codeList.scrollTop = Math.max(0, (firstLine - 2) * 19);
}

const costRows = arrayLessonCosts.map(cost => {
  const row = document.createElement("div"); row.className = "story-cost-row";
  const label = document.createElement("span"); label.textContent = cost.label;
  const value = document.createElement("strong"); value.textContent = cost.value;
  row.append(label, value);
  costList.append(row);
  return row;
});

function render() {
  const step = arrayLessonSteps[stepIndex];
  renderDiagram(step);
  $("#arrayStoryPosition").textContent = `Step ${stepIndex + 1} of ${arrayLessonSteps.length}`;
  $("#arrayStoryProgress").textContent = `STEP ${stepIndex + 1} / ${arrayLessonSteps.length}`;
  $("#arrayStoryBadge").textContent = step.category;
  $("#arrayStoryTitle").textContent = step.title;
  $("#arrayStoryCopyOne").textContent = step.paragraphs[0];
  $("#arrayStoryCopyTwo").textContent = step.paragraphs[1];
  $("#arrayStoryNoteLabel").textContent = step.noteLabel;
  $("#arrayStoryNote").textContent = step.note;
  $("#arrayStoryPrevious").disabled = stepIndex === 0;
  $("#arrayStoryNext").textContent = stepIndex === arrayLessonSteps.length - 1 ? "Open interactive lab →" : `Next: ${arrayLessonSteps[stepIndex + 1].label} →`;
  stepButtons.forEach((button, index) => {
    button.classList.toggle("is-active", index === stepIndex);
    button.classList.toggle("is-seen", index < stepIndex || index <= furthestSeen);
    if (index === stepIndex) button.setAttribute("aria-current", "step");
    else button.removeAttribute("aria-current");
  });
  renderCode(step);
  costRows.forEach((row, index) => row.classList.toggle("is-active", arrayLessonCosts[index].id === step.cost));
}

function selectStep(index) {
  if (!Number.isInteger(index) || index < 0 || index >= arrayLessonSteps.length) return;
  stepIndex = index;
  furthestSeen = Math.max(furthestSeen, stepIndex);
  try { localStorage.setItem(progressKey, String(furthestSeen)); } catch { /* Progress remains visible this session. */ }
  try { window.history.replaceState(null, "", `#array-step-${stepIndex + 1}`); } catch { /* Hash sharing is optional. */ }
  render();
}

$("#arrayStoryPrevious").addEventListener("click", () => selectStep(stepIndex - 1));
$("#arrayStoryNext").addEventListener("click", () => {
  if (stepIndex < arrayLessonSteps.length - 1) selectStep(stepIndex + 1);
  else $("#visualizer").scrollIntoView({ block: "start" });
});
render();
