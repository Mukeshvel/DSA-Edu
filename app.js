const initial = [18, 42, 7, 29, 11, 35];
let array = [...initial];
let current = "access";
let highlights = [2];
let entries = [];
let toastTimeout;

const ops = {
  access: {title:"Access an item", hint:"Read the value at a known index.", name:"Access", complexity:"O(1)", detail:"A known index points straight to its slot. No other values need to be checked.", code:"value = array[index]", work:"slot read", index:true},
  update: {title:"Update an item", hint:"Replace the value at an index.", name:"Update", complexity:"O(1)", detail:"With a known index, one slot can be replaced directly. The array length stays the same.", code:"array[index] = value", work:"slot write", index:true, value:true, valueLabel:"New value"},
  insert: {title:"Insert a value", hint:"Choose a position; later items shift right.", name:"Insert", complexity:"O(n)", detail:"The new value goes at the chosen index. Items after it move one slot to the right.", code:"for i = length down to index:\n  array[i + 1] = array[i]\narray[index] = value", work:"items shifted", index:true, value:true, valueLabel:"Value", end:true},
  delete: {title:"Delete an item", hint:"Remove an index; later items shift left.", name:"Delete", complexity:"O(n)", detail:"After removal, every later item slides one slot left to close the gap.", code:"removed = array[index]\nfor i = index to length - 2:\n  array[i] = array[i + 1]", work:"items shifted", index:true},
  search: {title:"Search for a value", hint:"Check values left to right until found.", name:"Search", complexity:"O(n)", detail:"Without a sorted index, search checks items one by one and may inspect the whole array.", code:"for i = 0 to length - 1:\n  if array[i] == target:\n    return i\nreturn -1", work:"comparisons", value:true, valueLabel:"Find value"},
  traverse: {title:"Traverse the array", hint:"Visit each value once and calculate the total.", name:"Traverse", complexity:"O(n)", detail:"A traversal processes each item in order. Work grows by one visit per item.", code:"total = 0\nfor value in array:\n  total += value", work:"items visited"}
};

const $ = selector => document.querySelector(selector);
const cells = $("#arrayCells");
const inputIndex = $("#indexInput");
const inputValue = $("#valueInput");
const sidebar = $("#courseSidebar");
const shell = $(".app-shell");

function renderArray() {
  $("#arrayLength").textContent = `${array.length} ${array.length === 1 ? "item" : "items"}`;
  $("#lastIndex").textContent = array.length ? String(array.length - 1) : "—";
  $("#emptyState").hidden = array.length !== 0;
  cells.hidden = array.length === 0;
  cells.replaceChildren(...array.map((value, index) => {
    const cell = document.createElement("div");
    cell.className = `array-cell${highlights.includes(index) ? " active" : ""}`;
    cell.setAttribute("role", "listitem");
    cell.setAttribute("aria-label", `Index ${index}, value ${value}${highlights.includes(index) ? ", selected" : ""}`);
    const indexLabel = document.createElement("span");
    indexLabel.className = "cell-index";
    indexLabel.textContent = String(index);
    const valueLabel = document.createElement("span");
    valueLabel.className = "cell-value";
    valueLabel.textContent = String(value);
    cell.append(indexLabel, valueLabel);
    return cell;
  }));
}

function showResult(message, error = false) {
  const strip = $("#resultStrip");
  strip.classList.toggle("error", error);
  strip.querySelector(".result-icon").textContent = error ? "!" : "✓";
  $("#resultText").textContent = message;
  $("#resultComplexity").textContent = ops[current].complexity;
}

