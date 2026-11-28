import { arrayLessonCode, arrayLessonCosts, arrayLessonSteps } from "./array-lesson.mjs";

const NS = "http://www.w3.org/2000/svg";
const $ = selector => document.querySelector(selector);
const diagram = $("#arrayStoryDiagram");
const stepTrack = $("#arrayStorySteps");
const railPrevious = $("#arrayStoryScrollPrevious");
const railNext = $("#arrayStoryScrollNext");
const codeList = $("#arrayStoryCode");
const costList = $("#arrayStoryCosts");
const progressKey = "algo-lab-arrays-visual-progress";
const hashStep = /^(?:#array-step-|#\/arrays\/)([1-6])$/.exec(window.location?.hash || "");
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

const cubeLayer = svgElement("g");
const cubes = new Map();
const slots = [];
let cubeStates = new Map();
let animationFrame = null;
let diagramBuilt = false;

function buildDiagram() {
  const scene = svgElement("g");
  const defs = svgElement("defs");
  const hatch = svgElement("pattern", { id: "arrayStoryHatch", width: 9, height: 9, patternUnits: "userSpaceOnUse" });
  hatch.append(svgElement("rect", { width: 9, height: 9, fill: "#f4ece4" }));
  hatch.append(svgElement("path", { d: "M -2 9 L 9 -2 M 3 12 L 12 3", stroke: "#dd8a75", "stroke-width": 2, fill: "none" }));
  defs.append(hatch);
  scene.append(defs);
  scene.append(svgElement("rect", { class: "diagram-background", x: 0, y: 0, width: 520, height: 550, fill: "#101114" }));
  const grid = svgElement("g", { class: "diagram-grid", stroke: "#292b30", "stroke-width": .7, opacity: .25 });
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

  for (let index = 0; index < 7; index++) {
    const x = 74 + index * 48;
    const y = 204 + index * 24;
    const slot = svgElement("polygon", {
      points: `${x},${y} ${x + 40},${y - 20} ${x + 80},${y} ${x + 40},${y + 20}`,
      fill: "#e9b7a82c", stroke: "#d78a78", "stroke-width": 1.2
    });
    slots.push(slot);
    scene.append(slot);
    label(scene, 66 + index * 48, 246 + index * 24, index, { class: "platform-index" });
  }
  scene.append(cubeLayer);
  diagram.replaceChildren(scene);
  diagramBuilt = true;
}

function makeCube(value) {
  const cube = svgElement("g", { class: "memory-cube", "data-value": value });
  cube.append(svgElement("polygon", { points: "0,0 40,20 40,60 0,40", fill: "#dddcd8", stroke: "#3c3837", "stroke-width": 1.5 }));
  cube.append(svgElement("polygon", { points: "40,20 80,0 80,40 40,60", fill: "url(#arrayStoryHatch)", stroke: "#3c3837", "stroke-width": 1.5 }));
  cube.append(svgElement("polygon", { points: "0,0 40,-20 80,0 40,20", fill: "#f1efea", stroke: "#3c3837", "stroke-width": 1.5 }));
  label(cube, 19, 36, value, { class: "cube-value" });
  cubeLayer.append(cube);
  cubes.set(value, cube);
  return cube;
}

function placeCube(value, state) {
  const cube = cubes.get(value) || makeCube(value);
  cube.setAttribute("transform", `translate(${state.x.toFixed(2)} ${state.y.toFixed(2)})`);
  cube.setAttribute("opacity", state.opacity.toFixed(3));
  cube.classList.toggle("is-active", state.active);
}

function targetStates(step) {
  const states = new Map();
  step.values.forEach((value, index) => {
    if (value === null) return;
    const lift = step.slug === "read" ? (index === 3 ? 74 : 58) : step.slug === "insert" && value === 15 ? 68 : 0;
    states.set(value, { x: 74 + index * 48, y: 163 + index * 24 - lift, opacity: 1, active: step.active.includes(index), index });
  });
  return states;
}

function renderDiagram(step) {
  if (!diagramBuilt) buildDiagram();
  slots.forEach((slot, index) => {
    const active = step.active.includes(index);
    slot.setAttribute("fill", active ? "#f6b5a480" : "#e9b7a82c");
    slot.setAttribute("stroke", active ? "#e86c50" : "#d78a78");
    slot.setAttribute("stroke-width", active ? 1.7 : 1.2);
  });
  const target = targetStates(step);
  if (animationFrame !== null) cancelAnimationFrame(animationFrame);
  const from = new Map(cubeStates);
  const allValues = new Set([...from.keys(), ...target.keys()]);
  for (const value of target.keys()) if (!cubes.has(value)) makeCube(value);
  cubeLayer.replaceChildren(
    ...[...target.keys()].map(value => cubes.get(value)),
    ...[...from.keys()].filter(value => !target.has(value)).map(value => cubes.get(value))
  );
  const reduced = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const animate = typeof requestAnimationFrame === "function" && !reduced;
  if (!animate) {
    for (const value of allValues) {
      if (target.has(value)) placeCube(value, target.get(value));
      else { cubes.get(value)?.remove?.(); cubes.delete(value); }
    }
    cubeStates = target;
  } else {
    const motions = [...allValues].map(value => {
      const end = target.get(value);
      const start = from.get(value) || { ...end, y: end.y - 105, opacity: 0, active: end.active };
      const finish = end || { ...start, y: start.y - 105, opacity: 0 };
      const shift = end && start.index !== undefined && end.index !== start.index;
      const delay = step.slug === "row" ? end.index * 85 : shift ? Math.abs(end.index - start.index) * 75 : 0;
      return { value, start, finish, delay };
    });
    const duration = 780;
    const begun = performance.now();
    const tick = now => {
      const next = new Map();
      for (const motion of motions) {
        const phase = Math.max(0, Math.min(1, (now - begun - motion.delay) / duration));
        const eased = 1 - (1 - phase) ** 3;
        const state = {
          x: motion.start.x + (motion.finish.x - motion.start.x) * eased,
          y: motion.start.y + (motion.finish.y - motion.start.y) * eased,
          opacity: motion.start.opacity + (motion.finish.opacity - motion.start.opacity) * eased,
          active: motion.finish.active,
          index: motion.finish.index
        };
        placeCube(motion.value, state);
        next.set(motion.value, state);
      }
      cubeStates = next;
      if (motions.some(motion => now - begun < duration + motion.delay)) {
        animationFrame = requestAnimationFrame(tick);
      } else {
        animationFrame = null;
        for (const value of allValues) if (!target.has(value)) { cubes.get(value)?.remove?.(); cubes.delete(value); }
        cubeStates = target;
      }
    };
    animationFrame = requestAnimationFrame(tick);
  }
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
  button.addEventListener("click", () => {
    diagram.scrollIntoView?.({ block: "center", behavior: "instant" });
    selectStep(index);
  });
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

function updateRailArrows() {
  const maxScroll = stepTrack.scrollWidth - stepTrack.clientWidth;
  if (Number.isFinite(maxScroll)) {
    railPrevious.disabled = stepTrack.scrollLeft <= 2;
    railNext.disabled = stepTrack.scrollLeft >= maxScroll - 2;
  } else {
    railPrevious.disabled = stepIndex === 0;
    railNext.disabled = stepIndex === arrayLessonSteps.length - 1;
  }
}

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
  stepTrack.scrollTo?.({ left: Math.max(0, (stepIndex - 1) * 129), behavior: "smooth" });
  updateRailArrows();
}

function selectStep(index) {
  if (!Number.isInteger(index) || index < 0 || index >= arrayLessonSteps.length) return;
  stepIndex = index;
  furthestSeen = Math.max(furthestSeen, stepIndex);
  try { localStorage.setItem(progressKey, String(furthestSeen)); } catch { /* Progress remains visible this session. */ }
  try { window.history.replaceState(null, "", `#/arrays/${stepIndex + 1}`); } catch { /* Hash sharing is optional. */ }
  render();
}

window.addEventListener("hashchange", () => {
  const match = /^(?:#array-step-|#\/arrays\/)([1-6])$/.exec(window.location.hash);
  if (!match) return;
  stepIndex = Number(match[1]) - 1;
  render();
});

$("#arrayStoryPrevious").addEventListener("click", () => selectStep(stepIndex - 1));
stepTrack.addEventListener("scroll", updateRailArrows);
railPrevious.addEventListener("click", () => stepTrack.scrollBy?.({ left: -258, behavior: "smooth" }));
railNext.addEventListener("click", () => stepTrack.scrollBy?.({ left: 258, behavior: "smooth" }));
$("#arrayStoryNext").addEventListener("click", () => {
  if (stepIndex < arrayLessonSteps.length - 1) selectStep(stepIndex + 1);
  else $("#visualizer").scrollIntoView({ block: "start" });
});
const searchDialog = $("#arraySearchDialog");
if (searchDialog) {
  const searchInput = $("#arraySearchInput");
  const searchLinks = [...searchDialog.querySelectorAll("[data-topic]")];
  $("#arraySearchToggle").addEventListener("click", () => {
    searchDialog.showModal();
    searchInput.focus();
  });
  $("#arraySearchClose").addEventListener("click", () => searchDialog.close());
  searchInput.addEventListener("input", () => {
    const query = searchInput.value.trim().toLowerCase();
    let matches = 0;
    for (const link of searchLinks) {
      link.hidden = !link.dataset.topic.includes(query);
      if (!link.hidden) matches++;
    }
    $("#arraySearchEmpty").hidden = matches > 0;
  });
  searchLinks[0].addEventListener("click", () => {
    selectStep(0);
    searchDialog.close();
  });
}
render();
