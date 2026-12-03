const header = document.querySelector(".header");
const menu = header.querySelector(".menu-toggle");
const treatments = header.querySelector(".treatment-toggle");
const navigation = header.querySelector(".main-navigation");
const menuLabel = menu.querySelector(".menu-label");
const compact = matchMedia("(max-width: 58rem)");
const pageContent = [...document.body.children].filter(element =>
  element.matches("main, .site-footer, .floating-whatsapp, .skip")
);

function expanded(button) {
  return button.getAttribute("aria-expanded") === "true";
}

function setExpanded(button, value) {
  button.setAttribute("aria-expanded", String(value));
}

function closeMenus() {
  setExpanded(treatments, false);
  setMobileMenu(false);
}

function setMobileMenu(open) {
  setExpanded(menu, open);
  menuLabel.textContent = open ? "Cerrar" : "Menú";
  pageContent.forEach(element => { element.inert = open; });
  if (open) navigation.scrollTop = 0;
}

menu.addEventListener("click", () => {
  const open = !expanded(menu);
  closeMenus();
  if (open) setMobileMenu(true);
});

treatments.addEventListener("click", () => {
  setExpanded(treatments, !expanded(treatments));
});

document.addEventListener("pointerdown", (event) => {
  if (!header.contains(event.target)) closeMenus();
  else if (!event.target.closest(".nav-treatments")) setExpanded(treatments, false);
});

header.addEventListener("click", (event) => {
  if (!event.target.closest("a")) return;
  const wasOpen = expanded(menu);
  closeMenus();
  if (wasOpen) menu.focus({ preventScroll: true });
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (expanded(treatments)) {
    setExpanded(treatments, false);
    treatments.focus();
  } else if (expanded(menu)) {
    setMobileMenu(false);
    menu.focus();
  }
});

compact.addEventListener("change", closeMenus);
header.dataset.navReady = "";
