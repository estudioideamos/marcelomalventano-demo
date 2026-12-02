const form = document.querySelector(".inquiry-form");

if (form) {
  const field = (id) => document.getElementById(id).value.trim();
  const officeOptions = form.elements.namedItem("preferred-office");
  const messageField = form.querySelector("#patient-message");

  if (officeOptions) {
    form.addEventListener("formdata", (event) => {
      event.formData.delete("preferred-office");
    });
  }

  if (messageField.required) {
    messageField.addEventListener("input", () => {
      messageField.setCustomValidity(messageField.value && !messageField.value.trim() ? "Escribí un mensaje." : "");
    });
  }

  form.addEventListener("submit", () => {
    const name = field("patient-name");
    const email = field("patient-email");
    const request = field("request-type");
    const office = officeOptions ? officeOptions.value : field("preferred-office");
    const note = field("patient-message");

    form.elements.namedItem("text").value = [
      `Hola, soy ${name}.`,
      `Motivo: ${request}`,
      office && `Sede o modalidad: ${office}`,
      email && `Correo electrónico: ${email}`,
      note,
    ].filter(Boolean).join("\n");
  });

  form.hidden = false;
}
