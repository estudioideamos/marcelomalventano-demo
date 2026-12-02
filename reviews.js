const reviewCarousel = document.querySelector("[data-review-carousel]");

if (reviewCarousel) {
  const track = reviewCarousel.querySelector(".review-track");
  const controls = reviewCarousel.querySelector(".review-controls");
  const previous = controls.querySelector('[data-review-step="-1"]');
  const next = controls.querySelector('[data-review-step="1"]');
  const position = controls.querySelector(".review-position");
  const count = track.children.length;
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

  function visibleReview() {
    return Math.min(count - 1, Math.max(0, Math.round(track.scrollLeft / track.clientWidth)));
  }

  function updateControls() {
    const index = visibleReview();
    previous.disabled = index === 0;
    next.disabled = index === count - 1;
    const label = `${index + 1} de ${count}`;
    if (position.textContent !== label) position.textContent = label;
  }

  controls.addEventListener("click", (event) => {
    const button = event.target.closest("[data-review-step]");
    if (!button) return;
    track.scrollTo({
      left: (visibleReview() + Number(button.dataset.reviewStep)) * track.clientWidth,
      behavior: reducedMotion.matches ? "instant" : "smooth",
    });
  });

  track.addEventListener("scroll", updateControls, { passive: true });
  controls.hidden = count < 2;
  updateControls();
}
