const form = document.querySelector(".inquiry-form");

if (form) {
  const field = (id) => document.getElementById(id).value.trim();
  const officeOptions = form.elements.namedItem("preferred-office");
  const optionalDetails = form.querySelector("details");

  if (officeOptions) {
    form.addEventListener("formdata", (event) => {
      event.formData.delete("preferred-office");
    });
  }

  optionalDetails?.addEventListener("invalid", () => {
    optionalDetails.open = true;
  }, true);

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
