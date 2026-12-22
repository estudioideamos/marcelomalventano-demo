const form = document.querySelector(".inquiry-form");

if (form) {
  const field = (id) => document.getElementById(id).value.trim();
  const messageField = form.querySelector("#patient-message");

  if (messageField.required) {
    messageField.addEventListener("input", () => {
      messageField.setCustomValidity(messageField.value && !messageField.value.trim() ? "Escribí un mensaje." : "");
    });
  }

  form.addEventListener("submit", () => {
    const name = field("patient-name");
    const email = field("patient-email");
    const phone = form.querySelector("#patient-phone")?.value.trim();
    const request = field("request-type");
    const note = field("patient-message");

    form.elements.namedItem("text").value = [
      `Hola, soy ${name}.`,
      `Motivo: ${request}`,
      email && `Correo electrónico: ${email}`,
      phone && `Teléfono: ${phone}`,
      note,
    ].filter(Boolean).join("\n");
  });

  form.hidden = false;
}
