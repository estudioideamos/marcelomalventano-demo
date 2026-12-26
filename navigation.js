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

function setupMobileAppointment() {
  const whatsapp = document.querySelector(".floating-whatsapp");
  const phone = document.querySelector('.site-footer a[href^="tel:"]');
  const formLink = header.querySelector(".nav-appointment-mobile");
  if (!whatsapp || !phone || !formLink || !window.HTMLDialogElement ||
      !HTMLDialogElement.prototype.showModal || !window.IntersectionObserver) return;

  const trigger = document.createElement("button");
  trigger.type = "button";
  trigger.className = "button mobile-appointment";
  trigger.textContent = "Agendá tu primer consulta";
  trigger.setAttribute("aria-haspopup", "dialog");
  trigger.setAttribute("aria-controls", "mobile-appointment-dialog");
  trigger.hidden = true;

  const panel = document.createElement("dialog");
  const icons = new URL("assets/treatment-icons.svg?v=iconos-planos", document.currentScript.src);
  panel.id = "mobile-appointment-dialog";
  panel.className = "appointment-dialog";
  panel.setAttribute("aria-labelledby", "mobile-appointment-title");
  panel.setAttribute("data-lenis-prevent", "");
  panel.innerHTML = `
    <div class="appointment-dialog-content">
      <header class="appointment-dialog-heading">
        <h2 id="mobile-appointment-title">Agendá tu primer consulta</h2>
        <form method="dialog">
          <button type="submit" aria-label="Cerrar" autofocus>×</button>
        </form>
      </header>
      <ul class="appointment-methods">
        <li><a class="appointment-direct" data-appointment="whatsapp"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><use href="${icons}#contact-chat"></use></svg>Escribir por WhatsApp</a></li>
        <li><a data-appointment="phone"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><use href="${icons}#contact-phone"></use></svg>Llamar al consultorio</a></li>
        <li><a data-appointment="form"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><use href="${icons}#options"></use></svg>Ir al formulario</a></li>
      </ul>
    </div>`;
  panel.querySelector('[data-appointment="whatsapp"]').href = whatsapp.href;
  panel.querySelector('[data-appointment="phone"]').href = phone.href;
  panel.querySelector('[data-appointment="form"]').href = formLink.href;
  document.body.append(trigger, panel);
  pageContent.push(trigger);
  document.documentElement.dataset.appointmentReady = "";

  const heroAction = document.querySelector(".hero .actions .button");
  const formArea = document.querySelector(".home-contact-panel");
  let passedHeroAction = !heroAction;
  let formInView = false;

  function updateTrigger() {
    if (!panel.open) trigger.hidden = !compact.matches || !passedHeroAction || formInView;
  }

  if (heroAction) {
    const heroObserver = new IntersectionObserver(([entry]) => {
      passedHeroAction = entry.boundingClientRect.bottom <= (entry.rootBounds?.top ?? 0);
      updateTrigger();
    }, { rootMargin: `-${header.offsetHeight}px 0px 0px` });
    heroObserver.observe(heroAction);
  }
  if (formArea) {
    const formObserver = new IntersectionObserver(([entry]) => {
      formInView = entry.isIntersecting;
      updateTrigger();
    }, { threshold: .05 });
    formObserver.observe(formArea);
  }

  trigger.addEventListener("click", () => panel.showModal());
  panel.addEventListener("click", (event) => {
    if (event.target === panel || event.target.closest("a")) panel.close();
  });
  panel.addEventListener("close", updateTrigger);
  compact.addEventListener("change", () => {
    if (!compact.matches && panel.open) panel.close();
    updateTrigger();
  });
  updateTrigger();
}

setupMobileAppointment();
