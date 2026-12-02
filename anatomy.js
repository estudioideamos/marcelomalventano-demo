const atlas = document.querySelector("[data-atlas]");

if (atlas) {
  const controls = [...atlas.querySelectorAll("[aria-controls]")];
  const points = atlas.querySelectorAll(".atlas-point");
  const highlight = atlas.querySelector(".atlas-highlight");
  const flow = [...atlas.querySelectorAll(".atlas-flow path")];
  const replay = atlas.querySelector(".atlas-play");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let animations = [];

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

    stopAnimations();
    if (reducedMotion.matches) return;

    const filling = activePanel === "vejiga";
    animations.push(highlight.animate([
      { opacity: .35, transform: filling ? "scale(.90)" : "scale(1)" },
      { opacity: 1, transform: "scale(1)" },
    ], { duration: filling ? 1300 : 640, easing: "ease-out" }));

    if (activePanel === "ureteres") {
      replay.textContent = "Repetir recorrido";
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

  atlas.addEventListener("click", (event) => {
    const trigger = event.target.closest("[aria-controls], [data-choose]");
    if (!trigger) return;
    observer.disconnect();
    selectZone(trigger.dataset.choose ?? trigger.getAttribute("aria-controls"));
  });
  reducedMotion.addEventListener("change", stopAnimations);
}
