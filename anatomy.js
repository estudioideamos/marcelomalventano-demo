const atlas = document.querySelector("[data-atlas]");

if (atlas) {
  const controls = [...atlas.querySelectorAll("[aria-controls]")];
  const points = atlas.querySelectorAll(".atlas-point");
  const highlight = atlas.querySelector(".atlas-highlight");
  const flow = [...atlas.querySelectorAll(".atlas-flow path")];
  const replay = atlas.querySelector(".atlas-play");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const grid = atlas.querySelector(".atlas-grid");
  const readout = atlas.querySelector(".atlas-readout");
  const connector = atlas.querySelector(".atlas-connector");
  const connectorPath = connector.querySelector("path");
  const connectorInk = connector.querySelector("linearGradient");
  let animations = [];

  function connectSelection() {
    const gridBox = grid.getBoundingClientRect();
    const textBox = readout.getBoundingClientRect();
    const pointBox = atlas.querySelector(".atlas-point[aria-pressed='true']").getBoundingClientRect();
    const startX = textBox.right - gridBox.left + 16;
    const startY = textBox.top + textBox.height / 2 - gridBox.top;
    const endX = pointBox.left + pointBox.width / 2 - gridBox.left - 8;
    const endY = pointBox.top + pointBox.height / 2 - gridBox.top;
    const span = endX - startX;

    if (span < 25) {
      connectorPath.removeAttribute("d");
      return;
    }

    connectorInk.setAttribute("x1", startX);
    connectorInk.setAttribute("x2", endX);
    connectorPath.setAttribute("d", `M ${startX} ${startY}
      C ${startX + span * .55} ${startY}, ${endX - span * .28} ${endY}, ${endX} ${endY}`);
  }

  function stopAnimations() {
    for (const animation of animations) animation.cancel();
    animations = [];
  }

  function selectZone(activePanel, passes = 1) {
    atlas.dataset.active = activePanel;
    for (const button of controls) {
      const id = button.getAttribute("aria-controls");
      const selected = id === activePanel;
      button.setAttribute("aria-pressed", String(selected));
      document.getElementById(id).hidden = !selected;
    }
    for (const point of points) {
      point.setAttribute("aria-pressed", String(point.dataset.choose === activePanel));
    }
    connectSelection();

    stopAnimations();
    if (reducedMotion.matches) return;

    const filling = activePanel === "vejiga";
    animations.push(highlight.animate([
      { opacity: .35, transform: filling ? "scale(.90)" : "scale(1)" },
      { opacity: 1, transform: "scale(1)" },
    ], { duration: filling ? 1300 : 640, easing: "ease-out" }));

    if (activePanel === "ureteres") {
      replay.querySelector("span").textContent = "Repetir recorrido";
      animations.push(...flow.map((path, index) => path.animate([
        { strokeDashoffset: 24, opacity: 0 },
        { strokeDashoffset: 4, opacity: 1, offset: .16 },
        { strokeDashoffset: -77, opacity: 1, offset: .82 },
        { strokeDashoffset: -100, opacity: 0 },
      ], { duration: 1850, delay: 180 + index * 230, iterations: passes, easing: "linear" })));
    }
  }

  const observer = new IntersectionObserver(([entry]) => {
    if (entry.intersectionRatio < .55) return;
    observer.disconnect();
    if (!reducedMotion.matches) selectZone("ureteres", 2);
  }, { threshold: .55 });
  observer.observe(atlas.querySelector("figure"));
  const layoutObserver = new ResizeObserver(connectSelection);
  layoutObserver.observe(grid);
  layoutObserver.observe(readout);
  connectSelection();

  atlas.addEventListener("click", (event) => {
    const trigger = event.target.closest("[aria-controls], [data-choose]");
    if (!trigger) return;
    observer.disconnect();
    selectZone(trigger.dataset.choose ?? trigger.getAttribute("aria-controls"));
  });
  reducedMotion.addEventListener("change", stopAnimations);
}