function chooseOperation(name) {
  current = name;
  const op = ops[name];
  document.querySelectorAll(".operation-button").forEach(button => {
    const selected = button.dataset.operation === name;
    button.classList.toggle("selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  $("#operationName").textContent = op.title;
  $("#operationHint").textContent = op.hint;
  $("#detailTitle").textContent = op.name;
  $("#detailCopy").textContent = op.detail;
  $("#pseudocode").textContent = op.code;
  $("#railComplexity").textContent = op.complexity;
  $("#railComplexity").className = `complexity-pill ${op.complexity === "O(1)" ? "constant" : "linear"}`;
  $("#workMetric").textContent = `0 ${op.work}`;
  $("#indexField").hidden = !op.index;
  $("#valueField").hidden = !op.value;
  if (op.valueLabel) $("#valueLabel").textContent = op.valueLabel;
  if (name === "access" || name === "update" || name === "delete") inputIndex.value = array.length ? String(Math.min(2, array.length - 1)) : "0";
  if (name === "insert") inputIndex.value = String(array.length);
  if (name === "update") inputValue.value = "24";
  if (name === "insert") inputValue.value = "24";
  if (name === "search") inputValue.value = "29";
  highlights = [];
  renderArray();
  showResult(`${op.title}. Choose values, then run it.`);
}

function indexValue(allowEnd = false) {
  const index = Number(inputIndex.value);
  const max = allowEnd ? array.length : array.length - 1;
  if (!Number.isInteger(index) || index < 0 || index > max) {
    throw new Error(allowEnd ? `Use an index from 0 to ${array.length}.` : array.length ? `Use an index from 0 to ${array.length - 1}.` : "The array is empty. Insert a value first.");
  }
  return index;
}

function numericValue() {
  if (inputValue.value.trim() === "") throw new Error("Enter a numeric value first.");
  const value = Number(inputValue.value);
  if (!Number.isFinite(value)) throw new Error("Enter a valid number.");
  return value;
}

function run(event) {
  event.preventDefault();
  const op = ops[current];
  let work = 0;
  let result;
  highlights = [];
  try {
    if (current === "access") {
      const i = indexValue(); highlights = [i]; work = 1; result = `Index ${i} contains ${array[i]}.`;
    } else if (current === "update") {
      const i = indexValue(), value = numericValue(), old = array[i];
      array[i] = value; highlights = [i]; work = 1; result = `Updated index ${i}: ${old} → ${value}.`;
    } else if (current === "insert") {
      const i = indexValue(true), value = numericValue();
      work = array.length - i; array.splice(i, 0, value); highlights = [i]; result = `Inserted ${value} at index ${i}; shifted ${work} ${work === 1 ? "item" : "items"}.`;
    } else if (current === "delete") {
      const i = indexValue(), removed = array[i];
      work = array.length - i - 1; array.splice(i, 1); highlights = array.length ? [Math.min(i, array.length - 1)] : [];
      result = `Removed ${removed} from index ${i}; shifted ${work} ${work === 1 ? "item" : "items"}.`;
    } else if (current === "search") {
      const target = numericValue(); let found = -1;
      for (let i = 0; i < array.length; i++) { work++; highlights.push(i); if (array[i] === target) { found = i; break; } }
      result = found >= 0 ? `Found ${target} at index ${found} after ${work} ${work === 1 ? "check" : "checks"}.` : array.length ? `${target} was not found after ${work} checks.` : "The array is empty; there were no values to check.";
    } else {
      let total = 0;
      for (let i = 0; i < array.length; i++) { highlights.push(i); total += array[i]; work++; }
      result = array.length ? `Visited ${work} items. Their total is ${total}.` : "The array is empty; there were no items to visit.";
    }
    renderArray();
    showResult(result);
    $("#workMetric").textContent = `${work} ${op.work}`;
    addHistory(op.name, `${work} ${op.work}`, current === "access" ? String(array[Number(inputIndex.value)]) : current === "search" ? (result.startsWith("Found") ? "found" : "not found") : "done");
    inputIndex.max = String(array.length);
    if (current === "insert") inputIndex.value = String(Math.min(Number(inputIndex.value), array.length));
    if (current === "delete") inputIndex.value = String(Math.min(Number(inputIndex.value), Math.max(0, array.length - 1)));
  } catch (error) {
    highlights = [];
    renderArray();
    showResult(error.message, true);
    $("#workMetric").textContent = "No operation run";
  }
}

function addHistory(name, work, outcome) {
  entries.unshift({name, work, outcome});
  entries = entries.slice(0, 12);
  renderHistory();
}

function renderHistory() {
  const list = $("#historyList");
  if (!entries.length) {
    const empty = document.createElement("li"); empty.className = "history-empty"; empty.textContent = "Run an operation to add it here."; list.replaceChildren(empty); return;
  }
  list.replaceChildren(...entries.map((entry, index) => {
    const row = document.createElement("li"); row.className = "history-item";
    const n = document.createElement("span"); n.className = "history-index"; n.textContent = String(entries.length - index).padStart(2, "0");
    const title = document.createElement("span"); title.className = "history-op"; title.textContent = entry.name;
    const detail = document.createElement("span"); detail.className = "history-result"; detail.textContent = `${entry.work} · ${entry.outcome}`;
    row.append(n, title, detail); return row;
  }));
}

function toast(message) {
  const element = $("#toast"); element.textContent = message; element.classList.add("visible");
  clearTimeout(toastTimeout); toastTimeout = setTimeout(() => element.classList.remove("visible"), 1800);
}

document.querySelectorAll(".operation-button").forEach(button => button.addEventListener("click", () => chooseOperation(button.dataset.operation)));
$("#operationForm").addEventListener("submit", run);
$("#resetArray").addEventListener("click", () => {
  array = [...initial]; highlights = []; renderArray(); showResult("Sample array restored."); $("#workMetric").textContent = `0 ${ops[current].work}`; toast("Sample array restored.");
});
$("#clearHistory").addEventListener("click", () => { entries = []; renderHistory(); toast("Operation history cleared."); });
$("#themeToggle").addEventListener("click", event => {
  const light = document.documentElement.classList.toggle("light-theme");
  event.currentTarget.setAttribute("aria-label", light ? "Switch to dark theme" : "Switch to light theme");
  event.currentTarget.title = light ? "Switch to dark theme" : "Switch to light theme";
  try { localStorage.setItem("algo-lab-theme", light ? "light" : "dark"); } catch { /* Theme remains available for this session. */ }
});
$("#sidebarToggle").addEventListener("click", event => {
  const mobile = matchMedia("(max-width: 760px)").matches;
  if (mobile) sidebar.classList.toggle("open"); else shell.classList.toggle("sidebar-hidden");
  const expanded = mobile ? sidebar.classList.contains("open") : !shell.classList.contains("sidebar-hidden");
  event.currentTarget.setAttribute("aria-expanded", String(expanded));
});
window.addEventListener("resize", () => { if (!matchMedia("(max-width: 760px)").matches) sidebar.classList.remove("open"); });

try {
  if (localStorage.getItem("algo-lab-theme") === "light") {
    document.documentElement.classList.add("light-theme");
    $("#themeToggle").setAttribute("aria-label", "Switch to dark theme");
  }
} catch { /* No persistence is required for interaction. */ }

renderArray();

const problemDialog = $("#problemDialog");
const problemForm = $("#problemForm");
const walkthroughFields = $("#walkthroughFields");
const addStepButton = $("#addWalkthroughStep");
const submitProblemButton = $("#submitProblem");
let walkthroughCount = 0;

function refreshWalkthroughLabels() {
  const steps = [...walkthroughFields.querySelectorAll(".walkthrough-step")];
  steps.forEach((step, index) => {
    step.querySelector(".step-number").textContent = `STEP ${String(index + 1).padStart(2, "0")}`;
    const remove = step.querySelector(".remove-step");
    remove.hidden = steps.length <= 3;
  });
  walkthroughCount = steps.length;
  addStepButton.disabled = walkthroughCount >= 12;
}

function addWalkthroughField() {
  if (walkthroughCount >= 12) return;
  const fieldset = document.createElement("fieldset");
  fieldset.className = "walkthrough-step";
  const legend = document.createElement("legend");
  legend.className = "step-number";
  fieldset.append(legend);

  const makeField = (labelText, name, tagName, attributes = {}) => {
    const label = document.createElement("label");
    label.className = "contribution-field step-field";
    const caption = document.createElement("span");
    caption.textContent = labelText;
    const input = document.createElement(tagName);
    input.name = name;
    Object.entries(attributes).forEach(([key, value]) => input.setAttribute(key, value));
    label.append(caption, input);
    fieldset.append(label);
  };

  makeField("Step title", "stepTitle", "input", { required: "", maxlength: "90", placeholder: "Track what the current value represents" });
  makeField("Explanation", "stepExplanation", "textarea", { required: "", maxlength: "900", rows: "2", placeholder: "Explain the decision in this step." });
  makeField("Code at this point (optional)", "stepCode", "textarea", { maxlength: "4000", rows: "3", spellcheck: "false", placeholder: "Show the small code change or relevant lines." });

  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "text-button remove-step";
  remove.textContent = "Remove step";
  remove.addEventListener("click", () => { if (walkthroughCount > 3) { fieldset.remove(); refreshWalkthroughLabels(); } });
  fieldset.append(remove);
  walkthroughFields.append(fieldset);
  refreshWalkthroughLabels();
}

function renderProblem(problem) {
  const article = document.createElement("article");
  article.className = "problem-entry";
  const head = document.createElement("div");
  head.className = "problem-entry-head";
  const title = document.createElement("h3");
  title.textContent = problem.title;
  const difficulty = document.createElement("span");
  difficulty.className = `difficulty-pill ${String(problem.difficulty).toLowerCase()}`;
  difficulty.textContent = problem.difficulty;
  head.append(title, difficulty);

  const approach = document.createElement("p");
  approach.className = "problem-approach";
  approach.textContent = problem.approach;
  const link = document.createElement("a");
  link.className = "problem-link";
  link.href = problem.url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.textContent = "Open the problem on LeetCode";
  article.append(head, approach, link);

  const details = document.createElement("details");
  details.className = "problem-solution";
  const summary = document.createElement("summary");
  summary.textContent = `Read the ${problem.language} walkthrough`;
  const solution = document.createElement("pre");
  const code = document.createElement("code");
  code.textContent = problem.solutionCode;
  solution.append(code);
  const steps = document.createElement("ol");
  steps.className = "problem-walkthrough";
  for (const item of problem.walkthrough || []) {
    const li = document.createElement("li");
    const stepTitle = document.createElement("strong");
    stepTitle.textContent = item.title;
    const explanation = document.createElement("p");
    explanation.textContent = item.explanation;
    li.append(stepTitle, explanation);
    if (item.code) {
      const stepCode = document.createElement("pre");
      const stepCodeText = document.createElement("code");
      stepCodeText.textContent = item.code;
      stepCode.append(stepCodeText);
      li.append(stepCode);
    }
    steps.append(li);
  }
  details.append(summary, steps, solution);
  article.append(details);
  return article;
}

function renderProblems(problems) {
  const list = $("#problemList");
  list.replaceChildren();
  if (!problems.length) {
    const empty = document.createElement("p");
    empty.className = "problem-empty";
    empty.textContent = "No array problems have been published yet. The lesson and simulator are ready; reviewed problems will appear here.";
    list.append(empty);
    return;
  }
  problems.forEach(problem => list.append(renderProblem(problem)));
}

function setContributionState(data) {
  const status = $("#contributionStatus");
  if (data.accepting && Number.isInteger(data.limit)) {
    status.textContent = `Problem suggestions are open. ${data.publishedCount} of ${data.limit} published entries; open reviews also count toward the cap.`;
    $("#openProblemDialog").disabled = false;
  } else {
    status.textContent = Number.isInteger(data.limit) && data.publishedCount >= data.limit
      ? "The owner-set problem limit for this topic has been reached."
      : "Problem suggestions are closed until the owner sets the per-topic limit and server GitHub credentials.";
    $("#openProblemDialog").disabled = true;
  }
}

async function loadProblems() {
  try {
    const response = await fetch("/api/problem-submissions?topic=arrays", { headers: { Accept: "application/json" } });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || "Published problems could not be loaded.");
    renderProblems(data.problems || []);
    setContributionState(data);
  } catch (error) {
    renderProblems([]);
    $("#contributionStatus").textContent = error.message || "The problem library is temporarily unavailable.";
    $("#openProblemDialog").disabled = true;
  }
}

function showFormMessage(message, kind = "") {
  const feedback = $("#formFeedback");
  feedback.className = `form-feedback ${kind}`;
  feedback.replaceChildren();
  if (typeof message === "string") feedback.textContent = message;
  else feedback.append(message);
}

addWalkthroughField();
addWalkthroughField();
addWalkthroughField();
$("#openProblemDialog").addEventListener("click", () => problemDialog.showModal());
$("#closeProblemDialog").addEventListener("click", () => problemDialog.close());
$("#cancelProblemDialog").addEventListener("click", () => problemDialog.close());
problemDialog.addEventListener("click", event => { if (event.target === problemDialog) problemDialog.close(); });
addStepButton.addEventListener("click", addWalkthroughField);

problemForm.addEventListener("submit", async event => {
  event.preventDefault();
  if (!problemForm.reportValidity()) return;
  const form = new FormData(problemForm);
  const payload = {
    topic: "arrays",
    title: String(form.get("title") || "").trim(),
    url: String(form.get("url") || "").trim(),
    difficulty: String(form.get("difficulty") || ""),
    approach: String(form.get("approach") || "").trim(),
    language: String(form.get("language") || ""),
    solutionCode: String(form.get("solutionCode") || ""),
    website: String(form.get("website") || ""),
    walkthrough: [...walkthroughFields.querySelectorAll(".walkthrough-step")].map(step => ({
      title: step.querySelector('[name="stepTitle"]').value.trim(),
      explanation: step.querySelector('[name="stepExplanation"]').value.trim(),
      code: step.querySelector('[name="stepCode"]').value
    }))
  };

  submitProblemButton.disabled = true;
  showFormMessage("Validating the entry and opening a review request…");
  try {
    const response = await fetch("/api/problem-submissions?topic=arrays", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload)
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || "The suggestion could not be submitted.");
    const note = document.createElement("span");
    note.append(document.createTextNode("Submitted for review. "));
    const link = document.createElement("a");
    link.href = result.pullRequestUrl;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "View pull request";
    note.append(link);
    showFormMessage(note, "success");
    problemForm.reset();
    [...walkthroughFields.querySelectorAll(".walkthrough-step")].slice(3).forEach(step => step.remove());
    walkthroughFields.querySelectorAll(".walkthrough-step").forEach(step => step.querySelectorAll("input, textarea").forEach(input => { input.value = ""; }));
    refreshWalkthroughLabels();
  } catch (error) {
    showFormMessage(error.message || "The suggestion could not be submitted.", "error");
  } finally {
    submitProblemButton.disabled = false;
  }
});

loadProblems();
