// Shared reader for published topic problems. All untrusted content is inserted as text.
export async function loadPractice(topic, list, status) {
  try {
    const response = await fetch(`/api/problem-submissions?topic=${encodeURIComponent(topic)}`, { headers: { Accept: "application/json" } });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || "Published problems could not be loaded.");
    list.replaceChildren(...data.problems.map(renderProblem));
    if (!data.problems.length) {
      const empty = document.createElement("p"); empty.className = "problem-empty";
      empty.textContent = "No reviewed problems have been published for this topic yet.";
      list.append(empty);
    }
    if (data.accepting) {
      status.textContent = `${data.publishedCount} published; ${data.pendingCount} awaiting review. Contributions are open as reviewable pull requests. `;
      const link = document.createElement("a");
      link.href = "https://github.com/Mukeshvel/DSA-Edu/blob/main/CONTRIBUTING.md";
      link.target = "_blank"; link.rel = "noopener noreferrer"; link.textContent = "Read contribution guide";
      status.append(link);
    } else if (data.availability === "full") {
      status.textContent = "The owner-set problem limit has been reached, including open reviews.";
    } else if (data.availability === "unavailable") {
      status.textContent = "Problem suggestions are temporarily unavailable. Published problems remain readable.";
    } else {
      status.textContent = "Problem suggestions are closed until the owner sets the per-topic limit and server GitHub credentials.";
    }
  } catch (error) {
    const empty = document.createElement("p"); empty.className = "problem-empty";
    empty.textContent = "Published problems could not be loaded right now.";
    list.replaceChildren(empty);
    status.textContent = error.message || "The practice library is temporarily unavailable.";
  }
}

function renderProblem(problem) {
  const article = document.createElement("article"); article.className = "problem-entry";
  const head = document.createElement("div"); head.className = "problem-entry-head";
  const title = document.createElement("h3"); title.textContent = problem.title;
  const difficulty = document.createElement("span"); difficulty.className = `difficulty-pill ${String(problem.difficulty).toLowerCase()}`; difficulty.textContent = problem.difficulty;
  head.append(title, difficulty);
  const approach = document.createElement("p"); approach.className = "problem-approach"; approach.textContent = problem.approach;
  const link = document.createElement("a"); link.className = "problem-link"; link.href = problem.url; link.target = "_blank"; link.rel = "noopener noreferrer"; link.textContent = "Open the problem on LeetCode";
  const details = document.createElement("details"); details.className = "problem-solution";
  const summary = document.createElement("summary"); summary.textContent = `Read the ${problem.language} walkthrough`;
  const steps = document.createElement("ol"); steps.className = "problem-walkthrough";
  for (const step of problem.walkthrough) {
    const row = document.createElement("li");
    const name = document.createElement("strong"); name.textContent = step.title;
    const explanation = document.createElement("p"); explanation.textContent = step.explanation;
    row.append(name, explanation);
    if (step.code) { const pre = document.createElement("pre"); const code = document.createElement("code"); code.textContent = step.code; pre.append(code); row.append(pre); }
    steps.append(row);
  }
  const pre = document.createElement("pre"); const code = document.createElement("code"); code.textContent = problem.solutionCode; pre.append(code);
  details.append(summary, steps, pre);
  article.append(head, approach, link, details);
  return article;
}
