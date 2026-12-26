const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
const precisePointer = matchMedia("(hover: hover) and (pointer: fine)");
const smoothWheel = matchMedia("(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)");
let lenisModule;
let lenis;
let wheelFrame = 0;

async function enableSmoothWheel() {
  if (!smoothWheel.matches || lenis) return;
  lenisModule ??= import("./assets/lenis-1.3.32.min.js").catch(() => null);
  const module = await lenisModule;
  if (!module || !smoothWheel.matches || lenis) return;

  lenis = new module.default({
    autoRaf: false,
    smoothWheel: true,
    syncTouch: false,
    wheelMultiplier: .53,
    lerp: .062,
    prevent: element => element.matches(".review-track, .main-navigation, .palette-options, dialog, textarea, video"),
  });
}

function runWheelFrame(time) {
  wheelFrame = 0;
  lenis?.raf(time);
  if (lenis?.isScrolling === "smooth") wheelFrame = requestAnimationFrame(runWheelFrame);
}

addEventListener("wheel", () => {
  if (!lenis) {
    void enableSmoothWheel();
  } else if (!wheelFrame) {
    wheelFrame = requestAnimationFrame(runWheelFrame);
  }
}, { passive: true });
addEventListener("load", () => {
  if ("requestIdleCallback" in window) requestIdleCallback(enableSmoothWheel, { timeout: 1200 });
  else setTimeout(enableSmoothWheel, 150);
}, { once: true });
smoothWheel.addEventListener("change", () => {
  if (smoothWheel.matches) {
    void enableSmoothWheel();
    return;
  }
  cancelAnimationFrame(wheelFrame);
  wheelFrame = 0;
  lenis?.destroy();
  lenis = undefined;
});

const holepGuide = document.querySelector(".holep-guide");
const anatomy = holepGuide?.querySelector(".holep-anatomy[data-stage]");
if (anatomy) {
  const controls = holepGuide.querySelector(".holep-stage-controls");
  const steps = [...controls.querySelectorAll("button")];
  const captions = [...holepGuide.querySelectorAll("[data-holep-caption]")];
  let captionAnimation;

  function show(stage) {
    if (stage === anatomy.dataset.stage) return;
    anatomy.dataset.stage = stage;
    for (const step of steps) step.setAttribute("aria-pressed", String(step.dataset.holepStage === stage));
    for (const caption of captions) caption.hidden = caption.dataset.holepCaption !== stage;

    captionAnimation?.cancel();
    if (!motionPreference.matches) {
      captionAnimation = captions.find(caption => !caption.hidden).animate(
        [{ opacity: .55 }, { opacity: 1 }], { duration: 180, easing: "ease-out" }
      );
    }
  }

  controls.hidden = false;
  for (const step of steps) step.addEventListener("click", () => show(step.dataset.holepStage));
  controls.addEventListener("keydown", (event) => {
    const current = steps.indexOf(event.target);
    if (current === -1 || !["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;

    event.preventDefault();
    const next = {
      ArrowLeft: (current + steps.length - 1) % steps.length,
      ArrowRight: (current + 1) % steps.length,
      Home: 0,
      End: steps.length - 1,
    }[event.key];
    steps[next].focus();
    show(steps[next].dataset.holepStage);
  });
  motionPreference.addEventListener("change", () => captionAnimation?.cancel());
}
const treatmentNavigation = document.querySelector(".treatment-index");
const treatmentLinks = treatmentNavigation?.querySelectorAll("a");
const treatmentFaq = treatmentNavigation && document.querySelector(".holep-faq");
const treatmentRecovery = document.getElementById("alta-y-recuperacion");

function openLinkedRecovery() {
  if (location.hash === "#alta-y-recuperacion" && treatmentRecovery) treatmentRecovery.open = true;
}

if (treatmentNavigation && treatmentRecovery) {
  openLinkedRecovery();
  addEventListener("hashchange", openLinkedRecovery);
  treatmentNavigation.addEventListener("click", (event) => {
    if (event.target.closest('a[href="#alta-y-recuperacion"]')) treatmentRecovery.open = true;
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
    if (treatmentFaq && treatmentRecovery) {
      const readingLine = Math.max(innerHeight * .34, treatmentNavigation.getBoundingClientRect().bottom + 24);
      const recovery = treatmentRecovery.getBoundingClientRect();
      let section = treatmentLinks[0].hash;
      if (treatmentFaq.getBoundingClientRect().top <= readingLine) section = `#${treatmentFaq.id}`;
      if (treatmentRecovery.open && recovery.top <= readingLine && recovery.bottom > readingLine) {
        section = `#${treatmentRecovery.id}`;
      }
      for (const link of treatmentLinks) {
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
if (treatmentFaq) treatmentFaq.addEventListener("toggle", updateProgress, true);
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
