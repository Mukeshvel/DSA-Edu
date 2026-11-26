import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

for (const [topic, page, script] of [["Arrays", "index.html", "app.js"], ["Strings", "strings.html", "strings.js"]]) {
  test(`${topic} script controls exist in its HTML page`, async () => {
    const html = await readFile(new URL(`../${page}`, import.meta.url), "utf8");
    const js = await readFile(new URL(`../${script}`, import.meta.url), "utf8");
    const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]));
    const controlled = new Set([...js.matchAll(/\$\("#([^"]+)"\)/g)].map(match => match[1]));
    assert.ok(controlled.size > 10);
    for (const id of controlled) assert.ok(ids.has(id), `${page} is missing #${id}`);
  });
}
