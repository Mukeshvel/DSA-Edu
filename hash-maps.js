import { traceHashMapOperation } from "./hash-map-trace.mjs";
import { loadPractice } from "./practice-library.mjs";

const $ = selector => document.querySelector(selector);
const initial = [["apple", 2], ["pear", 1], ["kiwi", 3]];
let entries = initial.map(pair => [...pair]);
let operation = "put";
let activeTrace = null;
let step = 0;
const operations = {
  put: { title: "Store or update a pair", hint: "A key can hold one value.", label: "Store", detail: "Store a value under a key. If the key exists, replace its old value.", code: "map.set(key, value)", complexity: "O(1) avg", space: "O(1) per new pair", unit: "key operation", plural: "key operations" },
  get: { title: "Read a key", hint: "Ask whether the key exists, then read it.", label: "Read", detail: "A key lookup returns its value or reports that the key is absent.", code: "if map.has(key):\n  return map.get(key)\nreturn missing", complexity: "O(1) avg", space: "O(1)", unit: "key lookup", plural: "key lookups" },
  delete: { title: "Delete a key", hint: "Remove one pair if the key exists.", label: "Delete", detail: "Deleting a key removes its pair. An absent key leaves the map unchanged.", code: "map.delete(key)", complexity: "O(1) avg", space: "O(1)", unit: "key operation", plural: "key operations" },
  frequency: { title: "Count letters", hint: "Build a fresh map from a lowercase word.", label: "Count", detail: "Visit each letter once and update the count stored under that letter.", code: "counts = new Map()\nfor char in word:\n  counts.set(char, (counts.get(char) || 0) + 1)", complexity: "O(n) avg", space: "O(k)", unit: "letter visited", plural: "letters visited" }
};
const workText = (count, choice) => `${count} ${count === 1 ? choice.unit : choice.plural}`;

function pairNodes(pairs, activeKeys) {
  return pairs.map(([key, value]) => {
    const pair = document.createElement("div"); pair.className = `map-pair${activeKeys.includes(key) ? " active" : ""}`; pair.setAttribute("role", "listitem"); pair.setAttribute("aria-label", `${key}: ${value}`);
    const name = document.createElement("span"); name.className = "map-key"; name.textContent = key;
    const arrow = document.createElement("span"); arrow.className = "map-arrow"; arrow.textContent = "→"; arrow.setAttribute("aria-hidden", "true");
    const number = document.createElement("strong"); number.className = "map-value"; number.textContent = String(value);
    pair.append(name, arrow, number); return pair;
  });
}

function renderMap(activeKeys = []) {
  $("#mapPairs").replaceChildren(...pairNodes(entries, activeKeys));
  $("#mapEmpty").hidden = entries.length !== 0;
  $("#mapSize").textContent = `${entries.length} ${entries.length === 1 ? "pair" : "pairs"}`;
}

function showResult(message, error = false, neutral = false) {
  $("#mapResultStrip").classList.toggle("error", error);
  $("#mapResultStrip").querySelector(".result-icon").textContent = error ? "!" : neutral ? "·" : "✓";
  $("#mapResult").textContent = message;
}

function selectOperation(name) {
  operation = name; activeTrace = null; $("#mapTracePanel").hidden = true;
  const choice = operations[name];
  document.querySelectorAll(".operation-button").forEach(button => { const selected = button.dataset.operation === name; button.classList.toggle("selected", selected); button.setAttribute("aria-pressed", String(selected)); });
  $("#mapOperationName").textContent = choice.title;
  $("#mapOperationHint").textContent = choice.hint;
  $("#detailTitle").textContent = choice.label;
  $("#detailCopy").textContent = choice.detail;
  $("#mapPseudocode").textContent = choice.code;
  $("#mapRailComplexity").textContent = choice.complexity;
  $("#mapRailComplexity").className = `complexity-pill ${name === "frequency" ? "linear" : "constant"}`;
  $("#mapResultComplexity").textContent = choice.complexity;
  $("#mapKeyField").hidden = name === "frequency";
  $("#mapValueField").hidden = name !== "put";
  $("#mapWordField").hidden = name !== "frequency";
  $("#mapWorkMetric").textContent = workText(0, choice);
  $("#mapSpaceMetric").textContent = choice.space;
  renderMap();
  showResult(`${choice.title}. Choose input, then run it.`, false, true);
}

