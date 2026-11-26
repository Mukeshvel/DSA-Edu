import { readFileSync } from "node:fs";

const existing = JSON.parse(readFileSync(new URL("../../content/problems/strings/length-of-last-word.json", import.meta.url), "utf8"));
const proposed = { ...existing, slug: "reverse-string", title: "Reverse String", url: "https://leetcode.com/problems/reverse-string/" };
const filename = "content/problems/strings/reverse-string.json";
const changed = process.env.MOCK_SCENARIO === "out-of-scope" ? [{ filename: "app.js", status: "modified" }] : [{ filename, status: "added" }];

globalThis.fetch = async input => {
  const url = new URL(input);
  const route = url.pathname.split("/repos/Mukeshvel/DSA-Edu/")[1] + url.search;
  let data;
  if (route.startsWith("pulls/17/files")) data = changed;
  else if (route.startsWith("contents/" + filename)) data = { type: "file", encoding: "base64", size: 1000, content: Buffer.from(JSON.stringify(proposed)).toString("base64") };
  else if (route.startsWith("contents/content/problems/strings")) data = [
    { type: "file", name: "length-of-last-word.json", path: "content/problems/strings/length-of-last-word.json" },
    { type: "file", name: "longest-common-prefix.json", path: "content/problems/strings/longest-common-prefix.json" }
  ];
  else if (route.startsWith("pulls?state=open")) data = [{ number: 17 }];
  else throw new Error("Unexpected GitHub request: " + route);
  return { ok: true, status: 200, json: async () => data };
};
