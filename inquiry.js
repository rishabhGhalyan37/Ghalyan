const contact = {
  liveForm: false,
  whatsappNumber: "+917988994477",
};

export function initInquiry() {
  const form = document.querySelector("#inquiry-form");
  const button = form.querySelector('button[type="submit"]');
  const mode = document.querySelector("#inquiry-mode");
  const status = document.querySelector("#inquiry-status");
  const whatsapp = document.querySelector("#whatsapp-link");
  const phone = form.elements.namedItem("phone");
  const textFields = ["name", "shop", "problem"].map((name) => form.elements.namedItem(name));
  let editCount = 0;

  // Netlify removes this attribute when it registers the form during deployment.
  const canSend = contact.liveForm && !form.hasAttribute("data-netlify");
  mode.hidden = canSend;
  mode.textContent = "Preview only. Try the form with sample details.";

  const whatsappNumber = contact.whatsappNumber.replace(/[\s().-]/g, "").replace(/^\+/, "");
  if (/^[1-9]\d{9,14}$/.test(whatsappNumber)) {
    whatsapp.href = `https://wa.me/${whatsappNumber}`;
    whatsapp.hidden = false;
  }

  function showStatus(state, message) {
    status.dataset.state = state;
    status.textContent = message;
  }

  form.addEventListener("input", (event) => {
    event.target.setCustomValidity?.("");
    editCount += 1;
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (button.disabled) return;

    const details = new URLSearchParams(new FormData(form));
    for (const field of textFields) {
      const value = field.value.trim();
      field.setCustomValidity(value ? "" : "Please complete this field.");
      details.set(field.name, value);
    }
    const phoneNumber = phone.value.trim();
    const phoneDigits = phoneNumber.replace(/[\s().-]/g, "");
    phone.setCustomValidity(/^\+?\d{10,15}$/.test(phoneDigits) ? "" : "Enter a phone number with 10 to 15 digits.");
    details.set("phone", phoneNumber);
    if (!form.reportValidity()) return;

    if (!canSend) {
      showStatus("preview", "Your sample request is ready. This preview keeps it on this page.");
      return;
    }

    const submittedEditCount = editCount;
    button.disabled = true;
    showStatus("pending", "Sending your request…");

    try {
      const response = await fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: details.toString(),
        mode: "same-origin",
      });
      if (!response.ok) throw new Error(`Form submission returned ${response.status}`);

      if (submittedEditCount === editCount) form.reset();
      showStatus("success", "Request received. Ghalyan will contact you to confirm a time.");
    } catch {
      showStatus("error", "We couldn’t confirm your request. Your details are still here. Please try again.");
    } finally {
      button.disabled = false;
    }
  });

  button.disabled = false;
}
