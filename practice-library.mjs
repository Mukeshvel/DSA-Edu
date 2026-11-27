// Shared reader for published topic problems. All untrusted content is inserted as text.
export async function loadPractice(topic, list, status) {
  try {
    const response = await fetch(`/api/problem-submissions?topic=${encodeURIComponent(topic)}`, { headers: { Accept: "application/json" } });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || "Published problems could not be loaded.");
    list.replaceChildren(...data.problems.map((problem, index) => renderProblem(problem, index === 0)));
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

export function renderProblem(problem, open = false) {
  const article = document.createElement("article"); article.className = "problem-entry";
  const head = document.createElement("div"); head.className = "problem-entry-head";
  const title = document.createElement("h3"); title.textContent = problem.title;
  const difficulty = document.createElement("span"); difficulty.className = `difficulty-pill ${String(problem.difficulty).toLowerCase()}`; difficulty.textContent = problem.difficulty;
  head.append(title, difficulty);
  const approach = document.createElement("p"); approach.className = "problem-approach"; approach.textContent = problem.approach;
  const link = document.createElement("a"); link.className = "problem-link"; link.href = problem.url; link.target = "_blank"; link.rel = "noopener noreferrer"; link.textContent = "Open the problem on LeetCode";
  const details = document.createElement("details"); details.className = "problem-solution"; details.open = open;
  const summary = document.createElement("summary"); summary.textContent = `Explore the ${problem.language} solution`;
  const walkthrough = document.createElement("section"); walkthrough.className = "practice-stepper";
  walkthrough.setAttribute("aria-label", `${problem.title} walkthrough`);
  const progress = document.createElement("div"); progress.className = "practice-step-progress";
  const position = document.createElement("span"); position.className = "practice-step-position";
  const markers = document.createElement("div"); markers.className = "practice-step-markers";
  const titleStep = document.createElement("h4"); titleStep.className = "practice-step-title";
  const explanation = document.createElement("p"); explanation.className = "practice-step-explanation";
  const pre = document.createElement("pre"); pre.className = "practice-step-code";
  const code = document.createElement("code"); pre.append(code);
  const controls = document.createElement("div"); controls.className = "practice-step-controls";
  const previous = document.createElement("button"); previous.type = "button"; previous.textContent = "← Previous step";
  const next = document.createElement("button"); next.type = "button"; next.textContent = "Next step →";
  controls.append(previous, next);
  progress.append(position, markers);
  walkthrough.append(progress, titleStep, explanation, pre, controls);
  let current = 0;
  const steps = problem.walkthrough || [];
  const renderStep = () => {
    const step = steps[current];
    position.textContent = `Step ${current + 1} of ${steps.length}`;
    titleStep.textContent = step.title;
    explanation.textContent = step.explanation;
    code.textContent = step.code || "";
    pre.hidden = !step.code;
    markers.replaceChildren(...steps.map((_, index) => {
      const marker = document.createElement("span");
      marker.className = index === current ? "active" : "";
      marker.setAttribute("aria-label", `Step ${index + 1}${index === current ? ", current" : ""}`);
      return marker;
    }));
    previous.disabled = current === 0;
    next.disabled = current === steps.length - 1;
  };
  previous.addEventListener("click", () => { if (current > 0) { current -= 1; renderStep(); } });
  next.addEventListener("click", () => { if (current < steps.length - 1) { current += 1; renderStep(); } });
  if (steps.length) renderStep();
  const solutionTitle = document.createElement("h4"); solutionTitle.className = "practice-solution-title"; solutionTitle.textContent = "Complete solution";
  const solution = document.createElement("pre"); solution.className = "practice-complete-code";
  const solutionCode = document.createElement("code"); solutionCode.textContent = problem.solutionCode; solution.append(solutionCode);
  details.append(summary, walkthrough, solutionTitle, solution);
  article.append(head, approach, link, details);
  return article;
}
