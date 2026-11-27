import { traceStringOperation } from "./string-trace.mjs";
import { loadPractice } from "./practice-library.mjs";

const $ = selector => document.querySelector(selector);
const operations = {
  access: { title: "Read a character", hint: "Go straight to a known position.", label: "Read", detail: "A known position lets you read one character directly.", code: "character = text[index]", complexity: "O(1)", space: "O(1)", unit: "reads" },
  find: { title: "Find the first match", hint: "Compare characters from left to right.", label: "Find first", detail: "A scan stops at the first matching character or at the end.", code: "for i from 0 to length - 1:\n  if text[i] == target: return i\nreturn -1", complexity: "O(n)", space: "O(1)", unit: "comparisons" },
  reverse: { title: "Build a reverse", hint: "Collect characters from right to left.", label: "Reverse", detail: "The original string stays unchanged; a new character list becomes the reverse.", code: "reversed = []\nfor i from length - 1 down to 0:\n  reversed.push(text[i])\nreturn reversed.join('')", complexity: "O(n)", space: "O(n)", unit: "visits" },
  palindrome: { title: "Check a palindrome", hint: "Compare matching positions from both ends.", label: "Palindrome", detail: "Each outside pair must match. One mismatch is enough to stop.", code: "left = 0; right = length - 1\nwhile left < right:\n  if text[left] != text[right]: return false\n  left++; right--\nreturn true", complexity: "O(n)", space: "O(1)", unit: "comparisons" }
};
let operation = "access";
let activeTrace = null;
let step = 0;

function renderCharacters(active = []) {
  const text = $("#stringInput").value;
  const valid = /^[A-Za-z ]{1,24}$/.test(text);
  const chars = valid ? [...text] : [];
  $("#stringLength").textContent = valid ? `${chars.length} ${chars.length === 1 ? "position" : "positions"}` : "Check input";
  const nodes = chars.map((char, index) => {
    const cell = document.createElement("div"); cell.className = `array-cell${active.includes(index) ? " active" : ""}`; cell.setAttribute("role", "listitem"); cell.setAttribute("aria-label", `Index ${index}, ${char === " " ? "space" : char}`);
    const number = document.createElement("span"); number.className = "cell-index"; number.textContent = String(index);
    const value = document.createElement("span"); value.className = "cell-value"; value.textContent = char === " " ? "␣" : char;
    cell.append(number, value); return cell;
  });
  $("#stringCells").replaceChildren(...nodes);
}

function selectOperation(name) {
  operation = name;
  activeTrace = null; $("#stringTracePanel").hidden = true;
  const choice = operations[name];
  document.querySelectorAll(".operation-button").forEach(button => { const selected = button.dataset.operation === name; button.classList.toggle("selected", selected); button.setAttribute("aria-pressed", String(selected)); });
  $("#stringOperationName").textContent = choice.title;
  $("#stringOperationHint").textContent = choice.hint;
  $("#detailTitle").textContent = choice.label;
  $("#detailCopy").textContent = choice.detail;
  $("#stringPseudocode").textContent = choice.code;
  $("#stringRailComplexity").textContent = choice.complexity;
  $("#stringRailComplexity").className = `complexity-pill ${choice.complexity === "O(1)" ? "constant" : "linear"}`;
  $("#stringResultComplexity").textContent = choice.complexity;
  $("#stringIndexField").hidden = name !== "access";
  $("#stringTargetField").hidden = name !== "find";
  $("#stringWorkMetric").textContent = `0 ${choice.unit}`;
  $("#stringSpaceMetric").textContent = choice.space;
  renderCharacters();
  showResult(`${choice.title}. Choose text, then run it.`, false, true);
}

function showResult(message, error = false, neutral = false) {
  $("#stringResultStrip").classList.toggle("error", error);
  $("#stringResultStrip").querySelector(".result-icon").textContent = error ? "!" : neutral ? "·" : "✓";
  $("#stringResult").textContent = message;
}

