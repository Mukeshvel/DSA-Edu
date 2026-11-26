// The lab uses English letters and spaces so each displayed symbol has one JS index.
export function traceStringOperation(text, operation, { index, target } = {}) {
  if (typeof text !== "string" || !/^[A-Za-z ]{1,24}$/.test(text)) throw new Error("Enter 1 to 24 English letters or spaces.");
  const chars = [...text];
  const frames = [];
  const add = (code, explanation, active = [], output = "") => frames.push({ code, explanation, active: [...active], output });
  add("start", `The string has ${chars.length} positions, numbered 0 to ${chars.length - 1}.`);
  let result;
  let work = 0;
  let complexity;
  let space;
  if (operation === "access") {
    if (!Number.isInteger(index) || index < 0 || index >= chars.length) throw new Error(`Use an index from 0 to ${chars.length - 1}.`);
    add("text[index]", `Read index ${index}: ${JSON.stringify(chars[index])}. No earlier positions are scanned.`, [index]);
    work = 1; complexity = "O(1)"; space = "O(1)";
    result = `Index ${index} contains ${JSON.stringify(chars[index])}.`;
  } else if (operation === "find") {
    if (typeof target !== "string" || !/^[A-Za-z ]$/.test(target)) throw new Error("Enter exactly one English letter or a space to find.");
    let found = -1;
    for (let i = 0; i < chars.length; i += 1) {
      work += 1;
      add("if (text[i] === target)", `Compare index ${i} (${JSON.stringify(chars[i])}) with ${JSON.stringify(target)}: ${chars[i] === target ? "match" : "no match"}.`, [i]);
      if (chars[i] === target) { found = i; break; }
    }
    if (found < 0) add("return -1", `No position matched ${JSON.stringify(target)}.`);
    complexity = "O(n)"; space = "O(1)";
    result = found < 0 ? `${JSON.stringify(target)} was not found after ${work} comparisons.` : `First ${JSON.stringify(target)} is at index ${found}, after ${work} comparisons.`;
  } else if (operation === "reverse") {
    const reversed = [];
    for (let i = chars.length - 1; i >= 0; i -= 1) {
      reversed.push(chars[i]); work += 1;
      add("reversed.push(text[i])", `Take index ${i} (${JSON.stringify(chars[i])}) and append it to the new character list.`, [i], reversed.join(""));
    }
    add("return reversed.join('')", `Join the ${reversed.length} collected characters into a new string.`, [], reversed.join(""));
    complexity = "O(n)"; space = "O(n)";
    result = `Reversed string: ${JSON.stringify(reversed.join(""))}. The original string is unchanged.`;
  } else if (operation === "palindrome") {
    let left = 0;
    let right = chars.length - 1;
    let equal = true;
    while (left < right) {
      work += 1;
      equal = chars[left] === chars[right];
      add("text[left] === text[right]", `Compare index ${left} (${JSON.stringify(chars[left])}) with index ${right} (${JSON.stringify(chars[right])}): ${equal ? "same" : "different"}.`, [left, right]);
      if (!equal) break;
      left += 1; right -= 1;
    }
    add("return true or false", equal ? "Every outside pair matched; the middle needs no comparison." : "One pair differed, so no more comparisons are needed.");
    complexity = "O(n)"; space = "O(1)";
    result = equal ? `${JSON.stringify(text)} reads the same forwards and backwards.` : `${JSON.stringify(text)} is not a palindrome.`;
  } else {
    throw new Error("Choose a supported string operation.");
  }
  return { frames, result, work, complexity, space, chars };
}
