import test from "node:test";
import assert from "node:assert/strict";
import { arrayLessonCode, arrayLessonCosts, arrayLessonSteps } from "../array-lesson.mjs";

test("the visual Arrays path teaches read, shifts, append, and capacity in six connected states", () => {
  assert.equal(arrayLessonSteps.length, 6);
  assert.deepEqual(arrayLessonSteps.map(step => step.slug), ["row", "read", "insert", "remove", "append", "full"]);
  for (const step of arrayLessonSteps) {
    assert.equal(step.values.length, 7, `${step.slug} must show the same seven-cell capacity`);
    assert.equal(step.paragraphs.length, 2);
    assert.ok(step.diagramLabel && step.note);
    for (const line of step.codeLines) assert.ok(line > 0 && line <= arrayLessonCode.length, `${step.slug} highlights an existing code line`);
    if (step.cost) assert.ok(arrayLessonCosts.some(cost => cost.id === step.cost));
  }
  assert.equal(arrayLessonSteps[1].values[3], 25);
  assert.deepEqual(arrayLessonSteps[2].values.slice(2, 6), [15, 19, 25, 31]);
  assert.deepEqual(arrayLessonSteps[3].values, [7, 15, 19, 25, 31, null, null]);
  assert.equal(arrayLessonCode.length, 14);
  assert.equal(arrayLessonSteps[4].values[5], 40);
  assert.equal(arrayLessonSteps[5].values.filter(value => value === null).length, 0);
});

test("the Arrays visual controls keep diagram, explanation, code, and costs in sync", async () => {
  class Element {
    constructor() {
      this.children = [];
      this.attributes = {};
      this.listeners = {};
      this.className = "";
      this.textContent = "";
      this.classList = {
        toggle: (name, enabled) => {
          const names = new Set(this.className.split(" ").filter(Boolean));
          if (enabled) names.add(name); else names.delete(name);
          this.className = [...names].join(" ");
        }
      };
    }
    append(...children) { this.children.push(...children); }
    replaceChildren(...children) { this.children = children; }
    setAttribute(name, value) { this.attributes[name] = String(value); }
    removeAttribute(name) { delete this.attributes[name]; }
    addEventListener(name, handler) { this.listeners[name] = handler; }
    click() { this.listeners.click?.(); }
    scrollIntoView() { this.scrolled = true; }
  }
  const ids = new Map();
  for (const id of "arrayStoryDiagram arrayStorySteps arrayStoryScrollPrevious arrayStoryScrollNext arrayStoryCode arrayStoryCosts arrayStoryDiagramCaption arrayStoryPosition arrayStoryProgress arrayStoryBadge arrayStoryTitle arrayStoryCopyOne arrayStoryCopyTwo arrayStoryNoteLabel arrayStoryNote arrayStoryPrevious arrayStoryNext visualizer".split(" ")) ids.set(id, new Element());
  globalThis.document = {
    querySelector: selector => ids.get(selector.slice(1)),
    createElement: () => new Element(),
    createElementNS: () => new Element()
  };
  globalThis.localStorage = { getItem: () => null, setItem() {} };
  globalThis.window = { location: { hash: "" }, history: { replaceState(_state, _title, hash) { this.hash = hash; } }, addEventListener() {} };
  await import("../array-lesson.js");
  assert.equal(ids.get("arrayStoryTitle").textContent, "Cells in a row");
  assert.equal(ids.get("arrayStorySteps").children.length, 6);
  ids.get("arrayStoryNext").click();
  assert.equal(ids.get("arrayStoryTitle").textContent, "Jump straight there");
  assert.match(ids.get("arrayStoryDiagram").attributes["aria-label"], /index 3 25/);
  assert.match(ids.get("arrayStoryCode").children[0].className, /is-active/);
  assert.match(ids.get("arrayStoryCosts").children[0].className, /is-active/);
  ids.get("arrayStorySteps").children[3].click();
  assert.equal(ids.get("arrayStoryDiagram").scrolled, true);
  assert.equal(ids.get("arrayStoryTitle").textContent, "Remove from the middle");
  assert.match(ids.get("arrayStoryDiagram").attributes["aria-label"], /index 1 15/);
  assert.match(ids.get("arrayStoryCosts").children[2].className, /is-active/);
  assert.equal(ids.get("arrayStoryProgress").textContent, "STEP 4 / 6");
  assert.equal(window.history.hash, "#/arrays/4");
  ids.get("arrayStorySteps").children[5].click();
  ids.get("arrayStoryNext").click();
  assert.equal(ids.get("visualizer").scrolled, true);
});
