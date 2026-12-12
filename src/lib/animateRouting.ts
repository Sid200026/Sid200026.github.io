// Play three requests on first view, then stay still until another interaction.
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
for (const diagram of document.querySelectorAll<HTMLButtonElement>(".hydra")) {
  const routes = Array.from(diagram.querySelectorAll<SVGGElement>(".route"));
  let timer: number | undefined;

  function stop() {
    window.clearTimeout(timer);
    timer = undefined;
  }

  function route(remaining: number) {
    stop();
    diagram.setAttribute("data-running", "");
    const current = routes.findIndex((item) => item.hasAttribute("data-selected"));
    const next = (current + routes.length - 1) % routes.length;
    routes[current].removeAttribute("data-selected");
    routes[next].setAttribute("data-selected", "");
    if (remaining > 1 && !reduced.matches) timer = window.setTimeout(() => route(remaining - 1), 1500);
  }

  diagram.disabled = false;
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      if (!reduced.matches) route(3);
    },
    { threshold: 0.65 },
  );
  observer.observe(diagram);
  reduced.addEventListener("change", stop);
  diagram.addEventListener("click", () => route(1));
  diagram.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "mouse" && !reduced.matches && timer === undefined) route(1);
  });
}
