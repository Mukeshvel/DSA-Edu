// A pure trace engine keeps the lesson animation and the actual operation in sync.
export function traceArrayOperation(source, operation, { index, value } = {}) {
  if (!Array.isArray(source) || source.some(item => !Number.isFinite(item))) throw new Error("The array contains an invalid value.");
  const values = [...source];
  const frames = [];
  const add = (code, explanation, active = []) => frames.push({ code, explanation, values: [...values], active: [...active] });
  const hasIndex = operation === "access" || operation === "update" || operation === "insert" || operation === "delete";
  const max = operation === "insert" ? values.length : values.length - 1;
  if (hasIndex && (!Number.isInteger(index) || index < 0 || index > max)) {
    throw new Error(operation === "insert" ? `Use an index from 0 to ${values.length}.` : values.length ? `Use an index from 0 to ${max}.` : "The array is empty. Insert a value first.");
  }
  if (["update", "insert", "search"].includes(operation) && !Number.isFinite(value)) throw new Error("Enter a valid number.");
  if (operation === "insert" && values.length >= 24) throw new Error("This lab shows up to 24 values. Delete one before inserting.");

  add("start", `Start with ${values.length} ${values.length === 1 ? "value" : "values"}.`);
  let result;
  let work = 0;
  let highlights = [];
  if (operation === "access") {
    highlights = [index]; work = 1;
    add("value = array[index]", `Read slot ${index}; its value is ${values[index]}.`, highlights);
    result = `Index ${index} contains ${values[index]}.`;
  } else if (operation === "update") {
    const old = values[index]; values[index] = value; highlights = [index]; work = 1;
    add("array[index] = value", `Replace ${old} with ${value} at index ${index}. The length stays ${values.length}.`, highlights);
    result = `Updated index ${index}: ${old} → ${value}.`;
  } else if (operation === "insert") {
    values.push(null);
    add("make room", `Create one empty slot at the end. The array now has room for ${values.length} values.`, [values.length - 1]);
    for (let i = source.length - 1; i >= index; i -= 1) {
      values[i + 1] = values[i]; work += 1;
      add("array[i + 1] = array[i]", `Copy ${values[i]} from index ${i} to index ${i + 1}.`, [i, i + 1]);
    }
    values[index] = value; highlights = [index];
    add("array[index] = value", `Write ${value} into the open slot at index ${index}.`, highlights);
    result = `Inserted ${value} at index ${index}; shifted ${work} ${work === 1 ? "item" : "items"}.`;
  } else if (operation === "delete") {
    const removed = values[index];
    add("removed = array[index]", `Remember ${removed} from index ${index} before it is overwritten.`, [index]);
    for (let i = index; i < source.length - 1; i += 1) {
      values[i] = values[i + 1]; work += 1;
      add("array[i] = array[i + 1]", `Move ${values[i]} from index ${i + 1} to index ${i}.`, [i, i + 1]);
    }
    values.pop(); highlights = values.length ? [Math.min(index, values.length - 1)] : [];
    add("length -= 1", `Discard the duplicate last slot. ${removed} is removed.`, highlights);
    result = `Removed ${removed} from index ${index}; shifted ${work} ${work === 1 ? "item" : "items"}.`;
  } else if (operation === "search") {
    let found = -1;
    for (let i = 0; i < values.length; i += 1) {
      work += 1;
      add("if array[i] == target", `Compare index ${i} (${values[i]}) with ${value}: ${values[i] === value ? "match" : "no match"}.`, [i]);
      if (values[i] === value) { found = i; break; }
    }
    if (found < 0) add("return -1", `No value matched ${value}; return -1.`);
    highlights = found < 0 ? [] : [found];
    result = found >= 0 ? `Found ${value} at index ${found} after ${work} ${work === 1 ? "check" : "checks"}.` : values.length ? `${value} was not found after ${work} checks.` : "The array is empty; there were no values to check.";
  } else if (operation === "traverse") {
    let total = 0;
    for (let i = 0; i < values.length; i += 1) {
      total += values[i]; work += 1;
      add("total += array[i]", `Visit index ${i} (${values[i]}). Running total: ${total}.`, [i]);
    }
    add("return total", `Every item was visited; the final total is ${total}.`);
    result = values.length ? `Visited ${work} items. Their total is ${total}.` : "The array is empty; there were no items to visit.";
  } else {
    throw new Error("Choose a supported array operation.");
  }
  return { frames, values, result, work, highlights };
}
