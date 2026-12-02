const atlas = document.querySelector("[data-atlas]");

if (atlas) {
  const controls = [...atlas.querySelectorAll("[aria-controls]")];
  const points = atlas.querySelectorAll("[data-choose]");
  const highlight = atlas.querySelector(".atlas-highlight");
  const flow = [...atlas.querySelectorAll(".atlas-flow path")];
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let animations = [];

  atlas.addEventListener("click", (event) => {
    const trigger = event.target.closest("[aria-controls], [data-choose]");
    if (!trigger) return;

    const activePanel = trigger.dataset.choose ?? trigger.getAttribute("aria-controls");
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

    for (const animation of animations) animation.cancel();
    animations = [];
    if (reducedMotion.matches) return;

    const filling = activePanel === "vejiga";
    animations.push(highlight.animate([
      { opacity: .42, transform: filling ? "scale(.93)" : "scale(1)" },
      { opacity: 1, transform: "scale(1)" },
    ], { duration: filling ? 1300 : 640, easing: "ease-out" }));

    if (activePanel === "ureteres") {
      animations.push(...flow.map((path, index) => path.animate([
        { strokeDashoffset: 18, opacity: .25 },
        { strokeDashoffset: -90, opacity: 1, offset: .88 },
        { strokeDashoffset: -102, opacity: 0 },
      ], { duration: 1950, delay: index * 130, easing: "linear" })));
    }
  });
}