function renderTrace() {
  const frame = activeTrace.frames[step];
  $("#mapTracePosition").textContent = `Step ${step + 1} of ${activeTrace.frames.length}`;
  $("#mapTraceExplanation").textContent = frame.explanation;
  $("#mapTraceCode").textContent = frame.code;
  $("#mapTracePairs").replaceChildren(...pairNodes(frame.entries, frame.activeKeys));
  $("#mapTracePrevious").disabled = step === 0;
  $("#mapTraceNext").disabled = step === activeTrace.frames.length - 1;
}

document.querySelectorAll(".operation-button").forEach(button => button.addEventListener("click", () => selectOperation(button.dataset.operation)));
$("#mapForm").addEventListener("submit", event => {
  event.preventDefault();
  try {
    const key = $("#mapKeyInput").value;
    const rawValue = $("#mapValueInput").value;
    const value = rawValue === "" ? NaN : Number(rawValue);
    const text = $("#mapWordInput").value;
    const trace = traceHashMapOperation(entries, operation, { key, value, text });
    entries = trace.entries;
    activeTrace = trace;
    step = 0;
    const lastFocus = [...trace.frames].reverse().find(frame => frame.activeKeys.length);
    renderMap(lastFocus ? lastFocus.activeKeys : []);
    $("#mapWorkMetric").textContent = workText(trace.work, operations[operation]);
    $("#mapSpaceMetric").textContent = trace.space;
    $("#mapResultComplexity").textContent = trace.complexity;
    showResult(trace.result);
    $("#mapTracePanel").hidden = false;
    renderTrace();
  } catch (error) {
    activeTrace = null; $("#mapTracePanel").hidden = true;
    renderMap();
    $("#mapWorkMetric").textContent = "No operation run";
    showResult(error.message, true);
  }
});
$("#mapTracePrevious").addEventListener("click", () => { if (activeTrace && step > 0) { step -= 1; renderTrace(); } });
$("#mapTraceNext").addEventListener("click", () => { if (activeTrace && step < activeTrace.frames.length - 1) { step += 1; renderTrace(); } });
$("#mapReset").addEventListener("click", () => { entries = initial.map(pair => [...pair]); activeTrace = null; $("#mapTracePanel").hidden = true; renderMap(); $("#mapWorkMetric").textContent = workText(0, operations[operation]); showResult("Sample map restored."); });
$("#themeToggle").addEventListener("click", event => { const light = document.documentElement.classList.toggle("light-theme"); event.currentTarget.setAttribute("aria-label", light ? "Switch to dark theme" : "Switch to light theme"); try { localStorage.setItem("algo-lab-theme", light ? "light" : "dark"); } catch {} });
$("#sidebarToggle").addEventListener("click", event => { const mobile = matchMedia("(max-width: 760px)").matches; const sidebar = $("#courseSidebar"); if (mobile) sidebar.classList.toggle("open"); else $(".app-shell").classList.toggle("sidebar-hidden"); event.currentTarget.setAttribute("aria-expanded", String(mobile ? sidebar.classList.contains("open") : !$(".app-shell").classList.contains("sidebar-hidden"))); });
window.addEventListener("resize", () => { if (!matchMedia("(max-width: 760px)").matches) $("#courseSidebar").classList.remove("open"); });
try { if (localStorage.getItem("algo-lab-theme") === "light") { document.documentElement.classList.add("light-theme"); $("#themeToggle").setAttribute("aria-label", "Switch to dark theme"); } } catch {}

renderMap();
loadPractice("hash-maps", $("#mapProblemList"), $("#mapContributionStatus"));
