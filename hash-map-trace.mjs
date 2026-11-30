const keyPattern = /^[a-z]{1,12}$/;

export function traceHashMapOperation(source, operation, { key, value, text } = {}) {
  if (!Array.isArray(source) || source.length > 12 || source.some(pair => !Array.isArray(pair) || pair.length !== 2 || !keyPattern.test(pair[0]) || !Number.isFinite(pair[1])) || new Set(source.map(pair => pair[0])).size !== source.length) {
    throw new Error("The map has invalid starting entries.");
  }
  const map = new Map(source);
  const frames = [];
  const add = (code, explanation, activeKeys = []) => frames.push({ code, explanation, entries: [...map], activeKeys: [...activeKeys] });
  add("start", `Start with ${map.size} key/value ${map.size === 1 ? "pair" : "pairs"}.`);
  let result;
  let work = 0;
  let complexity;
  let space;
  if (["put", "get", "delete"].includes(operation)) {
    if (typeof key !== "string" || !keyPattern.test(key)) throw new Error("Use a lowercase key of 1 to 12 letters.");
    const exists = map.has(key);
    add("map.has(key)", exists ? `The key ${JSON.stringify(key)} already has a value.` : `The key ${JSON.stringify(key)} is not present.`, exists ? [key] : []);
    work = 1; complexity = "O(1) avg"; space = "O(1)";
    if (operation === "put") {
      if (!Number.isFinite(value)) throw new Error("Enter a valid numeric value.");
      if (!exists && map.size >= 12) throw new Error("This lab shows up to 12 pairs. Delete one before adding another.");
      const old = map.get(key);
      map.set(key, value);
      add("map.set(key, value)", exists ? `Replace ${old} with ${value} for ${JSON.stringify(key)}. The key stays unique.` : `Store ${value} under the new key ${JSON.stringify(key)}.`, [key]);
      result = exists ? `Updated ${key}: ${old} → ${value}.` : `Stored ${key} → ${value}.`;
    } else if (operation === "get") {
      add("map.get(key)", exists ? `Read ${map.get(key)} from ${JSON.stringify(key)}.` : `No value exists for ${JSON.stringify(key)}.`, exists ? [key] : []);
      result = exists ? `${key} contains ${map.get(key)}.` : `${key} is not in the map.`;
    } else {
      map.delete(key);
      add("map.delete(key)", exists ? `Remove the pair for ${JSON.stringify(key)}.` : `Nothing changes because ${JSON.stringify(key)} was absent.`);
      result = exists ? `Deleted ${key}.` : `${key} was already absent.`;
    }
  } else if (operation === "frequency") {
    if (typeof text !== "string" || !/^[a-z]{1,18}$/.test(text)) throw new Error("Enter 1 to 18 lowercase letters to count.");
    map.clear();
    add("counts = new Map()", "Start a fresh map of character counts.");
    for (const char of text) {
      const previous = map.get(char) || 0;
      map.set(char, previous + 1);
      work += 1;
      add("counts.set(char, (counts.get(char) || 0) + 1)", `Read ${JSON.stringify(char)}: its count changes from ${previous} to ${previous + 1}.`, [char]);
    }
    result = `Counted ${text.length} letters into ${map.size} distinct keys.`;
    complexity = "O(n) avg"; space = "O(k)";
  } else {
    throw new Error("Choose a supported hash map operation.");
  }
  return { frames, entries: [...map], result, work, complexity, space };
}
