import test from "node:test";
import assert from "node:assert/strict";

class Element {
  constructor(tag = "div") {
    this.tagName = tag; this.children = []; this.listeners = {}; this.attributes = {}; this.dataset = {};
    this.className = ""; this.textContent = ""; this.value = ""; this.hidden = false; this.disabled = false;
    this.classList = {
      contains: name => this.className.split(/\s+/).includes(name),
      add: name => { if (!this.classList.contains(name)) this.className = `${this.className} ${name}`.trim(); },
      remove: name => { this.className = this.className.split(/\s+/).filter(item => item !== name).join(" "); },
      toggle: (name, force) => { const on = force === undefined ? !this.classList.contains(name) : force; if (on) this.classList.add(name); else this.classList.remove(name); return on; }
    };
  }
  append(...items) { for (const item of items) { item.parent = this; this.children.push(item); } }
  replaceChildren(...items) { this.children = []; this.append(...items); }
  setAttribute(name, value) { this.attributes[name] = String(value); }
  addEventListener(name, fn) { (this.listeners[name] ||= []).push(fn); }
  fire(name) { for (const fn of this.listeners[name] || []) fn({ preventDefault() {}, currentTarget: this, target: this }); }
  click() { if (!this.disabled) this.fire("click"); }
  querySelectorAll(selector) { const found = []; const visit = element => { for (const child of element.children) { if (selector.startsWith(".") ? child.classList.contains(selector.slice(1)) : child.tagName === selector) found.push(child); visit(child); } }; visit(this); return found; }
  querySelector(selector) { return this.querySelectorAll(selector)[0] || null; }
}

test("the Strings page runs a palindrome trace, navigates it, and renders practice", async () => {
  const ids = new Map();
  for (const name of "sidebarToggle courseSidebar themeToggle stringInput stringLength stringCells stringOperationName stringOperationHint detailTitle detailCopy stringPseudocode stringRailComplexity stringResultComplexity stringIndexField stringTargetField stringWorkMetric stringSpaceMetric stringResultStrip stringResult stringTracePanel stringTracePosition stringTraceExplanation stringTraceCode stringTraceValues stringTraceOutput stringTracePrevious stringTraceNext stringForm stringIndex stringTarget stringProblemList stringsContributionStatus".split(" ")) ids.set(name, new Element());
  ids.get("stringInput").value = "level"; ids.get("stringIndex").value = "2"; ids.get("stringTarget").value = "e"; ids.get("stringTracePanel").hidden = true;
  const icon = new Element(); icon.className = "result-icon"; ids.get("stringResultStrip").append(icon);
  const buttons = ["access", "find", "reverse", "palindrome"].map(operation => { const button = new Element("button"); button.className = "operation-button"; button.dataset.operation = operation; return button; });
  const shell = new Element();
  globalThis.document = { documentElement: new Element(), createElement: tag => new Element(tag), querySelector: selector => selector === ".app-shell" ? shell : ids.get(selector.slice(1)), querySelectorAll: selector => selector === ".operation-button" ? buttons : [] };
  globalThis.window = { addEventListener() {} };
  globalThis.matchMedia = () => ({ matches: false });
  globalThis.localStorage = { getItem: () => null, setItem() {} };
  globalThis.fetch = async () => ({ ok: true, json: async () => ({ problems: [{ title: "Length of Last Word", difficulty: "Easy", approach: "Scan from the right.", url: "https://leetcode.com/problems/length-of-last-word/", language: "JavaScript", walkthrough: [{ title: "Start", explanation: "Start at the right.", code: "let i = s.length - 1;" }, { title: "Count", explanation: "Count letters.", code: "length++;" }], solutionCode: "return 4;" }], publishedCount: 1, pendingCount: 0, accepting: false, availability: "not_configured" }) });
  await import("../strings.js");
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(ids.get("stringProblemList").children.length, 1);
  const firstProblem = ids.get("stringProblemList").children[0];
  assert.match(firstProblem.querySelector("summary").textContent, /JavaScript solution/);
  assert.equal(firstProblem.querySelector("details").open, true);
  assert.equal(firstProblem.querySelector(".practice-step-position").textContent, "Step 1 of 2");
  firstProblem.querySelector(".practice-step-controls").querySelectorAll("button")[1].click();
  assert.equal(firstProblem.querySelector(".practice-step-position").textContent, "Step 2 of 2");
  assert.equal(firstProblem.querySelector(".practice-step-title").textContent, "Count");
  assert.equal(ids.get("stringTracePanel").hidden, false);
  buttons.find(button => button.dataset.operation === "palindrome").click();
  ids.get("stringForm").fire("submit");
  assert.match(ids.get("stringResult").textContent, /same forwards and backwards/);
  assert.equal(ids.get("stringTracePanel").hidden, false);
  assert.equal(ids.get("stringTracePosition").textContent, "Step 1 of 4");
  ids.get("stringTraceNext").click();
  assert.match(ids.get("stringTraceExplanation").textContent, /index 0/);
  ids.get("stringInput").value = "lamp"; ids.get("stringInput").fire("input");
  assert.equal(ids.get("stringTracePanel").hidden, true);
  ids.get("stringForm").fire("submit");
  assert.match(ids.get("stringResult").textContent, /not a palindrome/);
});
