(() => {
  const root = document.documentElement;
  const preferenceKey = "malventano-palette";
  const url = new URL(location.href);
  const preview = url.searchParams.get("paleta");
  let saved;
  try {
    saved = localStorage.getItem(preferenceKey);
  } catch {
    // The switch also works for this page when storage is blocked.
  }

  let luminous = preview === "azul" || (preview !== "actual" && saved === "azul");
  let toggle;
  let media = [];

  function applyPalette() {
    if (luminous) root.dataset.palette = "azul";
    else delete root.dataset.palette;
    if (toggle) {
      toggle.setAttribute("aria-checked", String(luminous));
      toggle.title = luminous ? "Volver a la paleta actual" : "Probar la paleta azul luminosa";
    }
    for (const { element, attribute, original } of media) {
      const next = luminous ? element.dataset.paletteSrc : original;
      if (element.getAttribute(attribute) !== next) element.setAttribute(attribute, next);
    }
  }

  function storePalette() {
    try {
      localStorage.setItem(preferenceKey, luminous ? "azul" : "actual");
    } catch {
      // Keep the current page usable without storage.
    }
  }

  applyPalette();
  if (preview === "azul" || preview === "actual") storePalette();

  document.addEventListener("DOMContentLoaded", () => {
    media = Array.from(document.querySelectorAll("[data-palette-src]"), (element) => {
      const attribute = element.matches("video") ? "poster" : "src";
      return { element, attribute, original: element.getAttribute(attribute) };
    });
    const brand = document.querySelector(".top .brand");
    if (!brand) return;

    const group = document.createElement("div");
    group.className = "brand-palette";
    toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "palette-switch";
    toggle.setAttribute("role", "switch");
    toggle.setAttribute("aria-label", "Paleta azul luminosa");
    toggle.innerHTML = '<span class="palette-track" aria-hidden="true"></span><span class="palette-caption" aria-hidden="true">Azul claro</span>';
    brand.before(group);
    group.append(brand, toggle);
    applyPalette();

    toggle.addEventListener("click", () => {
      luminous = !luminous;
      applyPalette();
      storePalette();
      const current = new URL(location.href);
      if (current.searchParams.has("paleta")) {
        current.searchParams.set("paleta", luminous ? "azul" : "actual");
        history.replaceState(history.state, "", current);
      }
    });
  }, { once: true });

  addEventListener("pageshow", (event) => {
    if (!event.persisted) return;
    try {
      const savedPalette = localStorage.getItem(preferenceKey);
      if (savedPalette) luminous = savedPalette === "azul";
    } catch {
      // Keep the palette already displayed in this tab.
    }
    applyPalette();
  });
})();
