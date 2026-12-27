(function () {
  var form = document.getElementById("opt-in-form");
  if (!form) return;

  var SIGNUP_URL = "https://stillhere-backend-production-96362866.up.railway.app/api/signup";
  var DISCLOSURE_VERSION = "2026-12-18";
  var DEFAULT_SOURCE_URL = "https://bobneeb.com/stillhere/";
  var MAX_CONTACTS = 3;

  var confirmation = document.getElementById("confirmation");
  var errorsBox = document.getElementById("form-errors");
  var errorsTitle = document.getElementById("form-errors-title");
  var errorsList = document.getElementById("form-errors-list");
  var nameInput = document.getElementById("full-name");
  var phoneInput = document.getElementById("mobile");
  var timezoneInput = document.getElementById("timezone");
  var checkInInput = document.getElementById("check-in-time");
  var secondCheckInInput = document.getElementById("second-check-in-time");
  var consentInput = document.getElementById("sms-consent");
  var websiteInput = document.getElementById("website");
  var submitButton = document.getElementById("signup-submit");
  var resetButton = document.getElementById("signup-reset");
  var addContactButton = document.getElementById("add-contact");
  var contactsList = document.getElementById("contacts-list");
  var contactsError = document.getElementById("contacts-error");
  var contactsFields = document.getElementById("contacts-fields");
  var selfTestInput = document.getElementById("self-test");
  var selfTestActive = document.getElementById("self-test-active");
  var submitLabel = submitButton.textContent;

  var fields = {
    name: { input: nameInput, error: document.getElementById("name-error") },
    phone: { input: phoneInput, error: document.getElementById("phone-error") },
    timezone: { input: timezoneInput, error: document.getElementById("timezone-error") },
    checkIn: { input: checkInInput, error: document.getElementById("check-in-error") },
    secondCheckIn: { input: secondCheckInInput, error: document.getElementById("second-check-in-error") },
    consent: { input: consentInput, error: document.getElementById("consent-error") }
  };

  var submitting = false;
  var contactSeq = 0;

  var US_TIMEZONES = [
    { value: "America/New_York", label: "Eastern — America/New_York" },
    { value: "America/Indiana/Indianapolis", label: "Indiana (Eastern) — America/Indiana/Indianapolis" },
    { value: "America/Chicago", label: "Central — America/Chicago" },
    { value: "America/Denver", label: "Mountain — America/Denver" },
    { value: "America/Phoenix", label: "Arizona — America/Phoenix" },
    { value: "America/Los_Angeles", label: "Pacific — America/Los_Angeles" },
    { value: "America/Anchorage", label: "Alaska — America/Anchorage" },
    { value: "Pacific/Honolulu", label: "Hawaii — Pacific/Honolulu" }
  ];

  function forceUnchecked() {
    consentInput.checked = false;
    delete consentInput.dataset.touched;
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

  function normalizeTime(value) {
    var raw = String(value || "").trim();
    var match = raw.match(/^(\d{2}):(\d{2})(?::\d{2})?$/);
    if (!match) return "";
    var hours = Number(match[1]);
    var minutes = Number(match[2]);
    if (hours > 23 || minutes > 59) return "";
    return match[1] + ":" + match[2];
  }

  function formatTimeLabel(value) {
    var time = normalizeTime(value);
    if (!time) return "";
    var parts = time.split(":");
    var hours = Number(parts[0]);
    var minutes = parts[1];
    var suffix = hours >= 12 ? "PM" : "AM";
    var hour12 = hours % 12;
    if (hour12 === 0) hour12 = 12;
    return hour12 + ":" + minutes + " " + suffix;
  }

  function isValidTimeZone(value) {
    if (!value) return false;
    try {
      Intl.DateTimeFormat("en-US", { timeZone: value }).format();
      return true;
    } catch (error) {
      return false;
    }
  }

  function isUsTimeZone(value) {
    return /^(America\/|US\/|Pacific\/Honolulu$|Pacific\/Guam$|Pacific\/Saipan$|Pacific\/Pago_Pago$|Pacific\/Midway$|Pacific\/Wake$|Navajo$)/.test(value);
  }

  var TIMEZONE_ALIASES = {
    "America/Indianapolis": "America/Indiana/Indianapolis",
    "America/Fort_Wayne": "America/Indiana/Indianapolis",
    "US/East-Indiana": "America/Indiana/Indianapolis",
    "America/Louisville": "America/Kentucky/Louisville",
    "America/Knox_IN": "America/Indiana/Knox",
    "US/Eastern": "America/New_York",
    "US/Michigan": "America/Detroit",
    "US/Central": "America/Chicago",
    "US/Mountain": "America/Denver",
    "US/Arizona": "America/Phoenix",
    "US/Pacific": "America/Los_Angeles",
    "US/Alaska": "America/Anchorage",
    "US/Aleutian": "America/Adak",
    "US/Hawaii": "Pacific/Honolulu",
    "US/Samoa": "Pacific/Pago_Pago",
    "Pacific/Samoa": "Pacific/Pago_Pago",
    "Navajo": "America/Denver"
  };

  function timezoneLabel(value) {
    var i;
    for (i = 0; i < timezoneInput.options.length; i += 1) {
      if (timezoneInput.options[i].value === value) {
        return timezoneInput.options[i].textContent;
      }
    }
    return value;
  }

  function optionExists(value) {
    var i;
    for (i = 0; i < timezoneInput.options.length; i += 1) {
      if (timezoneInput.options[i].value === value) return true;
    }
    return false;
  }

  function applyBrowserTimeZone() {
    var browserZone = "";
    try {
      browserZone = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    } catch (error) {
      browserZone = "";
    }
    if (!isValidTimeZone(browserZone)) return;
    var resolvedZone = TIMEZONE_ALIASES[browserZone] || browserZone;
    if (!isValidTimeZone(resolvedZone)) resolvedZone = browserZone;
    if (!optionExists(resolvedZone) && (isUsTimeZone(resolvedZone) || isUsTimeZone(browserZone))) {
      var option = document.createElement("option");
      option.value = resolvedZone;
      option.textContent = resolvedZone;
      timezoneInput.appendChild(option);
    }
    if (optionExists(resolvedZone)) timezoneInput.value = resolvedZone;
    else if (optionExists(browserZone)) timezoneInput.value = browserZone;
  }

  applyBrowserTimeZone();
  syncSelfTestUi();

  function clearField(key) {
    var field = fields[key];
    field.input.removeAttribute("aria-invalid");
    field.error.hidden = true;
    field.error.textContent = "";
  }

  function clearContactErrors() {
    contactsError.hidden = true;
    contactsError.textContent = "";
    Array.prototype.forEach.call(contactsList.querySelectorAll("input"), function (input) {
      input.removeAttribute("aria-invalid");
    });
    Array.prototype.forEach.call(contactsList.querySelectorAll(".field-error"), function (error) {
      error.hidden = true;
      error.textContent = "";
    });
  }

  function clearErrors() {
    errorsBox.hidden = true;
    errorsTitle.textContent = "Please fix the following before signing up:";
    errorsList.textContent = "";
    Object.keys(fields).forEach(clearField);
    clearContactErrors();
  }

  function showFieldError(key, message) {
    var field = fields[key];
    field.input.setAttribute("aria-invalid", "true");
    field.error.hidden = false;
    field.error.textContent = message;
  }

  function showErrors(title, messages) {
    errorsTitle.textContent = title;
    errorsList.textContent = "";
    messages.forEach(function (message) {
      var li = document.createElement("li");
      li.textContent = message;
      errorsList.appendChild(li);
    });
    errorsBox.hidden = false;
    errorsBox.focus();
  }

  function contactRows() {
    return Array.prototype.slice.call(contactsList.querySelectorAll(".contact-row"));
  }

  function selfTestSelected() {
    return Boolean(selfTestInput && selfTestInput.checked);
  }

  function syncSelfTestUi() {
    var enabled = selfTestSelected();
    if (selfTestActive) selfTestActive.hidden = !enabled;
    if (contactsFields) contactsFields.hidden = enabled;
    updateAddContactButton();
  }

  function updateAddContactButton() {
    var atLimit = contactRows().length >= MAX_CONTACTS;
    addContactButton.hidden = atLimit || selfTestSelected();
    addContactButton.disabled = submitting || atLimit || selfTestSelected();
  }

  function addContactRow() {
    if (contactRows().length >= MAX_CONTACTS) return;
    contactSeq += 1;
    var index = contactRows().length + 1;
    var row = document.createElement("div");
    row.className = "contact-row";
    row.dataset.contactId = String(contactSeq);

    var headingId = "contact-" + contactSeq + "-title";
    var nameId = "contact-" + contactSeq + "-name";
    var phoneId = "contact-" + contactSeq + "-mobile";
    var nameErrorId = nameId + "-error";
    var phoneErrorId = phoneId + "-error";

    row.innerHTML =
      '<div class="contact-row-head">' +
        '<h3 id="' + headingId + '">Emergency contact ' + index + "</h3>" +
        '<button class="button secondary contact-remove" type="button">Remove</button>' +
      "</div>" +
      '<div class="form-row">' +
        '<label for="' + nameId + '">Full Name <span class="req" aria-hidden="true">*</span></label>' +
        '<input id="' + nameId + '" name="contact-name" type="text" autocomplete="off" autocapitalize="words" maxlength="80" required aria-required="true" aria-describedby="' + nameErrorId + '">' +
        '<p id="' + nameErrorId + '" class="field-error" hidden></p>' +
      "</div>" +
      '<div class="form-row">' +
        '<label for="' + phoneId + '">US Mobile Phone Number <span class="req" aria-hidden="true">*</span></label>' +
        '<input id="' + phoneId + '" name="contact-mobile" type="tel" autocomplete="off" inputmode="tel" maxlength="20" placeholder="(555) 555-0100" required aria-required="true" aria-describedby="' + phoneErrorId + '">' +
        '<p id="' + phoneErrorId + '" class="field-error" hidden></p>' +
      "</div>";

    row.setAttribute("aria-labelledby", headingId);
    contactsList.appendChild(row);
    renumberContacts();
    updateAddContactButton();
    row.querySelector("input").focus();
  }

  function renumberContacts() {
    contactRows().forEach(function (row, index) {
      var heading = row.querySelector("h3");
      var removeButton = row.querySelector(".contact-remove");
      heading.textContent = "Emergency contact " + (index + 1);
      removeButton.setAttribute("aria-label", "Remove emergency contact " + (index + 1));
    });
  }

  function collectContacts() {
    return contactRows().map(function (row) {
      var nameInputEl = row.querySelector('input[name="contact-name"]');
      var phoneInputEl = row.querySelector('input[name="contact-mobile"]');
      return {
        row: row,
        nameInput: nameInputEl,
        phoneInput: phoneInputEl,
        nameError: row.querySelector("#" + nameInputEl.id + "-error"),
        phoneError: row.querySelector("#" + phoneInputEl.id + "-error"),
        fullName: cleanName(nameInputEl.value),
        mobileDigits: normalizePhone(phoneInputEl.value)
      };
    });
  }

  function setSubmitting(isSubmitting) {
    submitting = isSubmitting;
    submitButton.disabled = isSubmitting;
    submitButton.textContent = isSubmitting ? "Signing up…" : submitLabel;
    addContactButton.disabled = isSubmitting || contactRows().length >= MAX_CONTACTS || selfTestSelected();
    if (selfTestInput) selfTestInput.disabled = isSubmitting;
    Array.prototype.forEach.call(form.querySelectorAll(".contact-remove"), function (button) {
      button.disabled = isSubmitting;
    });
  }

  function sourceUrl() {
    try {
      if (window.location && window.location.href) return window.location.href;
    } catch (error) {}
    return DEFAULT_SOURCE_URL;
  }

  function serverMessages(payload) {
    var messages = [];
    if (!payload || typeof payload !== "object") return messages;
    if (Array.isArray(payload.errors)) {
      payload.errors.forEach(function (item) {
        if (typeof item === "string" && item.trim()) messages.push(item.trim());
        else if (item && typeof item.message === "string" && item.message.trim()) messages.push(item.message.trim());
      });
    }
    if (!messages.length && typeof payload.error === "string" && payload.error.trim()) {
      messages.push(payload.error.trim());
    }
    return messages;
  }

  function fallbackError(status) {
    if (status === 409) return "This mobile number is already signed up for StillHere.";
    if (status === 429) return "Too many sign-up attempts. Please wait a few minutes and try again.";
    if (status === 400) return "StillHere could not accept this sign-up. Please check the form and try again.";
    return "StillHere could not complete this sign-up. Please try again.";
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

  timezoneInput.addEventListener("change", function () {
    if (isValidTimeZone(timezoneInput.value)) clearField("timezone");
  });

  checkInInput.addEventListener("input", function () {
    if (normalizeTime(checkInInput.value)) clearField("checkIn");
  });

  secondCheckInInput.addEventListener("input", function () {
    var second = normalizeTime(secondCheckInInput.value);
    if (!secondCheckInInput.value || (second && second !== normalizeTime(checkInInput.value))) {
      clearField("secondCheckIn");
    }
  });

  if (selfTestInput) {
    selfTestInput.addEventListener("change", function () {
      if (submitting) return;
      syncSelfTestUi();
      if (selfTestSelected()) clearContactErrors();
    });
  }

  addContactButton.addEventListener("click", function () {
    if (submitting || selfTestSelected()) return;
    addContactRow();
  });

  contactsList.addEventListener("click", function (event) {
    var button = event.target.closest(".contact-remove");
    if (!button || submitting) return;
    var row = button.closest(".contact-row");
    if (!row) return;
    row.remove();
    renumberContacts();
    updateAddContactButton();
    addContactButton.focus();
  });

  contactsList.addEventListener("blur", function (event) {
    var input = event.target;
    if (!input || input.name !== "contact-mobile") return;
    var d = normalizePhone(input.value);
    if (isValidPhone(d)) input.value = formatPhone(d);
  }, true);

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (submitting) return;
    clearErrors();

    var errors = [];
    var name = cleanName(nameInput.value);
    var phone = normalizePhone(phoneInput.value);
    var timezone = timezoneInput.value;
    var checkInTime = normalizeTime(checkInInput.value);
    var secondCheckInTime = normalizeTime(secondCheckInInput.value);
    var usingSelfTest = selfTestSelected();
    var contacts = usingSelfTest ? [] : collectContacts();
    var seenContactPhones = {};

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

    if (!timezone) {
      errors.push({ key: "timezone", message: "Choose your time zone." });
    } else if (!isValidTimeZone(timezone)) {
      errors.push({ key: "timezone", message: "Choose a valid time zone." });
    }

    if (!checkInInput.value) {
      errors.push({ key: "checkIn", message: "Choose your daily check-in time." });
    } else if (!checkInTime) {
      errors.push({ key: "checkIn", message: "Enter a valid daily check-in time." });
    }

    if (secondCheckInInput.value) {
      if (!secondCheckInTime) {
        errors.push({ key: "secondCheckIn", message: "Enter a valid second check-in time, or leave it blank." });
      } else if (secondCheckInTime === checkInTime) {
        errors.push({ key: "secondCheckIn", message: "Choose a second check-in time that is different from the first." });
      }
    }

    contacts.forEach(function (contact, index) {
      var label = "emergency contact " + (index + 1);
      if (!contact.fullName) {
        errors.push({ contact: contact, field: "name", message: "Enter the full name for " + label + "." });
      } else if (!isValidName(contact.fullName)) {
        errors.push({ contact: contact, field: "name", message: "Enter a first and last name for " + label + "." });
      }

      if (!contact.phoneInput.value.trim()) {
        errors.push({ contact: contact, field: "phone", message: "Enter a US mobile number for " + label + "." });
      } else if (!isValidPhone(contact.mobileDigits)) {
        errors.push({ contact: contact, field: "phone", message: "Enter a valid 10-digit mobile number for " + label + "." });
      } else if (seenContactPhones[contact.mobileDigits]) {
        errors.push({ contact: contact, field: "phone", message: "Each emergency contact needs a different mobile number." });
      } else {
        seenContactPhones[contact.mobileDigits] = true;
      }
    });

    if (!consentInput.checked) {
      errors.push({
        key: "consent",
        message: "Please check the box to agree to receive SMS messages from StillHere."
      });
    }

    if (errors.length) {
      errors.forEach(function (item) {
        if (item.key) {
          showFieldError(item.key, item.message);
        } else if (item.contact) {
          var input = item.field === "name" ? item.contact.nameInput : item.contact.phoneInput;
          var errorEl = item.field === "name" ? item.contact.nameError : item.contact.phoneError;
          input.setAttribute("aria-invalid", "true");
          errorEl.hidden = false;
          errorEl.textContent = item.message;
        }
      });
      showErrors("Please fix the following before signing up:", errors.map(function (item) {
        return item.message;
      }));
      return;
    }

    nameInput.value = name;
    phoneInput.value = formatPhone(phone);
    checkInInput.value = checkInTime;
    if (secondCheckInTime) secondCheckInInput.value = secondCheckInTime;
    contacts.forEach(function (contact) {
      contact.nameInput.value = contact.fullName;
      contact.phoneInput.value = formatPhone(contact.mobileDigits);
    });

    var emergencyContacts = contacts.map(function (contact) {
      return {
        fullName: contact.fullName,
        mobile: formatPhone(contact.mobileDigits)
      };
    });
    if (usingSelfTest) {
      emergencyContacts = [{
        fullName: name,
        mobile: formatPhone(phone)
      }];
    }

    var payload = {
      fullName: name,
      mobile: formatPhone(phone),
      timezone: timezone,
      checkInLocalTime: checkInTime,
      emergencyContacts: emergencyContacts,
      consent: true,
      disclosureVersion: DISCLOSURE_VERSION,
      sourceUrl: sourceUrl(),
      website: websiteInput ? websiteInput.value : ""
    };

    if (secondCheckInTime) payload.secondCheckInLocalTime = secondCheckInTime;
    else payload.secondCheckInLocalTime = null;

    setSubmitting(true);

    fetch(SIGNUP_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify(payload)
    }).then(function (response) {
      return response.text().then(function (text) {
        var data = null;
        if (text) {
          try {
            data = JSON.parse(text);
          } catch (error) {
            data = null;
          }
        }
        return { response: response, data: data };
      });
    }).then(function (result) {
      var response = result.response;
      var data = result.data;
      if (response.ok && data && data.ok === true) {
        document.getElementById("confirm-name").textContent = name;
        document.getElementById("confirm-phone").textContent = formatPhone(phone);
        document.getElementById("confirm-timezone").textContent = timezoneLabel(timezone);
        document.getElementById("confirm-check-in").textContent = formatTimeLabel(checkInTime) + " local time";
        document.getElementById("confirm-second-check-in").textContent = secondCheckInTime
          ? formatTimeLabel(secondCheckInTime) + " local time"
          : "None. One check-in a day.";
        var selfContactListed = usingSelfTest || contacts.some(function (contact) {
          return contact.mobileDigits === phone;
        });
        var realContacts = contacts.filter(function (contact) {
          return contact.mobileDigits !== phone;
        });
        if (selfContactListed && realContacts.length === 0) {
          document.getElementById("confirm-contacts").textContent = "Self-test mode is on. Missed check-in alerts will go to your own phone so you can try StillHere. Please add a real emergency contact soon from Settings.";
        } else if (selfContactListed && realContacts.length === 1) {
          document.getElementById("confirm-contacts").textContent = "Self-test mode is on, and 1 real emergency contact was added. They will receive a one-time intro text asking them to reply YES. Self-test mode ends automatically once a real contact opts in.";
        } else if (selfContactListed) {
          document.getElementById("confirm-contacts").textContent = "Self-test mode is on, and " + realContacts.length + " real emergency contacts were added. Each will receive a one-time intro text asking them to reply YES. Self-test mode ends automatically once a real contact opts in.";
        } else if (contacts.length === 0) {
          document.getElementById("confirm-contacts").textContent = "None added.";
        } else if (contacts.length === 1) {
          document.getElementById("confirm-contacts").textContent = "1 emergency contact added. They will receive a one-time intro text asking them to reply YES before any alerts are sent.";
        } else {
          document.getElementById("confirm-contacts").textContent = contacts.length + " emergency contacts added. Each will receive a one-time intro text asking them to reply YES before any alerts are sent.";
        }
        document.getElementById("confirm-next").textContent = secondCheckInTime
          ? "Expect a confirmation text, then daily check-in texts at " + formatTimeLabel(checkInTime) + " and " + formatTimeLabel(secondCheckInTime) + " local time. Reply OK when you’re all set."
          : "Expect a confirmation text, then a daily check-in text at " + formatTimeLabel(checkInTime) + " local time. Reply OK when you’re all set.";

        form.hidden = true;
        confirmation.hidden = false;
        document.getElementById("confirm-title").focus();
        return;
      }

      var messages = serverMessages(data);
      if (!messages.length) messages = [fallbackError(response.status)];
      showErrors("StillHere could not complete this sign-up:", messages);
    }).catch(function () {
      showErrors("StillHere could not complete this sign-up:", [
        "StillHere could not be reached. Check your connection and try again."
      ]);
    }).then(function () {
      if (!confirmation.hidden) return;
      setSubmitting(false);
    });
  });

  resetButton.addEventListener("click", function () {
    form.reset();
    contactsList.textContent = "";
    contactSeq = 0;
    syncSelfTestUi();
    applyBrowserTimeZone();
    checkInInput.value = "09:00";
    forceUnchecked();
    clearErrors();
    setSubmitting(false);
    confirmation.hidden = true;
    form.hidden = false;
    nameInput.focus();
  });
})();
