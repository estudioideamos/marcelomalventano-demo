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
    const control = event.target.closest("[aria-controls]");
    if (!controls.includes(control)) return;

    atlas.dataset.active = control.getAttribute("aria-controls");
    for (const button of controls) {
      const selected = button === control;
      button.setAttribute("aria-pressed", String(selected));
      document.getElementById(button.getAttribute("aria-controls")).hidden = !selected;
    }
  });
}