function renderTrace() {
  const frame = activeTrace.frames[step];
  renderCharacters(frame.active);
  $("#stringTracePosition").textContent = `Step ${step + 1} of ${activeTrace.frames.length}`;
  $("#stringTraceExplanation").textContent = frame.explanation;
  $("#stringTraceCode").textContent = frame.code;
  const nodes = activeTrace.chars.map((char, index) => {
    const node = document.createElement("span"); node.className = `trace-value${frame.active.includes(index) ? " active" : ""}`; node.setAttribute("role", "listitem"); node.setAttribute("aria-label", `Index ${index}: ${char === " " ? "space" : char}`);
    const number = document.createElement("small"); number.textContent = String(index);
    const value = document.createElement("strong"); value.textContent = char === " " ? "␣" : char;
    node.append(number, value); return node;
  });
  $("#stringTraceValues").replaceChildren(...nodes);
  $("#stringTraceOutput").hidden = operation !== "reverse";
  if (operation === "reverse") $("#stringTraceOutput").textContent = `Built so far: ${JSON.stringify(frame.output)}`;
  $("#stringTracePrevious").disabled = step === 0;
  $("#stringTraceNext").disabled = step === activeTrace.frames.length - 1;
}

document.querySelectorAll(".operation-button").forEach(button => button.addEventListener("click", () => selectOperation(button.dataset.operation)));
$("#stringInput").addEventListener("input", () => { activeTrace = null; $("#stringTracePanel").hidden = true; renderCharacters(); $("#stringWorkMetric").textContent = `0 ${operations[operation].unit}`; showResult("Text changed. Run an operation to see the result.", false, true); });
function runStringOperation(event) {
  event?.preventDefault();
  try {
    const index = operation === "access" && $("#stringIndex").value !== "" ? Number($("#stringIndex").value) : undefined;
    const target = operation === "find" ? $("#stringTarget").value : undefined;
    activeTrace = traceStringOperation($("#stringInput").value, operation, { index, target });
    step = 0;
    $("#stringWorkMetric").textContent = `${activeTrace.work} ${operations[operation].unit}`;
    $("#stringSpaceMetric").textContent = activeTrace.space;
    $("#stringResultComplexity").textContent = activeTrace.complexity;
    showResult(activeTrace.result);
    $("#stringTracePanel").hidden = false;
    renderTrace();
  } catch (error) {
    activeTrace = null; $("#stringTracePanel").hidden = true;
    renderCharacters();
    $("#stringWorkMetric").textContent = "No operation run";
    showResult(error.message, true);
  }
}
$("#stringForm").addEventListener("submit", runStringOperation);
$("#stringTracePrevious").addEventListener("click", () => { if (activeTrace && step > 0) { step -= 1; renderTrace(); } });
$("#stringTraceNext").addEventListener("click", () => { if (activeTrace && step < activeTrace.frames.length - 1) { step += 1; renderTrace(); } });
$("#themeToggle").addEventListener("click", event => { const light = document.documentElement.classList.toggle("light-theme"); event.currentTarget.setAttribute("aria-label", light ? "Switch to dark theme" : "Switch to light theme"); try { localStorage.setItem("algo-lab-theme", light ? "light" : "dark"); } catch {} });
$("#sidebarToggle").addEventListener("click", event => { const mobile = matchMedia("(max-width: 760px)").matches; const sidebar = $("#courseSidebar"); if (mobile) sidebar.classList.toggle("open"); else $(".app-shell").classList.toggle("sidebar-hidden"); event.currentTarget.setAttribute("aria-expanded", String(mobile ? sidebar.classList.contains("open") : !$(".app-shell").classList.contains("sidebar-hidden"))); });
window.addEventListener("resize", () => { if (!matchMedia("(max-width: 760px)").matches) $("#courseSidebar").classList.remove("open"); });
try { if (localStorage.getItem("algo-lab-theme") === "light") { document.documentElement.classList.add("light-theme"); $("#themeToggle").setAttribute("aria-label", "Switch to dark theme"); } } catch {}

renderCharacters();
runStringOperation();
const openedAtPractice = window.location?.hash === "#stringPractice";
loadPractice("strings", $("#stringProblemList"), $("#stringsContributionStatus")).then(() => {
  if (openedAtPractice && window.location?.hash === "#stringPractice") $("#stringPractice").scrollIntoView({ block: "start" });
});
