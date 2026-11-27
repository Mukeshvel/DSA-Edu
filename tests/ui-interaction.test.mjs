import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

class Element {
  constructor(tag = "div") {
    this.tagName = tag;
    this.children = [];
    this.listeners = {};
    this.attributes = {};
    this.dataset = {};
    this.className = "";
    this.textContent = "";
    this.value = "";
    this.hidden = false;
    this.disabled = false;
    this.classList = {
      contains: name => this.className.split(/\s+/).includes(name),
      add: name => { if (!this.classList.contains(name)) this.className = `${this.className} ${name}`.trim(); },
      remove: name => { this.className = this.className.split(/\s+/).filter(item => item !== name).join(" "); },
      toggle: (name, force) => {
        const on = force === undefined ? !this.classList.contains(name) : force;
        if (on) this.classList.add(name); else this.classList.remove(name);
        return on;
      }
    };
  }
  append(...items) { for (const item of items) { item.parent = this; this.children.push(item); } }
  replaceChildren(...items) { this.children = []; this.append(...items); }
  remove() { if (this.parent) this.parent.children = this.parent.children.filter(item => item !== this); }
  setAttribute(name, value) { this.attributes[name] = String(value); }
  getAttribute(name) { return this.attributes[name]; }
  addEventListener(name, listener) { (this.listeners[name] ||= []).push(listener); }
  fire(name) { for (const listener of this.listeners[name] || []) listener({ preventDefault() {}, currentTarget: this, target: this }); }
  click() { if (!this.disabled) this.fire("click"); }
  querySelectorAll(selector) {
    const selectors = selector.split(",").map(item => item.trim());
    const matches = element => selectors.some(item => item.startsWith(".") ? element.classList.contains(item.slice(1)) : item.startsWith("[name=") ? element.name === item.slice(7, -2) : element.tagName === item);
    const found = [];
    const visit = element => { for (const child of element.children) { if (matches(child)) found.push(child); visit(child); } };
    visit(this);
    return found;
  }
  querySelector(selector) { return this.querySelectorAll(selector)[0] || null; }
  showModal() { this.open = true; }
  close() { this.open = false; }
  reportValidity() { return true; }
}

test("the Arrays page handles an insert trace, step navigation, and reset", async () => {
  const ids = new Map();
  const names = "arrayCells indexInput valueInput courseSidebar arrayLength lastIndex emptyState resultStrip resultText resultComplexity operationName operationHint detailTitle detailCopy pseudocode railComplexity workMetric indexField valueField valueLabel operationForm historyList toast resetArray clearHistory themeToggle sidebarToggle problemDialog problemForm walkthroughFields addWalkthroughStep submitProblem openProblemDialog closeProblemDialog cancelProblemDialog problemList contributionStatus formFeedback tracePanel tracePosition traceExplanation traceCode traceValues tracePrevious traceNext".split(" ");
  for (const name of names) ids.set(name, new Element());
  ids.get("indexInput").value = "2";
  ids.get("valueInput").value = "24";
  ids.get("tracePanel").hidden = true;
  ids.get("openProblemDialog").disabled = true;
  const icon = new Element(); icon.className = "result-icon"; ids.get("resultStrip").append(icon);
  const buttons = ["access", "update", "insert", "delete", "search", "traverse"].map(operation => {
    const button = new Element("button"); button.className = "operation-button"; button.dataset.operation = operation; return button;
  });
  const shell = new Element();
  globalThis.document = {
    documentElement: new Element(),
    createElement: tag => new Element(tag),
    createTextNode: text => { const element = new Element("text"); element.textContent = text; return element; },
    querySelector: selector => selector === ".app-shell" ? shell : ids.get(selector.slice(1)),
    querySelectorAll: selector => selector === ".operation-button" ? buttons : []
  };
  globalThis.window = { addEventListener() {} };
  globalThis.matchMedia = () => ({ matches: false });
  globalThis.localStorage = { getItem: () => null, setItem() {} };
  const problems = await Promise.all(["running-sum-of-1d-array", "best-time-to-buy-and-sell-stock"].map(async slug => JSON.parse(await readFile(new URL(`../content/problems/arrays/${slug}.json`, import.meta.url), "utf8"))));
  globalThis.fetch = async () => ({ ok: true, json: async () => ({ problems, publishedCount: 2, accepting: false, availability: "not_configured" }) });
  await import("../app.js");
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(ids.get("openProblemDialog").disabled, true);
  assert.equal(ids.get("openProblemDialog").hidden, true);
  assert.equal(ids.get("problemList").children.length, 2);
  const firstProblem = ids.get("problemList").children[0];
  assert.match(firstProblem.querySelector("summary").textContent, /JavaScript solution/);
  assert.equal(firstProblem.querySelector("details").open, true);
  firstProblem.querySelector(".practice-step-controls").querySelectorAll("button")[1].click();
  assert.equal(firstProblem.querySelector(".practice-step-position").textContent, "Step 2 of 4");
  assert.equal(ids.get("tracePanel").hidden, false);
  buttons.find(button => button.dataset.operation === "insert").click();
  ids.get("indexInput").value = "2";
  ids.get("valueInput").value = "99";
  ids.get("operationForm").fire("submit");
  assert.equal(ids.get("arrayLength").textContent, "7 items");
  assert.match(ids.get("resultText").textContent, /Inserted 99 at index 2; shifted 4 items/);
  assert.equal(ids.get("tracePanel").hidden, false);
  assert.equal(ids.get("tracePosition").textContent, "Step 1 of 7");
  ids.get("traceNext").click();
  assert.equal(ids.get("traceCode").textContent, "make room");
  assert.equal(ids.get("tracePrevious").disabled, false);
  ids.get("resetArray").click();
  assert.equal(ids.get("arrayLength").textContent, "6 items");
  assert.equal(ids.get("tracePanel").hidden, true);
});
