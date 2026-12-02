const header = document.querySelector(".header");
const menu = header.querySelector(".menu-toggle");
const treatments = header.querySelector(".treatment-toggle");
const compact = matchMedia("(max-width: 58rem)");

function expanded(button) {
  return button.getAttribute("aria-expanded") === "true";
}

function setExpanded(button, value) {
  button.setAttribute("aria-expanded", String(value));
}

function closeMenus() {
  setExpanded(treatments, false);
  setExpanded(menu, false);
}

menu.addEventListener("click", () => {
  const open = !expanded(menu);
  closeMenus();
  setExpanded(menu, open);
});

treatments.addEventListener("click", () => {
  setExpanded(treatments, !expanded(treatments));
});

document.addEventListener("pointerdown", (event) => {
  if (!header.contains(event.target)) closeMenus();
  else if (!event.target.closest(".nav-treatments")) setExpanded(treatments, false);
});

header.addEventListener("click", (event) => {
  if (event.target.closest("a")) closeMenus();
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (expanded(treatments)) {
    setExpanded(treatments, false);
    treatments.focus();
  } else if (expanded(menu)) {
    setExpanded(menu, false);
    menu.focus();
  }
});

compact.addEventListener("change", closeMenus);
header.dataset.navReady = "";
