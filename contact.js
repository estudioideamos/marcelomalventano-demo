const form = document.querySelector(".inquiry-form");

if (form) {
  const field = (id) => document.getElementById(id).value.trim();
  const submitButton = form.querySelector('button[type="submit"]');
  const channels = form.querySelector(".form-channels");
  const whatsapp = channels.querySelector("[data-send-whatsapp]");
  const emailLink = channels.querySelector("[data-send-email]");
  const emailDestination = emailLink.getAttribute("href");
  const messageField = form.querySelector("#patient-message");
  const requiredFields = [...form.querySelectorAll("[required]")];
  const errors = {
    "patient-name": "Escribí tu nombre y apellido.",
    "patient-email": "Ingresá un correo electrónico válido.",
    "patient-message": "Escribí un mensaje.",
  };
  let focusFrame;

  if (messageField.required) {
    messageField.addEventListener("input", () => {
      messageField.setCustomValidity(messageField.value && !messageField.value.trim() ? "Escribí un mensaje." : "");
    });
  }

  for (const input of requiredFields) {
    const hint = document.createElement("small");
    hint.id = `${input.id}-error`;
    hint.className = "form-error";
    hint.hidden = true;
    input.after(hint);
    const description = input.getAttribute("aria-describedby");

    function updateError() {
      const invalid = !input.validity.valid;
      hint.textContent = invalid ? errors[input.id] : "";
      hint.hidden = !invalid;
      if (invalid) {
        input.setAttribute("aria-invalid", "true");
        input.setAttribute("aria-describedby", [description, hint.id].filter(Boolean).join(" "));
      } else {
        input.removeAttribute("aria-invalid");
        if (description) input.setAttribute("aria-describedby", description);
        else input.removeAttribute("aria-describedby");
      }
    }

    input.addEventListener("invalid", (event) => {
      event.preventDefault();
      updateError();
      if (focusFrame) return;
      focusFrame = requestAnimationFrame(() => {
        focusFrame = undefined;
        form.querySelector('[aria-invalid="true"]')?.focus();
      });
    });
    input.addEventListener("input", () => {
      if (!hint.hidden) updateError();
    });
  }

  form.addEventListener("input", () => {
    channels.hidden = true;
    submitButton.hidden = false;
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = field("patient-name");
    const email = field("patient-email");
    const phone = form.querySelector("#patient-phone")?.value.trim();
    const request = field("request-type");
    const note = field("patient-message");

    const message = [
      `Hola, soy ${name}.`,
      `Motivo: ${request}`,
      email && `Correo electrónico: ${email}`,
      phone && `Teléfono: ${phone}`,
      note,
    ].filter(Boolean).join("\n");
    const whatsappUrl = new URL(form.action);
    whatsappUrl.searchParams.set("text", message);
    whatsapp.href = whatsappUrl.href;
    emailLink.href = emailDestination + "?subject=" + encodeURIComponent("Solicitud de consulta") +
      "&body=" + encodeURIComponent(message.replace(/\n/g, "\r\n"));
    channels.hidden = false;
    submitButton.hidden = true;
    whatsapp.focus();
  });

  form.hidden = false;
}

if (navigator.clipboard?.writeText) {
  for (const button of document.querySelectorAll("[data-copy-address]")) {
    const address = document.getElementById(button.dataset.copyAddress);
    const status = button.parentElement.querySelector(".office-copy-status");
    let clearStatus;

    button.hidden = false;
    button.addEventListener("click", async () => {
      clearTimeout(clearStatus);
      status.textContent = "";
      try {
        await navigator.clipboard.writeText(address.textContent.trim());
        status.textContent = "Dirección copiada.";
        clearStatus = setTimeout(() => { status.textContent = ""; }, 2800);
      } catch {
        status.textContent = "Podés seleccionar y copiar la dirección.";
      }
    });
  }
}
