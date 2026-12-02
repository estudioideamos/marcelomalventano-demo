const atlas = document.querySelector("[data-atlas]");

if (atlas) {
  const controls = [...atlas.querySelectorAll("[aria-controls]")];

  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    atlas.classList.add("is-visible");
    observer.disconnect();
  }, { threshold: 0.2 });
  observer.observe(atlas.querySelector("figure"));

  atlas.addEventListener("click", (event) => {
    const trigger = event.target.closest("[aria-controls], [data-choose]");
    if (!trigger) return;

    const activePanel = trigger.dataset.choose ?? trigger.getAttribute("aria-controls");
    atlas.dataset.active = activePanel;
    for (const button of controls) {
      const selected = button.getAttribute("aria-controls") === activePanel;
      button.setAttribute("aria-pressed", String(selected));
      document.getElementById(button.getAttribute("aria-controls")).hidden = !selected;
    }
    for (const point of atlas.querySelectorAll("[data-choose]")) {
      point.setAttribute("aria-pressed", String(point.dataset.choose === activePanel));
    }
  });
}
