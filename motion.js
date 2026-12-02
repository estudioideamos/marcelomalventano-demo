const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
const precisePointer = matchMedia("(hover: hover) and (pointer: fine)");
const anatomyScene = document.querySelector(".holep-anatomy-scene");
const replayAnatomy = document.querySelector(".holep-replay");

if (anatomyScene && replayAnatomy && anatomyScene.animate) {
  let anatomyAnimation;
  function playAnatomy() {
    if (motionPreference.matches) return;
    anatomyAnimation?.cancel();
    anatomyAnimation = anatomyScene.animate([
      { transform: "scale(1)", filter: "brightness(1)", offset: 0 },
      { transform: "scale(1.045)", filter: "brightness(1.14)", offset: .52 },
      { transform: "scale(1)", filter: "brightness(1)", offset: 1 },
    ], { duration: 4600, easing: "ease-in-out" });
  }
  replayAnatomy.hidden = false;
  replayAnatomy.addEventListener("click", playAnatomy);
  motionPreference.addEventListener("change", () => {
    if (motionPreference.matches) anatomyAnimation?.cancel();
  });
  if ("IntersectionObserver" in window) {
    const anatomyObserver = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      anatomyObserver.disconnect();
      const image = anatomyScene.querySelector("img");
      if (image.complete) playAnatomy();
      else image.addEventListener("load", playAnatomy, { once: true });
    }, { threshold: .32 });
    anatomyObserver.observe(anatomyScene);
  }
}
const holepNavigation = document.querySelector(".holep-marquee");
const holepLinks = holepNavigation ? [...holepNavigation.querySelectorAll("a")] : [];
const holepRecovery = document.getElementById("alta-y-recuperacion");

function openLinkedRecovery() {
  if (location.hash === "#alta-y-recuperacion" && holepRecovery) holepRecovery.open = true;
}

if (holepNavigation) {
  openLinkedRecovery();
  addEventListener("hashchange", openLinkedRecovery);
  holepNavigation.addEventListener("click", (event) => {
    if (event.target.closest('a[href="#alta-y-recuperacion"]')) holepRecovery.open = true;
  });
}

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
    if (holepLinks.length) {
      const faq = document.getElementById("preguntas-holep");
      const section = faq.getBoundingClientRect().top > innerHeight * .35
        ? "#guia-holep"
        : holepRecovery.open ? "#alta-y-recuperacion" : "#preguntas-holep";
      for (const link of holepLinks) {
        if (link.hash === section) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      }
    }
    progressFrame = 0;
  });
}
addEventListener("scroll", updateProgress, { passive: true });
addEventListener("resize", updateProgress);
addEventListener("load", updateProgress, { once: true });
if (holepNavigation) document.getElementById("preguntas-holep").addEventListener("toggle", updateProgress, true);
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
