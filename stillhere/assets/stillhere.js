(function () {
  var form = document.getElementById("opt-in-form");
  if (!form) return;

  var confirmation = document.getElementById("confirmation");
  var errorsBox = document.getElementById("form-errors");
  var errorsList = document.getElementById("form-errors-list");
  var nameInput = document.getElementById("full-name");
  var phoneInput = document.getElementById("mobile");
  var roleInput = document.getElementById("role");
  var consentInput = document.getElementById("sms-consent");
  var resetButton = document.getElementById("signup-reset");

  var fields = {
    name: { input: nameInput, error: document.getElementById("name-error") },
    phone: { input: phoneInput, error: document.getElementById("phone-error") },
    role: { input: roleInput, error: document.getElementById("role-error") },
    consent: { input: consentInput, error: document.getElementById("consent-error") }
  };

  var roles = {
    subscriber: "Wellness Check-In Subscriber",
    contact: "Emergency Contact"
  };

  function forceUnchecked() {
    if (consentInput.dataset.touched === "true") return;
    consentInput.checked = false;
  }

  forceUnchecked();
  window.addEventListener("pageshow", forceUnchecked);

  function digits(value) {
    return String(value || "").replace(/\D/g, "");
  }

  function normalizePhone(value) {
    var d = digits(value);
    if (d.length === 11 && d.charAt(0) === "1") d = d.slice(1);
    return d;
  }

  function isValidPhone(d) {
    return /^[2-9]\d{2}[2-9]\d{6}$/.test(d);
  }

  function formatPhone(d) {
    return "(" + d.slice(0, 3) + ") " + d.slice(3, 6) + "-" + d.slice(6);
  }

  function cleanName(value) {
    return String(value || "").trim().replace(/\s+/g, " ");
  }

  function isValidName(value) {
    if (value.length < 2 || value.length > 80) return false;
    if (!/^[\p{L}\p{M}][\p{L}\p{M} .'\-]*$/u.test(value)) return false;
    var parts = value.split(" ").filter(Boolean);
    return parts.length >= 2 && parts.every(function (part) {
      return /\p{L}/u.test(part);
    });
  }

  function clearField(key) {
    var field = fields[key];
    field.input.removeAttribute("aria-invalid");
    field.error.hidden = true;
    field.error.textContent = "";
  }

  function clearErrors() {
    errorsBox.hidden = true;
    errorsList.textContent = "";
    Object.keys(fields).forEach(clearField);
  }

  function showFieldError(key, message) {
    var field = fields[key];
    field.input.setAttribute("aria-invalid", "true");
    field.error.hidden = false;
    field.error.textContent = message;
  }

  phoneInput.addEventListener("blur", function () {
    var d = normalizePhone(phoneInput.value);
    if (isValidPhone(d)) phoneInput.value = formatPhone(d);
  });

  consentInput.addEventListener("change", function () {
    consentInput.dataset.touched = "true";
    if (consentInput.checked) clearField("consent");
  });

  nameInput.addEventListener("input", function () {
    if (isValidName(cleanName(nameInput.value))) clearField("name");
  });

  phoneInput.addEventListener("input", function () {
    if (isValidPhone(normalizePhone(phoneInput.value))) clearField("phone");
  });

  roleInput.addEventListener("change", function () {
    if (roles[roleInput.value]) clearField("role");
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    clearErrors();

    var errors = [];
    var name = cleanName(nameInput.value);
    var phone = normalizePhone(phoneInput.value);
    var role = roleInput.value;

    if (!name) {
      errors.push({ key: "name", message: "Enter your full name." });
    } else if (!isValidName(name)) {
      errors.push({ key: "name", message: "Enter your first and last name." });
    }

    if (!phoneInput.value.trim()) {
      errors.push({ key: "phone", message: "Enter the mobile number where StillHere should text you." });
    } else if (!isValidPhone(phone)) {
      errors.push({ key: "phone", message: "Enter a valid 10-digit mobile number, including area code." });
    }

    if (!roles[role]) {
      errors.push({ key: "role", message: "Choose Wellness Check-In Subscriber or Emergency Contact." });
    }

    if (!consentInput.checked) {
      errors.push({
        key: "consent",
        message: "Please check the box to agree to receive SMS messages from StillHere."
      });
    }

    if (errors.length) {
      errors.forEach(function (item) {
        showFieldError(item.key, item.message);
        var li = document.createElement("li");
        li.textContent = item.message;
        errorsList.appendChild(li);
      });
      errorsBox.hidden = false;
      errorsBox.focus();
      return;
    }

    nameInput.value = name;
    phoneInput.value = formatPhone(phone);

    document.getElementById("confirm-name").textContent = name;
    document.getElementById("confirm-phone").textContent = formatPhone(phone);
    document.getElementById("confirm-role").textContent = roles[role];

    var subscriberNext = document.getElementById("confirm-subscriber");
    var contactNext = document.getElementById("confirm-contact");
    subscriberNext.hidden = role !== "subscriber";
    contactNext.hidden = role !== "contact";

    form.hidden = true;
    confirmation.hidden = false;
    document.getElementById("confirm-title").focus();
  });

  resetButton.addEventListener("click", function () {
    form.reset();
    delete consentInput.dataset.touched;
    consentInput.checked = false;
    clearErrors();
    confirmation.hidden = true;
    form.hidden = false;
    nameInput.focus();
  });
})();
