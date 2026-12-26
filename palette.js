(() => {
  const root = document.documentElement;
  const preferenceKey = "malventano-palette";
  const palettes = [
    { value: "actual", label: "Azul actual" },
    { value: "azul", label: "Azul claro" },
    { value: "indigo", label: "Índigo original" },
  ];
  const isPalette = value => palettes.some(palette => palette.value === value);
  const preview = new URL(location.href).searchParams.get("paleta");
  let current = "actual";
  let picker;
  let media = [];

  function readPalette() {
    try {
      return localStorage.getItem(preferenceKey);
    } catch {
      return null;
    }
  }

  function storePalette() {
    try {
      localStorage.setItem(preferenceKey, current);
    } catch {
      // The selected palette is also available in the URL.
    }
  }

  function applyPalette() {
    if (current === "actual") delete root.dataset.palette;
    else root.dataset.palette = current;

    if (picker) {
      for (const input of picker.querySelectorAll("input")) {
        input.checked = input.value === current;
      }
    }
    for (const { element, attribute, original, light, indigo } of media) {
      const next = current === "azul" ? light
        : current === "indigo" ? indigo
        : original;
      const source = next || original;
      if (element.getAttribute(attribute) !== source) element.setAttribute(attribute, source);
    }
  }

  const saved = readPalette();
  if (isPalette(preview)) {
    current = preview;
    storePalette();
  } else if (isPalette(saved)) {
    current = saved;
  }
  applyPalette();

  document.addEventListener("DOMContentLoaded", () => {
    media = [...document.querySelectorAll("[data-palette-src], [data-indigo-src]")].flatMap(element => {
      const attribute = element.matches("video") ? "poster" : "src";
      const entries = [];
      if (element.hasAttribute("srcset")) {
        entries.push({
          element, attribute: "srcset", original: element.getAttribute("srcset"),
          light: element.dataset.paletteSrcset,
        });
      }
      entries.push({
        element, attribute, original: element.getAttribute(attribute),
        light: element.dataset.paletteSrc, indigo: element.dataset.indigoSrc,
      });
      return entries;
    });

    picker = document.createElement("details");
    picker.className = "palette-switcher";
    picker.innerHTML = `
      <summary aria-label="Paletas de color" title="Paletas de color"><span class="palette-dot" aria-hidden="true"></span></summary>
      <fieldset class="palette-options">
        <legend>Paletas de color</legend>
        ${palettes.map(({ value, label }) => `
          <label><input type="radio" name="paleta" value="${value}"><span class="palette-swatch" aria-hidden="true"></span>${label}</label>
        `).join("")}
      </fieldset>`;
    document.body.append(picker);
    const trigger = picker.querySelector("summary");
    applyPalette();

    picker.addEventListener("change", (event) => {
      if (!isPalette(event.target.value)) return;
      current = event.target.value;
      applyPalette();
      storePalette();
      const url = new URL(location.href);
      url.searchParams.set("paleta", current);
      history.replaceState(history.state, "", url);
    });
    picker.addEventListener("keydown", (event) => {
      if (event.key !== "Escape" || !picker.open) return;
      event.preventDefault();
      event.stopPropagation();
      picker.open = false;
      trigger.focus();
    });
    document.addEventListener("click", (event) => {
      if (picker.open && !picker.contains(event.target)) picker.open = false;
    });
  }, { once: true });

  addEventListener("pageshow", (event) => {
    if (!event.persisted) return;
    const restored = readPalette();
    if (isPalette(restored)) current = restored;
    applyPalette();
  });
})();
