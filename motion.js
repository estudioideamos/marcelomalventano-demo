const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
const precisePointer = matchMedia("(hover: hover) and (pointer: fine)");

for (const marquee of document.querySelectorAll(".editorial-marquee")) {
  const toggle = marquee.querySelector(".marquee-toggle");
  const viewport = marquee.querySelector(".marquee-window");
  const track = marquee.querySelector(".marquee-track");
  const original = track.firstElementChild;
  const copy = track.lastElementChild;
  marquee.classList.add("marquee-ready");
  toggle.hidden = false;

  function fillMarquee() {
    if (motionPreference.matches) return;
    const width = original.getBoundingClientRect().width;
    if (!width) return;
    const count = Math.ceil(viewport.clientWidth / width) + 1;
    track.style.setProperty("--marquee-length", `${width}px`);
    while (track.children.length < count) track.append(copy.cloneNode(true));
    while (track.children.length > count) track.lastElementChild.remove();
  }
  const resize = new ResizeObserver(fillMarquee);
  resize.observe(viewport);
  resize.observe(original);
  motionPreference.addEventListener("change", fillMarquee);
  fillMarquee();

  toggle.addEventListener("click", () => {
    const paused = marquee.classList.toggle("marquee-paused");
    toggle.setAttribute("aria-label", paused ? "Reproducir cinta tipográfica" : "Pausar cinta tipográfica");
  });
}

const progress = document.createElement("div");
progress.className = "page-progress";
progress.setAttribute("aria-hidden", "true");
document.body.prepend(progress);

let progressFrame = 0;
function updateProgress() {
  if (progressFrame) return;
  progressFrame = requestAnimationFrame(() => {
    const distance = document.documentElement.scrollHeight - innerHeight;
    progress.style.setProperty("--progress", distance > 0 ? Math.min(1, Math.max(0, scrollY / distance)) : 0);
    progressFrame = 0;
  });
}
addEventListener("scroll", updateProgress, { passive: true });
addEventListener("resize", updateProgress);
addEventListener("load", updateProgress, { once: true });
updateProgress();

if ("IntersectionObserver" in window) {
  const entries = document.querySelectorAll(
    ".inner-heading, .inner-media, .inner-profile .career-heading, .inner-reading h2, .career-award, .career-consult h2, .remote-guide h2, .remote-steps li, .inquiry-aside, #tratamientos .card, .atlas-copy h2, .profile-editorial h2, .review-strip, .online-copy, .home-contact-intro"
  );
  const observer = new IntersectionObserver((changes) => {
    for (const entry of changes) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      if (!motionPreference.matches && entry.target.animate) {
        entry.target.animate(
          [{ opacity: .68, transform: "translateY(14px)" }, { opacity: 1, transform: "translateY(0)" }],
          { duration: 620, easing: "cubic-bezier(.19,1,.22,1)" }
        );
      }
    }
  }, { threshold: .12 });
  if (!motionPreference.matches) entries.forEach((entry) => observer.observe(entry));
}

const spotlightSurfaces = document.querySelectorAll(".hero, .inner-head, .review-strip, .career-award");
for (const surface of spotlightSurfaces) {
  surface.classList.add("motion-spotlight");
  surface.addEventListener("pointermove", (event) => {
    if (!precisePointer.matches || motionPreference.matches || event.pointerType !== "mouse") return;
    const bounds = surface.getBoundingClientRect();
    surface.style.setProperty("--spot-x", `${event.clientX - bounds.left}px`);
    surface.style.setProperty("--spot-y", `${event.clientY - bounds.top}px`);
    surface.classList.add("has-spotlight");
  });
  surface.addEventListener("pointerleave", () => surface.classList.remove("has-spotlight"));
}
