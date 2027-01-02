(function () {
  var page = document.getElementById("signin-panel");
  if (!page) return;

  var API_BASE = "https://stillhere-backend-production-96362866.up.railway.app";
  var TOKEN_KEY = "stillhere.settings.session_token";
  var EXPIRES_KEY = "stillhere.settings.expires_at";
  var PENDING_MOBILE_KEY = "stillhere.settings.pending_mobile";
  var MAX_CONTACTS = 3;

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

  var STATUS_LABELS = {
    pending_intro: "Waiting to send intro",
    intro_sent: "Intro sent — waiting for YES",
    opted_in: "Opted in",
    opted_out: "Opted out",
    declined: "Declined"
  };

  var loadingBox = document.getElementById("session-loading");
  var signinPanel = document.getElementById("signin-panel");
  var dashboard = document.getElementById("dashboard");
  var pageBanner = document.getElementById("page-banner");
  var pageError = document.getElementById("page-error");
  var pageErrorTitle = document.getElementById("page-error-title");
  var pageErrorList = document.getElementById("page-error-list");

  var requestForm = document.getElementById("request-code-form");
  var verifyForm = document.getElementById("verify-code-form");
  var mobileInput = document.getElementById("signin-mobile");
  var mobileError = document.getElementById("signin-mobile-error");
  var codeInput = document.getElementById("signin-code");
  var codeError = document.getElementById("signin-code-error");
  var requestSubmit = document.getElementById("request-code-submit");
  var verifySubmit = document.getElementById("verify-code-submit");
  var resendButton = document.getElementById("resend-code");
  var changeMobileButton = document.getElementById("change-mobile");
  var verifyMobileDisplay = document.getElementById("verify-mobile-display");

  var signOutButton = document.getElementById("sign-out");
  var dashboardHello = document.getElementById("dashboard-hello");
  var accountName = document.getElementById("account-name");
  var accountPhone = document.getElementById("account-phone");
  var accountStatus = document.getElementById("account-status");

  var scheduleForm = document.getElementById("schedule-form");
  var timezoneInput = document.getElementById("timezone");
  var checkInInput = document.getElementById("check-in-time");
  var secondEnabled = document.getElementById("second-check-in-enabled");
  var secondRow = document.getElementById("second-check-in-row");
  var secondCheckInInput = document.getElementById("second-check-in-time");
  var clearSecondButton = document.getElementById("clear-second-check-in");
  var nudgeInput = document.getElementById("nudge-after");
  var graceInput = document.getElementById("grace-window");
  var nudgeHelper = document.getElementById("nudge-helper");
  var graceHelper = document.getElementById("grace-helper");
  var scheduleSubmit = document.getElementById("schedule-submit");
  var scheduleSuccess = document.getElementById("schedule-success");
  var scheduleErrors = document.getElementById("schedule-errors");
  var scheduleErrorsTitle = document.getElementById("schedule-errors-title");
  var scheduleErrorsList = document.getElementById("schedule-errors-list");

  var alertsForm = document.getElementById("alerts-form");
  var alertsHelp = document.getElementById("alerts-help");
  var alertIntervalSelect = document.getElementById("alert-interval");
  var alertIntervalCustomRow = document.getElementById("alert-interval-custom-row");
  var alertIntervalCustom = document.getElementById("alert-interval-custom");
  var alertIntervalHelper = document.getElementById("alert-interval-helper");
  var quietModeDefault = document.getElementById("quiet-mode-default");
  var quietModeCustom = document.getElementById("quiet-mode-custom");
  var quietModeOff = document.getElementById("quiet-mode-off");
  var quietCustomRow = document.getElementById("quiet-custom-row");
  var quietStartInput = document.getElementById("quiet-start");
  var quietEndInput = document.getElementById("quiet-end");
  var quietHoursHelper = document.getElementById("quiet-hours-helper");
  var alertsSubmit = document.getElementById("alerts-submit");
  var alertsSuccess = document.getElementById("alerts-success");
  var alertsErrors = document.getElementById("alerts-errors");
  var alertsErrorsTitle = document.getElementById("alerts-errors-title");
  var alertsErrorsList = document.getElementById("alerts-errors-list");

  var pauseCurrent = document.getElementById("pause-current");
  var pauseForm = document.getElementById("pause-form");
  var pauseStartNow = document.getElementById("pause-start-now");
  var pauseStartRow = document.getElementById("pause-start-row");
  var pauseStartInput = document.getElementById("pause-start");
  var pauseEndInput = document.getElementById("pause-end");
  var pauseSubmit = document.getElementById("pause-submit");
  var pauseCancelButton = document.getElementById("pause-cancel");
  var pauseCancelConfirm = document.getElementById("pause-cancel-confirm");
  var pauseCancelCopy = document.getElementById("pause-cancel-copy");
  var pauseCancelYes = document.getElementById("pause-cancel-yes");
  var pauseCancelNo = document.getElementById("pause-cancel-no");
  var pauseCurrentActions = document.getElementById("pause-current-actions");
  var pauseSuccess = document.getElementById("pause-success");
  var pauseErrors = document.getElementById("pause-errors");
  var pauseErrorsTitle = document.getElementById("pause-errors-title");
  var pauseErrorsList = document.getElementById("pause-errors-list");
  var pauseStatusDisplay = document.getElementById("pause-current-status");
  var pauseStartDisplay = document.getElementById("pause-start-display");
  var pauseEndDisplay = document.getElementById("pause-end-display");

  var contactsList = document.getElementById("contacts-list");
  var contactsEmpty = document.getElementById("contacts-empty");
  var addContactForm = document.getElementById("add-contact-form");
  var addContactName = document.getElementById("add-contact-name");
  var addContactMobile = document.getElementById("add-contact-mobile");
  var addContactSubmit = document.getElementById("add-contact-submit");
  var contactsSuccess = document.getElementById("contacts-success");
  var contactsErrors = document.getElementById("contacts-errors");
  var contactsErrorsTitle = document.getElementById("contacts-errors-title");
  var contactsErrorsList = document.getElementById("contacts-errors-list");
  var contactsTimezoneHint = document.getElementById("contacts-timezone-hint");
  var selfTestBanner = document.getElementById("self-test-banner");
  var selfTestAddContact = document.getElementById("self-test-add-contact");
  var selfTestOffer = document.getElementById("self-test-offer");
  var selfTestEnable = document.getElementById("self-test-enable");

  var busy = false;
  var settings = null;
  var pendingMobile = "";
  var requestLabel = requestSubmit.textContent;
  var verifyLabel = verifySubmit.textContent;
  var scheduleLabel = scheduleSubmit.textContent;
  var pauseLabel = pauseSubmit.textContent;
  var addContactLabel = addContactSubmit.textContent;
  var alertsLabel = alertsSubmit ? alertsSubmit.textContent : "Save alert reminders";

  var DEFAULT_ALERT_INTERVAL_MINUTES = 120;
  var DEFAULT_QUIET_START = "22:00";
  var DEFAULT_QUIET_END = "07:00";
  var ALERT_INTERVAL_PRESETS = ["1", "1.5", "2", "3", "4", "6", "8", "12"];

  var scheduleFields = {
    timezone: { input: timezoneInput, error: document.getElementById("timezone-error") },
    check_in_local_time: { input: checkInInput, error: document.getElementById("check-in-error") },
    second_check_in_local_time: { input: secondCheckInInput, error: document.getElementById("second-check-in-error") },
    nudge_after_minutes: { input: nudgeInput, error: document.getElementById("nudge-error") },
    grace_window_minutes: { input: graceInput, error: document.getElementById("grace-error") }
  };

  var alertFields = {
    alert_resend_interval_minutes: { input: alertIntervalSelect, error: document.getElementById("alert-interval-error") },
    quiet_start: { input: quietStartInput, error: document.getElementById("quiet-start-error") },
    quiet_end: { input: quietEndInput, error: document.getElementById("quiet-end-error") }
  };

  function storageGet(key) {
    try {
      return window.sessionStorage.getItem(key) || "";
    } catch (error) {
      return "";
    }
  }

  function storageSet(key, value) {
    try {
      window.sessionStorage.setItem(key, value);
    } catch (error) {}
  }

  function storageRemove(key) {
    try {
      window.sessionStorage.removeItem(key);
    } catch (error) {}
  }

  function getToken() {
    var token = storageGet(TOKEN_KEY);
    var expires = storageGet(EXPIRES_KEY);
    if (!token) return "";
    if (expires) {
      var expiresAt = Date.parse(expires);
      if (!isNaN(expiresAt) && expiresAt <= Date.now()) {
        clearSession();
        return "";
      }
    }
    return token;
  }

  function saveSession(token, expiresAt) {
    storageSet(TOKEN_KEY, token);
    if (expiresAt) storageSet(EXPIRES_KEY, expiresAt);
    else storageRemove(EXPIRES_KEY);
    storageRemove(PENDING_MOBILE_KEY);
  }

  function clearSession() {
    storageRemove(TOKEN_KEY);
    storageRemove(EXPIRES_KEY);
  }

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

  function formatE164(value) {
    var d = normalizePhone(value);
    return isValidPhone(d) ? formatPhone(d) : String(value || "");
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

  function normalizeDateTimeLocal(value) {
    var raw = String(value || "").trim();
    var match = raw.match(/^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})(?::\d{2})?$/);
    if (!match) return "";
    return match[1] + "T" + match[2] + ":" + match[3];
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

  function optionExists(select, value) {
    var i;
    for (i = 0; i < select.options.length; i += 1) {
      if (select.options[i].value === value) return true;
    }
    return false;
  }

  function ensureTimezoneOption(value) {
    if (!value || optionExists(timezoneInput, value)) return;
    var option = document.createElement("option");
    option.value = value;
    option.textContent = value;
    timezoneInput.appendChild(option);
  }

  function formatDuration(totalMinutes) {
    var minutes = Number(totalMinutes);
    if (!isFinite(minutes) || minutes < 0) return "";
    minutes = Math.round(minutes);
    var hours = Math.floor(minutes / 60);
    var remainder = minutes % 60;
    var parts = [];
    if (hours === 1) parts.push("1 hour");
    else if (hours > 1) parts.push(hours + " hours");
    if (remainder === 1) parts.push("1 minute");
    else if (remainder > 1) parts.push(remainder + " minutes");
    if (!parts.length) return "0 minutes";
    return parts.join(" ");
  }

  function formatHoursInput(totalMinutes) {
    var minutes = Number(totalMinutes);
    if (!isFinite(minutes)) return "";
    return String(Number((minutes / 60).toFixed(2)));
  }

  function hoursInputToMinutes(value) {
    var raw = String(value == null ? "" : value).trim();
    if (!raw) return NaN;
    var hours = Number(raw);
    if (!isFinite(hours)) return NaN;
    return Math.round(hours * 60);
  }

  function hasOwn(object, key) {
    return Boolean(object) && Object.prototype.hasOwnProperty.call(object, key);
  }

  function subscriberHasAlertSettings(subscriber) {
    return hasOwn(subscriber, "alert_resend_interval_minutes")
      || hasOwn(subscriber, "effective_alert_resend_interval_minutes")
      || hasOwn(subscriber, "quiet_start")
      || hasOwn(subscriber, "quiet_end")
      || hasOwn(subscriber, "effective_quiet_start")
      || hasOwn(subscriber, "effective_quiet_end")
      || hasOwn(subscriber, "quiet_hours_disabled");
  }

  function contactHasTimezone(contact) {
    return hasOwn(contact, "timezone");
  }

  function settingsHaveContactTimezones() {
    return listedContacts().some(contactHasTimezone);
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

  function formatEveryHours(totalMinutes) {
    var minutes = Number(totalMinutes);
    if (!isFinite(minutes) || minutes <= 0) minutes = DEFAULT_ALERT_INTERVAL_MINUTES;
    if (minutes === 60) return "1 hour";
    var hours = Number((minutes / 60).toFixed(2));
    return hours + " hours";
  }

  function fillTimezoneSelect(select, value) {
    if (!select) return;
    select.textContent = "";
    var blank = document.createElement("option");
    blank.value = "";
    blank.textContent = "Select a time zone";
    select.appendChild(blank);
    US_TIMEZONES.forEach(function (zone) {
      var option = document.createElement("option");
      option.value = zone.value;
      option.textContent = zone.label;
      select.appendChild(option);
    });
    if (value && !optionExists(select, value)) {
      var extra = document.createElement("option");
      extra.value = value;
      extra.textContent = value;
      select.appendChild(extra);
    }
    select.value = value || "";
  }

  function formatInTimeZone(iso, timeZone) {
    if (!iso) return "";
    var date = new Date(iso);
    if (isNaN(date.getTime())) return String(iso);
    try {
      return new Intl.DateTimeFormat("en-US", {
        timeZone: timeZone || undefined,
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit"
      }).format(date);
    } catch (error) {
      return date.toLocaleString("en-US");
    }
  }

  function subscriberStatusLabel(status) {
    if (status === "travel_paused") return "Check-ins are paused";
    if (status === "active") return "Check-ins are on";
    return status || "Unknown";
  }

  function contactStatusLabel(status) {
    return STATUS_LABELS[status] || status || "Unknown";
  }

  function subscriberPhoneDigits() {
    return settings && settings.subscriber ? normalizePhone(settings.subscriber.phone_e164) : "";
  }

  function isSelfContact(contact) {
    if (!contact) return false;
    if (contact.is_self === true) return true;
    var subscriberPhone = subscriberPhoneDigits();
    var contactPhone = normalizePhone(contact.phone_e164 || contact.mobile);
    return Boolean(subscriberPhone && contactPhone && subscriberPhone === contactPhone);
  }

  function listedContacts() {
    return (settings && Array.isArray(settings.emergency_contacts)) ? settings.emergency_contacts : [];
  }

  function realContacts() {
    return listedContacts().filter(function (contact) {
      return !isSelfContact(contact);
    });
  }

  function selfContact() {
    var contacts = listedContacts();
    var i;
    for (i = 0; i < contacts.length; i += 1) {
      if (isSelfContact(contacts[i])) return contacts[i];
    }
    return null;
  }

  function hasOptedInRealContact() {
    return realContacts().some(function (contact) {
      return contact.status === "opted_in";
    });
  }

  function contactPhoneAlreadyListed(phone) {
    return listedContacts().some(function (contact) {
      return normalizePhone(contact.phone_e164 || contact.mobile) === phone;
    });
  }

  function canResendIntro(status) {
    return status !== "opted_in" && status !== "opted_out" && status !== "declined";
  }

  function hide(el) {
    if (el) el.hidden = true;
  }

  function show(el) {
    if (el) el.hidden = false;
  }

  function setBanner(message) {
    if (!message) {
      hide(pageBanner);
      pageBanner.textContent = "";
      return;
    }
    pageBanner.textContent = message;
    show(pageBanner);
  }

  function clearPageError() {
    hide(pageError);
    pageErrorTitle.textContent = "Please try again.";
    pageErrorList.textContent = "";
  }

  function showPageError(title, messages) {
    pageErrorTitle.textContent = title;
    pageErrorList.textContent = "";
    (messages || []).forEach(function (message) {
      var li = document.createElement("li");
      li.textContent = message;
      pageErrorList.appendChild(li);
    });
    show(pageError);
    pageError.focus();
  }

  function showSectionError(box, titleEl, listEl, title, messages) {
    titleEl.textContent = title;
    listEl.textContent = "";
    (messages || []).forEach(function (message) {
      var li = document.createElement("li");
      li.textContent = message;
      listEl.appendChild(li);
    });
    show(box);
    box.focus();
  }

  function clearSectionError(box, listEl) {
    hide(box);
    listEl.textContent = "";
  }

  function setFieldError(input, errorEl, message) {
    if (!input || !errorEl) return;
    if (message) {
      input.setAttribute("aria-invalid", "true");
      errorEl.hidden = false;
      errorEl.textContent = message;
    } else {
      input.removeAttribute("aria-invalid");
      errorEl.hidden = true;
      errorEl.textContent = "";
    }
  }

  function clearScheduleFieldErrors() {
    Object.keys(scheduleFields).forEach(function (key) {
      setFieldError(scheduleFields[key].input, scheduleFields[key].error, "");
    });
  }

  function clearAlertFieldErrors() {
    Object.keys(alertFields).forEach(function (key) {
      setFieldError(alertFields[key].input, alertFields[key].error, "");
    });
    setFieldError(alertIntervalCustom, document.getElementById("alert-interval-custom-error"), "");
    var quietModeError = document.getElementById("quiet-mode-error");
    if (quietModeError) {
      quietModeError.hidden = true;
      quietModeError.textContent = "";
    }
  }

  function serverMessages(payload) {
    var messages = [];
    if (!payload || typeof payload !== "object") return messages;
    if (Array.isArray(payload.errors)) {
      payload.errors.forEach(function (item) {
        if (typeof item === "string" && item.trim()) messages.push(item.trim());
        else if (item && typeof item.message === "string" && item.message.trim()) {
          messages.push(item.message.trim());
        }
      });
    }
    if (!messages.length && typeof payload.error === "string" && payload.error.trim()) {
      messages.push(payload.error.trim());
    }
    return messages;
  }

  function fallbackError(status, fallback) {
    if (status === 429) return "Too many attempts. Please wait a few minutes and try again.";
    if (status === 400) return fallback || "StillHere could not accept that request. Please check the form and try again.";
    if (status === 404) return "StillHere could not find that item.";
    if (status === 409) return fallback || "StillHere could not complete that change.";
    if (status === 503) return "StillHere settings are not available right now. Please try again later.";
    return fallback || "StillHere could not complete that request. Please try again.";
  }

  function parseResponse(response) {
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
  }

  function api(path, options) {
    options = options || {};
    var headers = { Accept: "application/json" };
    if (options.body) headers["Content-Type"] = "application/json";
    if (options.auth) {
      var token = getToken();
      if (token) headers.Authorization = "Bearer " + token;
    }
    return fetch(API_BASE + path, {
      method: options.method || "GET",
      headers: headers,
      body: options.body ? JSON.stringify(options.body) : undefined
    }).then(parseResponse);
  }

  function handleAuthFailure(message) {
    clearSession();
    settings = null;
    setBusy(false);
    requestSubmit.textContent = requestLabel;
    verifySubmit.textContent = verifyLabel;
    scheduleSubmit.textContent = scheduleLabel;
    pauseSubmit.textContent = pauseLabel;
    addContactSubmit.textContent = addContactLabel;
    if (alertsSubmit) alertsSubmit.textContent = alertsLabel;
    if (selfTestEnable) selfTestEnable.textContent = "Turn on self-test mode";
    showSignIn(message || "Your session ended. Please sign in again.");
  }

  function setBusy(isBusy) {
    busy = isBusy;
    var buttons = document.querySelectorAll("button");
    Array.prototype.forEach.call(buttons, function (button) {
      if (isBusy) button.disabled = true;
    });
    if (!isBusy) {
      Array.prototype.forEach.call(buttons, function (button) {
        button.disabled = false;
      });
      updateAddContactVisibility();
    }
  }

  function showLoading() {
    hide(signinPanel);
    hide(dashboard);
    show(loadingBox);
  }

  function showSignIn(message) {
    hide(loadingBox);
    hide(dashboard);
    show(signinPanel);
    pendingMobile = storageGet(PENDING_MOBILE_KEY);
    if (pendingMobile && isValidPhone(normalizePhone(pendingMobile))) {
      mobileInput.value = formatPhone(normalizePhone(pendingMobile));
      showVerifyStep();
    } else {
      hide(verifyForm);
      show(requestForm);
    }
    if (message) setBanner(message);
    window.scrollTo(0, 0);
    if (message) pageBanner.focus();
    else if (!verifyForm.hidden) codeInput.focus();
  }

  function showVerifyStep() {
    hide(requestForm);
    show(verifyForm);
    var phone = normalizePhone(mobileInput.value || pendingMobile);
    verifyMobileDisplay.textContent = isValidPhone(phone)
      ? "Code sent for " + formatPhone(phone) + "."
      : "";
    codeInput.value = "";
    setFieldError(codeInput, codeError, "");
    codeInput.focus();
  }

  function showDashboard() {
    hide(loadingBox);
    hide(signinPanel);
    show(dashboard);
  }

  function revealDashboard() {
    showDashboard();
    window.scrollTo(0, 0);
    dashboardHello.focus();
  }

  function updateDurationHelpers() {
    var nudgeMinutes = Number(nudgeInput.value);
    var graceMinutes = hoursInputToMinutes(graceInput.value);
    nudgeHelper.textContent = isFinite(nudgeMinutes) && nudgeInput.value !== "" && nudgeMinutes >= 0
      ? "That reminder is " + formatDuration(nudgeMinutes) + " after the check-in text."
      : "";
    graceHelper.textContent = isFinite(graceMinutes) && graceMinutes >= 0
      ? "That grace window is " + formatDuration(graceMinutes) + " after the check-in text."
      : "";
  }

  function syncSecondCheckInRow() {
    if (secondEnabled.checked) {
      show(secondRow);
    } else {
      hide(secondRow);
      secondCheckInInput.value = "";
      setFieldError(secondCheckInInput, scheduleFields.second_check_in_local_time.error, "");
    }
  }

  function syncPauseStartRow() {
    if (pauseStartNow.checked) {
      hide(pauseStartRow);
      pauseStartInput.value = "";
      setFieldError(pauseStartInput, document.getElementById("pause-start-error"), "");
    } else {
      show(pauseStartRow);
    }
  }

  function currentPause() {
    if (!settings || !Array.isArray(settings.travel_pauses) || !settings.travel_pauses.length) {
      return null;
    }
    return settings.travel_pauses[0];
  }

  function renderAccount() {
    var subscriber = settings.subscriber || {};
    var name = subscriber.full_name || "StillHere subscriber";
    dashboardHello.textContent = "Signed in as " + name;
    accountName.textContent = subscriber.full_name || "Not provided";
    accountPhone.textContent = formatE164(subscriber.phone_e164);
    accountStatus.textContent = subscriberStatusLabel(subscriber.status);
  }

  function renderSchedule() {
    var subscriber = settings.subscriber || {};
    ensureTimezoneOption(subscriber.timezone);
    timezoneInput.value = subscriber.timezone || "";
    checkInInput.value = normalizeTime(subscriber.check_in_local_time) || "";
    var second = normalizeTime(subscriber.second_check_in_local_time);
    secondEnabled.checked = Boolean(second);
    secondCheckInInput.value = second;
    syncSecondCheckInRow();
    nudgeInput.value = subscriber.nudge_after_minutes != null ? String(subscriber.nudge_after_minutes) : "";
    graceInput.value = subscriber.grace_window_minutes != null ? formatHoursInput(subscriber.grace_window_minutes) : "";
    updateDurationHelpers();
    hide(scheduleSuccess);
    clearScheduleFieldErrors();
    clearSectionError(scheduleErrors, scheduleErrorsList);
  }

  function selectedQuietMode() {
    if (quietModeCustom && quietModeCustom.checked) return "custom";
    if (quietModeOff && quietModeOff.checked) return "off";
    if (quietModeDefault && quietModeDefault.checked) return "default";
    return "";
  }

  function storedQuietMode(subscriber) {
    var start = subscriber && subscriber.quiet_start;
    var end = subscriber && subscriber.quiet_end;
    if (start == null && end == null) return "default";
    if (normalizeTime(start) && normalizeTime(start) === normalizeTime(end)) return "off";
    return "custom";
  }

  function currentHelpIntervalMinutes() {
    var subscriber = settings && settings.subscriber ? settings.subscriber : {};
    var effective = Number(subscriber.effective_alert_resend_interval_minutes);
    if (!isFinite(effective) || effective <= 0) effective = DEFAULT_ALERT_INTERVAL_MINUTES;
    if (!alertIntervalSelect) return effective;
    if (alertIntervalSelect.value === "default") {
      return subscriber.alert_resend_interval_minutes == null ? effective : DEFAULT_ALERT_INTERVAL_MINUTES;
    }
    if (alertIntervalSelect.value === "custom") {
      var customMinutes = hoursInputToMinutes(alertIntervalCustom.value);
      return isFinite(customMinutes) && customMinutes > 0 ? customMinutes : effective;
    }
    var presetMinutes = hoursInputToMinutes(alertIntervalSelect.value);
    return isFinite(presetMinutes) && presetMinutes > 0 ? presetMinutes : effective;
  }

  function updateAlertsHelp() {
    if (!alertsHelp) return;
    alertsHelp.textContent = "If a check-in is missed, your emergency contacts get the alert right away, then a reminder every " + formatEveryHours(currentHelpIntervalMinutes()) + " until someone responds or you check in. Reminders pause during quiet hours, based on each contact's own local time. The first alert always goes out immediately.";
  }

  function updateAlertIntervalHelper() {
    if (!alertIntervalHelper) return;
    var minutes = currentHelpIntervalMinutes();
    if (alertIntervalSelect && alertIntervalSelect.value === "default") {
      alertIntervalHelper.textContent = "StillHere will use the default reminder interval of every " + formatEveryHours(minutes) + ".";
      return;
    }
    if (isFinite(minutes) && minutes > 0) {
      alertIntervalHelper.textContent = "Contacts will get a reminder every " + formatEveryHours(minutes) + " after the first alert.";
      return;
    }
    alertIntervalHelper.textContent = "";
  }

  function updateQuietHoursHelper() {
    if (!quietHoursHelper) return;
    var subscriber = settings && settings.subscriber ? settings.subscriber : {};
    var mode = selectedQuietMode();
    var start = "";
    var end = "";
    if (mode === "default") {
      start = normalizeTime(subscriber.effective_quiet_start) || DEFAULT_QUIET_START;
      end = normalizeTime(subscriber.effective_quiet_end) || DEFAULT_QUIET_END;
      if (subscriber.quiet_start != null || subscriber.quiet_end != null) {
        start = DEFAULT_QUIET_START;
        end = DEFAULT_QUIET_END;
      }
      quietHoursHelper.textContent = "StillHere will use the default quiet hours, " + formatTimeLabel(start) + " to " + formatTimeLabel(end) + ", in each contact’s local time.";
      return;
    }
    if (mode === "off") {
      quietHoursHelper.textContent = "Quiet hours are off. Reminders can go out at any hour.";
      return;
    }
    start = normalizeTime(quietStartInput && quietStartInput.value);
    end = normalizeTime(quietEndInput && quietEndInput.value);
    if (start && end && start === end) {
      quietHoursHelper.textContent = "The same start and end time turns quiet hours off. Reminders can go out at any hour.";
      return;
    }
    if (start && end) {
      quietHoursHelper.textContent = "Quiet hours are " + formatTimeLabel(start) + " to " + formatTimeLabel(end) + " in each contact’s local time.";
      return;
    }
    quietHoursHelper.textContent = "";
  }

  function syncAlertIntervalRow() {
    if (!alertIntervalSelect || !alertIntervalCustomRow) return;
    if (alertIntervalSelect.value === "custom") show(alertIntervalCustomRow);
    else hide(alertIntervalCustomRow);
    updateAlertsHelp();
    updateAlertIntervalHelper();
  }

  function syncQuietHoursRow() {
    if (!quietCustomRow) return;
    if (selectedQuietMode() === "custom") {
      if (quietStartInput && !normalizeTime(quietStartInput.value)) {
        quietStartInput.value = normalizeTime(settings && settings.subscriber && settings.subscriber.quiet_start)
          || normalizeTime(settings && settings.subscriber && settings.subscriber.effective_quiet_start)
          || DEFAULT_QUIET_START;
      }
      if (quietEndInput && !normalizeTime(quietEndInput.value)) {
        quietEndInput.value = normalizeTime(settings && settings.subscriber && settings.subscriber.quiet_end)
          || normalizeTime(settings && settings.subscriber && settings.subscriber.effective_quiet_end)
          || DEFAULT_QUIET_END;
      }
      show(quietCustomRow);
    } else {
      hide(quietCustomRow);
    }
    updateQuietHoursHelper();
  }

  function renderAlerts() {
    var subscriber = settings.subscriber || {};
    if (!alertsForm || !subscriberHasAlertSettings(subscriber)) {
      hide(alertsForm);
      return;
    }
    show(alertsForm);
    hide(alertsSuccess);
    clearAlertFieldErrors();
    clearSectionError(alertsErrors, alertsErrorsList);

    var storedInterval = subscriber.alert_resend_interval_minutes;
    if (storedInterval == null) {
      alertIntervalSelect.value = "default";
      alertIntervalCustom.value = "";
    } else {
      var hoursValue = formatHoursInput(storedInterval);
      if (ALERT_INTERVAL_PRESETS.indexOf(hoursValue) !== -1) {
        alertIntervalSelect.value = hoursValue;
        alertIntervalCustom.value = "";
      } else {
        alertIntervalSelect.value = "custom";
        alertIntervalCustom.value = hoursValue;
      }
    }
    syncAlertIntervalRow();

    var mode = storedQuietMode(subscriber);
    if (quietModeDefault) quietModeDefault.checked = mode === "default";
    if (quietModeCustom) quietModeCustom.checked = mode === "custom";
    if (quietModeOff) quietModeOff.checked = mode === "off";
    quietStartInput.value = normalizeTime(subscriber.quiet_start) || normalizeTime(subscriber.effective_quiet_start) || DEFAULT_QUIET_START;
    quietEndInput.value = normalizeTime(subscriber.quiet_end) || normalizeTime(subscriber.effective_quiet_end) || DEFAULT_QUIET_END;
    syncQuietHoursRow();
  }

  function renderPause() {
    var pause = currentPause();
    var timeZone = settings.subscriber && settings.subscriber.timezone;
    hide(pauseSuccess);
    clearSectionError(pauseErrors, pauseErrorsList);
    hide(pauseCancelConfirm);
    show(pauseCurrentActions);
    setFieldError(pauseStartInput, document.getElementById("pause-start-error"), "");
    setFieldError(pauseEndInput, document.getElementById("pause-end-error"), "");

    if (pause) {
      show(pauseCurrent);
      hide(pauseForm);
      pauseStatusDisplay.textContent = pause.status === "upcoming"
        ? "A pause is scheduled."
        : "A pause is active. Daily check-ins are off.";
      pauseStartDisplay.textContent = formatInTimeZone(pause.paused_at, timeZone) + " (" + (timeZone || "local time") + ")";
      pauseEndDisplay.textContent = pause.resume_at
        ? formatInTimeZone(pause.resume_at, timeZone) + " (" + (timeZone || "local time") + ")"
        : "Until you resume";
      pauseCancelButton.textContent = pause.status === "active" ? "Resume now" : "Cancel pause";
      pauseCancelCopy.textContent = pause.status === "active"
        ? "Resume check-ins now? StillHere will start sending daily texts again."
        : "Cancel this scheduled pause? Check-ins will stay on.";
    } else {
      hide(pauseCurrent);
      show(pauseForm);
      pauseStartNow.checked = true;
      pauseEndInput.value = "";
      syncPauseStartRow();
    }
  }

  function updateAddContactVisibility() {
    var count = realContacts().length;
    if (count >= MAX_CONTACTS) hide(addContactForm);
    else show(addContactForm);
    addContactSubmit.disabled = busy || count >= MAX_CONTACTS;
  }

  function renderSelfTestUi() {
    var hasSelf = Boolean(selfContact());
    if (hasSelf) show(selfTestBanner);
    else hide(selfTestBanner);

    if (!hasSelf && !hasOptedInRealContact()) show(selfTestOffer);
    else hide(selfTestOffer);
  }

  function renderContacts() {
    var contacts = listedContacts();
    contactsList.textContent = "";
    hide(contactsSuccess);
    clearSectionError(contactsErrors, contactsErrorsList);
    setFieldError(addContactName, document.getElementById("add-contact-name-error"), "");
    setFieldError(addContactMobile, document.getElementById("add-contact-mobile-error"), "");

    if (!contacts.length) show(contactsEmpty);
    else hide(contactsEmpty);

    if (contactsTimezoneHint) {
      if (settingsHaveContactTimezones()) show(contactsTimezoneHint);
      else hide(contactsTimezoneHint);
    }

    contacts.forEach(function (contact, index) {
      contactsList.appendChild(buildContactCard(contact, index));
    });
    renderSelfTestUi();
    updateAddContactVisibility();
  }

  function buildContactCard(contact, index) {
    var self = isSelfContact(contact);
    var card = document.createElement("article");
    card.className = self ? "contact-card contact-card-self" : "contact-card";
    card.dataset.contactId = contact.id;
    if (self) card.dataset.self = "true";
    var headingId = "contact-" + contact.id + "-title";
    card.setAttribute("aria-labelledby", headingId);

    var head = document.createElement("div");
    head.className = "contact-card-head";
    var titleWrap = document.createElement("div");
    var heading = document.createElement("h3");
    heading.id = headingId;
    heading.textContent = contact.full_name || ("Emergency contact " + (index + 1));
    var phone = document.createElement("p");
    phone.className = "contact-phone";
    phone.textContent = formatE164(contact.phone_e164);
    titleWrap.appendChild(heading);
    titleWrap.appendChild(phone);
    if (self) {
      var selfLabel = document.createElement("p");
      selfLabel.className = "contact-self-label";
      selfLabel.textContent = "Self-test contact — this is you";
      titleWrap.appendChild(selfLabel);
    }
    var badge = document.createElement("span");
    badge.className = "status-badge";
    badge.dataset.status = self ? "self_test" : (contact.status || "");
    badge.textContent = self ? "Self-test mode" : contactStatusLabel(contact.status);
    head.appendChild(titleWrap);
    head.appendChild(badge);
    card.appendChild(head);

    var nameRow = document.createElement("div");
    nameRow.className = "form-row";
    var nameId = "contact-" + contact.id + "-name";
    var nameErrorId = nameId + "-error";
    var nameLabel = document.createElement("label");
    nameLabel.setAttribute("for", nameId);
    nameLabel.textContent = "Full Name";
    var nameInput = document.createElement("input");
    nameInput.id = nameId;
    nameInput.type = "text";
    nameInput.maxLength = 80;
    nameInput.autocomplete = "off";
    nameInput.autocapitalize = "words";
    nameInput.value = contact.full_name || "";
    nameInput.setAttribute("aria-describedby", nameErrorId);
    var nameError = document.createElement("p");
    nameError.id = nameErrorId;
    nameError.className = "field-error";
    nameError.hidden = true;
    nameRow.appendChild(nameLabel);
    nameRow.appendChild(nameInput);
    nameRow.appendChild(nameError);
    card.appendChild(nameRow);

    if (contactHasTimezone(contact)) {
      var timezoneRow = document.createElement("div");
      timezoneRow.className = "form-row";
      var timezoneId = "contact-" + contact.id + "-timezone";
      var timezoneHintId = timezoneId + "-hint";
      var timezoneErrorId = timezoneId + "-error";
      var timezoneLabel = document.createElement("label");
      timezoneLabel.setAttribute("for", timezoneId);
      timezoneLabel.textContent = "Time zone";
      var timezoneSelect = document.createElement("select");
      timezoneSelect.id = timezoneId;
      timezoneSelect.dataset.field = "timezone";
      timezoneSelect.setAttribute("aria-describedby", timezoneHintId + " " + timezoneErrorId);
      fillTimezoneSelect(timezoneSelect, contact.timezone || "");
      var timezoneHint = document.createElement("p");
      timezoneHint.id = timezoneHintId;
      timezoneHint.className = "hint";
      timezoneHint.textContent = "StillHere uses this contact’s local time for quiet hours. Reminders pause during quiet hours based on this time zone.";
      var timezoneError = document.createElement("p");
      timezoneError.id = timezoneErrorId;
      timezoneError.className = "field-error";
      timezoneError.dataset.fieldError = "timezone";
      timezoneError.hidden = true;
      timezoneRow.appendChild(timezoneLabel);
      timezoneRow.appendChild(timezoneSelect);
      timezoneRow.appendChild(timezoneHint);
      timezoneRow.appendChild(timezoneError);
      card.appendChild(timezoneRow);
    }

    if (!self) {
      card.appendChild(buildPermission(
        contact.id,
        "pause",
        contact.can_pause_escalation,
        "Allow 3-hour PAUSE on active alerts",
        "If a missed check-in alert is active, this contact may reply PAUSE to wait 3 hours before StillHere texts again."
      ));
      card.appendChild(buildPermission(
        contact.id,
        "allclear",
        contact.can_allclear_escalation,
        "Allow ALLCLEAR to end active alerts",
        "If a missed check-in alert is active, this contact may reply ALLCLEAR to end the alert because they know you are okay."
      ));
    } else {
      var selfNote = document.createElement("p");
      selfNote.className = "hint";
      selfNote.textContent = "Pause and all-clear permissions stay off for self-test mode. You can remove this contact at any time.";
      card.appendChild(selfNote);
    }

    var actions = document.createElement("div");
    actions.className = "form-actions";
    var saveButton = document.createElement("button");
    saveButton.className = "button";
    saveButton.type = "button";
    saveButton.dataset.action = "save-contact";
    saveButton.textContent = "Save contact";
    actions.appendChild(saveButton);

    if (!self && canResendIntro(contact.status)) {
      var resend = document.createElement("button");
      resend.className = "button secondary";
      resend.type = "button";
      resend.dataset.action = "resend-intro";
      resend.textContent = "Resend intro text";
      actions.appendChild(resend);
    }

    var remove = document.createElement("button");
    remove.className = "button secondary";
    remove.type = "button";
    remove.dataset.action = "ask-remove";
    remove.textContent = "Remove contact";
    actions.appendChild(remove);
    card.appendChild(actions);

    var confirm = document.createElement("div");
    confirm.className = "confirm-box";
    confirm.hidden = true;
    confirm.dataset.role = "remove-confirm";
    var confirmCopy = document.createElement("p");
    confirmCopy.textContent = self
      ? "Remove self-test mode? Missed check-in alerts will no longer go to your own phone."
      : "Remove " + (contact.full_name || "this contact") + " as an emergency contact? StillHere will stop texting this person.";
    var confirmActions = document.createElement("div");
    confirmActions.className = "form-actions";
    var confirmYes = document.createElement("button");
    confirmYes.className = "button";
    confirmYes.type = "button";
    confirmYes.dataset.action = "confirm-remove";
    confirmYes.textContent = "Yes, remove this contact";
    var confirmNo = document.createElement("button");
    confirmNo.className = "button secondary";
    confirmNo.type = "button";
    confirmNo.dataset.action = "cancel-remove";
    confirmNo.textContent = "Keep this contact";
    confirmActions.appendChild(confirmYes);
    confirmActions.appendChild(confirmNo);
    confirm.appendChild(confirmCopy);
    confirm.appendChild(confirmActions);
    card.appendChild(confirm);

    return card;
  }

  function buildPermission(contactId, kind, checked, label, explanation) {
    var wrap = document.createElement("label");
    wrap.className = "permission";
    var input = document.createElement("input");
    input.type = "checkbox";
    input.id = "contact-" + contactId + "-" + kind;
    input.checked = Boolean(checked);
    input.dataset.permission = kind;
    var copy = document.createElement("span");
    copy.className = "permission-copy";
    copy.appendChild(document.createTextNode(label));
    var hint = document.createElement("span");
    hint.className = "hint";
    hint.textContent = explanation;
    copy.appendChild(hint);
    wrap.appendChild(input);
    wrap.appendChild(copy);
    return wrap;
  }

  function renderAll() {
    renderAccount();
    renderSchedule();
    renderAlerts();
    renderPause();
    renderContacts();
    showDashboard();
  }

  function loadSettings() {
    var keepDashboard = !dashboard.hidden;
    if (!keepDashboard) showLoading();
    return api("/api/settings", { auth: true }).then(function (result) {
      if (result.response.status === 401) {
        handleAuthFailure("Your session ended. Please sign in again.");
        return;
      }
      if (!result.response.ok || !result.data || result.data.ok !== true || !result.data.subscriber) {
        var messages = serverMessages(result.data);
        if (!messages.length) messages = [fallbackError(result.response.status, "StillHere could not load your settings.")];
        if (keepDashboard && settings) showDashboard();
        else showSignIn();
        showPageError("StillHere could not load your settings:", messages);
        return;
      }
      settings = result.data;
      setBanner("");
      clearPageError();
      var firstLoad = dashboard.hidden;
      renderAll();
      if (firstLoad) revealDashboard();
    }).catch(function () {
      if (keepDashboard && settings) showDashboard();
      else showSignIn();
      showPageError("StillHere could not load your settings:", [
        "StillHere could not be reached. Check your connection and try again."
      ]);
    });
  }

  function requestCode(fromResend) {
    if (busy) return;
    clearPageError();
    setBanner("");
    setFieldError(mobileInput, mobileError, "");
    var phone = normalizePhone(mobileInput.value);
    if (!mobileInput.value.trim()) {
      setFieldError(mobileInput, mobileError, "Enter the mobile number where StillHere texts you.");
      showPageError("Please fix the following:", ["Enter the mobile number where StillHere texts you."]);
      return;
    }
    if (!isValidPhone(phone)) {
      setFieldError(mobileInput, mobileError, "Enter a valid 10-digit mobile number, including area code.");
      showPageError("Please fix the following:", ["Enter a valid 10-digit mobile number, including area code."]);
      return;
    }

    mobileInput.value = formatPhone(phone);
    setBusy(true);
    requestSubmit.textContent = "Sending code…";
    api("/api/settings/auth/request-code", {
      method: "POST",
      body: { mobile: formatPhone(phone) }
    }).then(function (result) {
      if (result.response.ok && result.data && result.data.ok === true) {
        pendingMobile = formatPhone(phone);
        storageSet(PENDING_MOBILE_KEY, pendingMobile);
        setBanner("If that number is signed up, StillHere sent a 6-digit code by text. The code expires in 10 minutes.");
        showVerifyStep();
        return;
      }
      var messages = serverMessages(result.data);
      if (!messages.length) messages = [fallbackError(result.response.status, "StillHere could not send a sign-in code.")];
      if (result.response.status === 400) {
        setFieldError(mobileInput, mobileError, messages[0]);
      }
      showPageError(fromResend ? "StillHere could not send a new code:" : "StillHere could not send a sign-in code:", messages);
    }).catch(function () {
      showPageError("StillHere could not send a sign-in code:", [
        "StillHere could not be reached. Check your connection and try again."
      ]);
    }).then(function () {
      setBusy(false);
      requestSubmit.textContent = requestLabel;
    });
  }

  requestForm.addEventListener("submit", function (event) {
    event.preventDefault();
    requestCode(false);
  });

  resendButton.addEventListener("click", function () {
    requestCode(true);
  });

  changeMobileButton.addEventListener("click", function () {
    if (busy) return;
    storageRemove(PENDING_MOBILE_KEY);
    pendingMobile = "";
    hide(verifyForm);
    show(requestForm);
    setBanner("");
    clearPageError();
    mobileInput.focus();
  });

  verifyForm.addEventListener("submit", function (event) {
    event.preventDefault();
    if (busy) return;
    clearPageError();
    setFieldError(codeInput, codeError, "");
    var phone = normalizePhone(mobileInput.value || pendingMobile);
    var code = digits(codeInput.value);
    if (!isValidPhone(phone)) {
      showPageError("Please fix the following:", ["Enter the mobile number where StillHere texts you."]);
      hide(verifyForm);
      show(requestForm);
      return;
    }
    if (!/^\d{6}$/.test(code)) {
      setFieldError(codeInput, codeError, "Enter the 6-digit code from the text message.");
      showPageError("Please fix the following:", ["Enter the 6-digit code from the text message."]);
      return;
    }

    setBusy(true);
    verifySubmit.textContent = "Signing in…";
    api("/api/settings/auth/verify-code", {
      method: "POST",
      body: { mobile: formatPhone(phone), code: code }
    }).then(function (result) {
      if (result.response.ok && result.data && result.data.session_token) {
        saveSession(result.data.session_token, result.data.expires_at || "");
        setBanner("");
        return loadSettings();
      }
      var messages = serverMessages(result.data);
      if (!messages.length) {
        messages = [result.response.status === 401
          ? "Invalid or expired code."
          : fallbackError(result.response.status, "StillHere could not sign you in.")];
      }
      setFieldError(codeInput, codeError, messages[0]);
      showPageError("StillHere could not sign you in:", messages);
    }).catch(function () {
      showPageError("StillHere could not sign you in:", [
        "StillHere could not be reached. Check your connection and try again."
      ]);
    }).then(function () {
      setBusy(false);
      verifySubmit.textContent = verifyLabel;
    });
  });

  signOutButton.addEventListener("click", function () {
    if (busy) return;
    setBusy(true);
    var finish = function () {
      clearSession();
      storageRemove(PENDING_MOBILE_KEY);
      settings = null;
      setBusy(false);
      showSignIn("You are signed out.");
      mobileInput.focus();
    };
    api("/api/settings/auth/logout", { method: "POST", auth: true }).then(function () {
      finish();
    }).catch(function () {
      finish();
    });
  });

  secondEnabled.addEventListener("change", syncSecondCheckInRow);
  clearSecondButton.addEventListener("click", function () {
    secondEnabled.checked = false;
    syncSecondCheckInRow();
    secondEnabled.focus();
  });
  nudgeInput.addEventListener("input", updateDurationHelpers);
  graceInput.addEventListener("input", updateDurationHelpers);
  pauseStartNow.addEventListener("change", syncPauseStartRow);

  if (alertIntervalSelect) {
    alertIntervalSelect.addEventListener("change", syncAlertIntervalRow);
  }
  if (alertIntervalCustom) {
    alertIntervalCustom.addEventListener("input", function () {
      updateAlertsHelp();
      updateAlertIntervalHelper();
    });
  }
  [quietModeDefault, quietModeCustom, quietModeOff].forEach(function (input) {
    if (input) input.addEventListener("change", syncQuietHoursRow);
  });
  if (quietStartInput) quietStartInput.addEventListener("input", updateQuietHoursHelper);
  if (quietEndInput) quietEndInput.addEventListener("input", updateQuietHoursHelper);

  scheduleForm.addEventListener("submit", function (event) {
    event.preventDefault();
    if (busy) return;
    hide(scheduleSuccess);
    clearScheduleFieldErrors();
    clearSectionError(scheduleErrors, scheduleErrorsList);

    var errors = [];
    var timezone = timezoneInput.value;
    var checkIn = normalizeTime(checkInInput.value);
    var second = secondEnabled.checked ? normalizeTime(secondCheckInInput.value) : "";
    var nudge = Number(nudgeInput.value);
    var grace = hoursInputToMinutes(graceInput.value);

    if (!timezone) errors.push({ field: "timezone", message: "Choose your time zone." });
    else if (!isValidTimeZone(timezone)) errors.push({ field: "timezone", message: "Choose a valid time zone." });

    if (!checkInInput.value) errors.push({ field: "check_in_local_time", message: "Choose your daily check-in time." });
    else if (!checkIn) errors.push({ field: "check_in_local_time", message: "Enter a valid daily check-in time." });

    if (secondEnabled.checked) {
      if (!secondCheckInInput.value) errors.push({ field: "second_check_in_local_time", message: "Choose a second check-in time, or turn off the second check-in." });
      else if (!second) errors.push({ field: "second_check_in_local_time", message: "Enter a valid second check-in time." });
      else if (second === checkIn) errors.push({ field: "second_check_in_local_time", message: "Choose a second check-in time that is different from the first." });
    }

    if (!nudgeInput.value || !Number.isInteger(nudge) || nudge < 30 || nudge > 720) {
      errors.push({ field: "nudge_after_minutes", message: "Enter a follow-up reminder from 30 to 720 minutes." });
    }
    if (!graceInput.value || !isFinite(grace) || grace > 2880) {
      errors.push({ field: "grace_window_minutes", message: "Enter a grace window of at most 48 hours." });
    } else if (Number.isInteger(nudge) && grace <= nudge) {
      errors.push({
        field: "grace_window_minutes",
        message: "The grace window (" + graceInput.value.trim() + " hours) must be longer than the follow-up reminder (" + nudge + " minutes)."
      });
    }

    if (errors.length) {
      errors.forEach(function (item) {
        var field = scheduleFields[item.field];
        if (field) setFieldError(field.input, field.error, item.message);
      });
      showSectionError(scheduleErrors, scheduleErrorsTitle, scheduleErrorsList, "Please fix the following before saving:", errors.map(function (item) {
        return item.message;
      }));
      return;
    }

    setBusy(true);
    scheduleSubmit.textContent = "Saving…";
    api("/api/settings/schedule", {
      method: "PATCH",
      auth: true,
      body: {
        timezone: timezone,
        check_in_local_time: checkIn,
        second_check_in_local_time: secondEnabled.checked ? second : null,
        nudge_after_minutes: nudge,
        grace_window_minutes: grace
      }
    }).then(function (result) {
      if (result.response.status === 401) {
        handleAuthFailure("Your session ended. Please sign in again.");
        return;
      }
      if (result.response.ok && result.data && result.data.ok === true) {
        settings.subscriber.timezone = result.data.timezone;
        settings.subscriber.check_in_local_time = result.data.check_in_local_time;
        settings.subscriber.second_check_in_local_time = result.data.second_check_in_local_time;
        settings.subscriber.nudge_after_minutes = result.data.nudge_after_minutes;
        settings.subscriber.grace_window_minutes = result.data.grace_window_minutes;
        renderSchedule();
        show(scheduleSuccess);
        scheduleSuccess.focus();
        return;
      }
      var messages = serverMessages(result.data);
      if (result.data && Array.isArray(result.data.errors)) {
        result.data.errors.forEach(function (item) {
          if (item && item.field && scheduleFields[item.field]) {
            setFieldError(scheduleFields[item.field].input, scheduleFields[item.field].error, item.message);
          }
        });
      }
      if (!messages.length) messages = [fallbackError(result.response.status, "StillHere could not save this schedule.")];
      showSectionError(scheduleErrors, scheduleErrorsTitle, scheduleErrorsList, "StillHere could not save this schedule:", messages);
    }).catch(function () {
      showSectionError(scheduleErrors, scheduleErrorsTitle, scheduleErrorsList, "StillHere could not save this schedule:", [
        "StillHere could not be reached. Check your connection and try again."
      ]);
    }).then(function () {
      setBusy(false);
      scheduleSubmit.textContent = scheduleLabel;
    });
  });

  if (alertsForm) {
    alertsForm.addEventListener("submit", function (event) {
      event.preventDefault();
      if (busy) return;
      hide(alertsSuccess);
      clearAlertFieldErrors();
      clearSectionError(alertsErrors, alertsErrorsList);

      var errors = [];
      var intervalMinutes = null;
      var intervalSelectValue = alertIntervalSelect.value;
      if (intervalSelectValue === "default") {
        intervalMinutes = null;
      } else if (intervalSelectValue === "custom") {
        intervalMinutes = hoursInputToMinutes(alertIntervalCustom.value);
        if (!alertIntervalCustom.value || !isFinite(intervalMinutes) || intervalMinutes < 60 || intervalMinutes > 720) {
          errors.push({
            field: "alert_resend_interval_minutes",
            input: alertIntervalCustom,
            error: document.getElementById("alert-interval-custom-error"),
            message: "Enter a custom resend interval from 1 to 12 hours."
          });
        }
      } else {
        intervalMinutes = hoursInputToMinutes(intervalSelectValue);
        if (!isFinite(intervalMinutes) || intervalMinutes < 60 || intervalMinutes > 720) {
          errors.push({
            field: "alert_resend_interval_minutes",
            message: "Choose a resend interval from 1 to 12 hours, or use the default."
          });
        }
      }

      var quietMode = selectedQuietMode();
      var quietStart = null;
      var quietEnd = null;
      if (!quietMode) {
        errors.push({ field: "quiet_mode", message: "Choose default quiet hours, custom quiet hours, or turn quiet hours off." });
      } else if (quietMode === "custom") {
        quietStart = normalizeTime(quietStartInput.value);
        quietEnd = normalizeTime(quietEndInput.value);
        if (!quietStartInput.value) errors.push({ field: "quiet_start", message: "Choose a quiet hours start time." });
        else if (!quietStart) errors.push({ field: "quiet_start", message: "Enter a valid quiet hours start time." });
        if (!quietEndInput.value) errors.push({ field: "quiet_end", message: "Choose a quiet hours end time." });
        else if (!quietEnd) errors.push({ field: "quiet_end", message: "Enter a valid quiet hours end time." });
      } else if (quietMode === "off") {
        quietStart = "00:00";
        quietEnd = "00:00";
      }

      if (errors.length) {
        errors.forEach(function (item) {
          if (item.input && item.error) setFieldError(item.input, item.error, item.message);
          else if (item.field === "quiet_mode") {
            var quietModeError = document.getElementById("quiet-mode-error");
            if (quietModeError) {
              quietModeError.hidden = false;
              quietModeError.textContent = item.message;
            }
          } else if (alertFields[item.field]) {
            setFieldError(alertFields[item.field].input, alertFields[item.field].error, item.message);
          }
        });
        showSectionError(alertsErrors, alertsErrorsTitle, alertsErrorsList, "Please fix the following before saving:", errors.map(function (item) {
          return item.message;
        }));
        return;
      }

      setBusy(true);
      alertsSubmit.textContent = "Saving…";
      api("/api/settings/alerts", {
        method: "PATCH",
        auth: true,
        body: {
          alert_resend_interval_minutes: intervalMinutes,
          quiet_start: quietStart,
          quiet_end: quietEnd
        }
      }).then(function (result) {
        if (result.response.status === 401) {
          handleAuthFailure("Your session ended. Please sign in again.");
          return;
        }
        if (result.response.ok && result.data && result.data.ok === true) {
          settings.subscriber.alert_resend_interval_minutes = result.data.alert_resend_interval_minutes;
          settings.subscriber.effective_alert_resend_interval_minutes = result.data.effective_alert_resend_interval_minutes;
          settings.subscriber.quiet_start = result.data.quiet_start;
          settings.subscriber.quiet_end = result.data.quiet_end;
          settings.subscriber.effective_quiet_start = result.data.effective_quiet_start;
          settings.subscriber.effective_quiet_end = result.data.effective_quiet_end;
          settings.subscriber.quiet_hours_disabled = result.data.quiet_hours_disabled;
          renderAlerts();
          show(alertsSuccess);
          alertsSuccess.focus();
          return;
        }
        var messages = serverMessages(result.data);
        if (result.data && Array.isArray(result.data.errors)) {
          result.data.errors.forEach(function (item) {
            if (!item || !item.field) return;
            if (item.field === "alert_resend_interval_minutes" && alertIntervalSelect.value === "custom") {
              setFieldError(alertIntervalCustom, document.getElementById("alert-interval-custom-error"), item.message);
            } else if (alertFields[item.field]) {
              setFieldError(alertFields[item.field].input, alertFields[item.field].error, item.message);
            }
          });
        }
        if (!messages.length) messages = [fallbackError(result.response.status, "StillHere could not save these alert reminders.")];
        showSectionError(alertsErrors, alertsErrorsTitle, alertsErrorsList, "StillHere could not save these alert reminders:", messages);
      }).catch(function () {
        showSectionError(alertsErrors, alertsErrorsTitle, alertsErrorsList, "StillHere could not save these alert reminders:", [
          "StillHere could not be reached. Check your connection and try again."
        ]);
      }).then(function () {
        setBusy(false);
        alertsSubmit.textContent = alertsLabel;
      });
    });
  }

  pauseForm.addEventListener("submit", function (event) {
    event.preventDefault();
    if (busy) return;
    hide(pauseSuccess);
    clearSectionError(pauseErrors, pauseErrorsList);
    setFieldError(pauseStartInput, document.getElementById("pause-start-error"), "");
    setFieldError(pauseEndInput, document.getElementById("pause-end-error"), "");

    var errors = [];
    var startLocal = pauseStartNow.checked ? "" : normalizeDateTimeLocal(pauseStartInput.value);
    var endLocal = normalizeDateTimeLocal(pauseEndInput.value);
    if (!pauseStartNow.checked && !startLocal) {
      errors.push({ input: pauseStartInput, error: document.getElementById("pause-start-error"), message: "Choose a start date and time, or start the pause now." });
    }
    if (!endLocal) {
      errors.push({ input: pauseEndInput, error: document.getElementById("pause-end-error"), message: "Choose an end date and time for this pause." });
    }
    if (errors.length) {
      errors.forEach(function (item) {
        setFieldError(item.input, item.error, item.message);
      });
      showSectionError(pauseErrors, pauseErrorsTitle, pauseErrorsList, "Please fix the following:", errors.map(function (item) {
        return item.message;
      }));
      return;
    }

    var body = { end_local: endLocal };
    if (startLocal) body.start_local = startLocal;

    setBusy(true);
    pauseSubmit.textContent = "Saving pause…";
    api("/api/settings/pauses", {
      method: "POST",
      auth: true,
      body: body
    }).then(function (result) {
      if (result.response.status === 401) {
        handleAuthFailure("Your session ended. Please sign in again.");
        return;
      }
      if ((result.response.status === 201 || result.response.ok) && result.data && result.data.ok === true) {
        return loadSettings().then(function () {
          pauseSuccess.textContent = "Your pause was saved.";
          show(pauseSuccess);
        });
      }
      var messages = serverMessages(result.data);
      if (!messages.length) messages = [fallbackError(result.response.status, "StillHere could not save this pause.")];
      showSectionError(pauseErrors, pauseErrorsTitle, pauseErrorsList, "StillHere could not save this pause:", messages);
    }).catch(function () {
      showSectionError(pauseErrors, pauseErrorsTitle, pauseErrorsList, "StillHere could not save this pause:", [
        "StillHere could not be reached. Check your connection and try again."
      ]);
    }).then(function () {
      setBusy(false);
      pauseSubmit.textContent = pauseLabel;
    });
  });

  pauseCancelButton.addEventListener("click", function () {
    if (busy) return;
    hide(pauseCurrentActions);
    show(pauseCancelConfirm);
    pauseCancelYes.focus();
  });

  pauseCancelNo.addEventListener("click", function () {
    hide(pauseCancelConfirm);
    show(pauseCurrentActions);
    pauseCancelButton.focus();
  });

  pauseCancelYes.addEventListener("click", function () {
    var pause = currentPause();
    if (!pause || busy) return;
    setBusy(true);
    api("/api/settings/pauses/" + encodeURIComponent(pause.id), {
      method: "DELETE",
      auth: true
    }).then(function (result) {
      if (result.response.status === 401) {
        handleAuthFailure("Your session ended. Please sign in again.");
        return;
      }
      if (result.response.ok && result.data && result.data.ok === true) {
        return loadSettings().then(function () {
          pauseSuccess.textContent = pause.status === "active"
            ? "Check-ins are on again."
            : "The pause was canceled.";
          show(pauseSuccess);
        });
      }
      var messages = serverMessages(result.data);
      if (!messages.length) messages = [fallbackError(result.response.status, "StillHere could not end this pause.")];
      showSectionError(pauseErrors, pauseErrorsTitle, pauseErrorsList, "StillHere could not end this pause:", messages);
    }).catch(function () {
      showSectionError(pauseErrors, pauseErrorsTitle, pauseErrorsList, "StillHere could not end this pause:", [
        "StillHere could not be reached. Check your connection and try again."
      ]);
    }).then(function () {
      setBusy(false);
    });
  });

  addContactMobile.addEventListener("blur", function () {
    var d = normalizePhone(addContactMobile.value);
    if (isValidPhone(d)) addContactMobile.value = formatPhone(d);
  });

  mobileInput.addEventListener("blur", function () {
    var d = normalizePhone(mobileInput.value);
    if (isValidPhone(d)) mobileInput.value = formatPhone(d);
  });

  addContactForm.addEventListener("submit", function (event) {
    event.preventDefault();
    if (busy) return;
    hide(contactsSuccess);
    clearSectionError(contactsErrors, contactsErrorsList);
    setFieldError(addContactName, document.getElementById("add-contact-name-error"), "");
    setFieldError(addContactMobile, document.getElementById("add-contact-mobile-error"), "");

    var errors = [];
    var name = cleanName(addContactName.value);
    var phone = normalizePhone(addContactMobile.value);
    var subscriberPhone = subscriberPhoneDigits();
    var addingSelf = Boolean(subscriberPhone && phone === subscriberPhone);

    if (!name) errors.push({ input: addContactName, error: document.getElementById("add-contact-name-error"), message: "Enter this emergency contact’s full name." });
    else if (!isValidName(name)) errors.push({ input: addContactName, error: document.getElementById("add-contact-name-error"), message: "Enter a first and last name for this emergency contact." });

    if (!addContactMobile.value.trim()) errors.push({ input: addContactMobile, error: document.getElementById("add-contact-mobile-error"), message: "Enter a US mobile number for this emergency contact." });
    else if (!isValidPhone(phone)) errors.push({ input: addContactMobile, error: document.getElementById("add-contact-mobile-error"), message: "Enter a valid 10-digit mobile number for this emergency contact." });
    else if (contactPhoneAlreadyListed(phone)) errors.push({ input: addContactMobile, error: document.getElementById("add-contact-mobile-error"), message: "That mobile number is already listed as an emergency contact." });
    else if (addingSelf && hasOptedInRealContact()) errors.push({ input: addContactMobile, error: document.getElementById("add-contact-mobile-error"), message: "Self-test mode is unavailable while a real emergency contact is opted in." });
    else if (!addingSelf && realContacts().length >= MAX_CONTACTS) errors.push({ input: addContactMobile, error: document.getElementById("add-contact-mobile-error"), message: "You can list up to 3 emergency contacts." });

    if (errors.length) {
      errors.forEach(function (item) {
        setFieldError(item.input, item.error, item.message);
      });
      showSectionError(contactsErrors, contactsErrorsTitle, contactsErrorsList, "Please fix the following:", errors.map(function (item) {
        return item.message;
      }));
      return;
    }

    addContactName.value = name;
    addContactMobile.value = formatPhone(phone);
    setBusy(true);
    addContactSubmit.textContent = "Adding contact…";
    api("/api/settings/contacts", {
      method: "POST",
      auth: true,
      body: { full_name: name, mobile: formatPhone(phone) }
    }).then(function (result) {
      if (result.response.status === 401) {
        handleAuthFailure("Your session ended. Please sign in again.");
        return;
      }
      if ((result.response.status === 201 || result.response.ok) && result.data && result.data.ok === true) {
        addContactForm.reset();
        return loadSettings().then(function () {
          contactsSuccess.textContent = addingSelf
            ? "Self-test mode is on. Missed check-in alerts will go to your own phone. Please add a real emergency contact soon."
            : "Emergency contact added. StillHere will text them a one-time intro asking them to reply YES.";
          show(contactsSuccess);
        });
      }
      var messages = serverMessages(result.data);
      if (!messages.length) messages = [fallbackError(result.response.status, "StillHere could not add this emergency contact.")];
      showSectionError(contactsErrors, contactsErrorsTitle, contactsErrorsList, "StillHere could not add this emergency contact:", messages);
    }).catch(function () {
      showSectionError(contactsErrors, contactsErrorsTitle, contactsErrorsList, "StillHere could not add this emergency contact:", [
        "StillHere could not be reached. Check your connection and try again."
      ]);
    }).then(function () {
      setBusy(false);
      addContactSubmit.textContent = addContactLabel;
    });
  });

  contactsList.addEventListener("click", function (event) {
    var button = event.target.closest("button");
    if (!button || busy) return;
    var card = button.closest(".contact-card");
    if (!card) return;
    var contactId = card.dataset.contactId;
    var action = button.dataset.action;
    var confirmBox = card.querySelector("[data-role='remove-confirm']");

    if (action === "ask-remove") {
      if (confirmBox) {
        confirmBox.hidden = false;
        var yes = confirmBox.querySelector("[data-action='confirm-remove']");
        if (yes) yes.focus();
      }
      return;
    }

    if (action === "cancel-remove") {
      if (confirmBox) confirmBox.hidden = true;
      var removeButton = card.querySelector("[data-action='ask-remove']");
      if (removeButton) removeButton.focus();
      return;
    }

    if (action === "save-contact") {
      saveContact(card, contactId);
      return;
    }

    if (action === "resend-intro") {
      mutateContact("/api/settings/contacts/" + encodeURIComponent(contactId) + "/resend-intro", {
        method: "POST",
        auth: true
      }, "StillHere queued another intro text. The contact can reply YES to opt in.", "StillHere could not resend this introduction:");
      return;
    }

    if (action === "confirm-remove") {
      var removingSelf = card.dataset.self === "true";
      mutateContact("/api/settings/contacts/" + encodeURIComponent(contactId), {
        method: "DELETE",
        auth: true
      }, removingSelf ? "Self-test mode is off." : "Emergency contact removed.", removingSelf ? "StillHere could not turn off self-test mode:" : "StillHere could not remove this emergency contact:");
    }
  });

  function focusAddContactForm() {
    var contactsSection = document.getElementById("contacts-section");
    if (contactsSection) contactsSection.scrollIntoView({ behavior: "smooth", block: "start" });
    if (addContactForm && !addContactForm.hidden) {
      addContactName.focus();
      return;
    }
    if (contactsSection) contactsSection.focus();
  }

  function enableSelfTest() {
    if (busy) return;
    hide(contactsSuccess);
    clearSectionError(contactsErrors, contactsErrorsList);
    var subscriber = settings && settings.subscriber ? settings.subscriber : {};
    var name = cleanName(subscriber.full_name);
    var phone = subscriberPhoneDigits();
    if (!isValidName(name) || !isValidPhone(phone)) {
      showSectionError(contactsErrors, contactsErrorsTitle, contactsErrorsList, "StillHere could not turn on self-test mode:", [
        "StillHere needs your saved name and mobile number to turn on self-test mode."
      ]);
      return;
    }
    if (selfContact()) {
      showSectionError(contactsErrors, contactsErrorsTitle, contactsErrorsList, "StillHere could not turn on self-test mode:", [
        "Self-test mode is already on."
      ]);
      return;
    }
    if (hasOptedInRealContact()) {
      showSectionError(contactsErrors, contactsErrorsTitle, contactsErrorsList, "StillHere could not turn on self-test mode:", [
        "Self-test mode is unavailable while a real emergency contact is opted in."
      ]);
      return;
    }

    setBusy(true);
    if (selfTestEnable) selfTestEnable.textContent = "Turning on self-test…";
    api("/api/settings/contacts", {
      method: "POST",
      auth: true,
      body: { full_name: name, mobile: formatPhone(phone) }
    }).then(function (result) {
      if (result.response.status === 401) {
        handleAuthFailure("Your session ended. Please sign in again.");
        return;
      }
      if ((result.response.status === 201 || result.response.ok) && result.data && result.data.ok === true) {
        return loadSettings().then(function () {
          contactsSuccess.textContent = "Self-test mode is on. Missed check-in alerts will go to your own phone. Please add a real emergency contact soon.";
          show(contactsSuccess);
        });
      }
      var messages = serverMessages(result.data);
      if (!messages.length) messages = [fallbackError(result.response.status, "StillHere could not turn on self-test mode.")];
      showSectionError(contactsErrors, contactsErrorsTitle, contactsErrorsList, "StillHere could not turn on self-test mode:", messages);
    }).catch(function () {
      showSectionError(contactsErrors, contactsErrorsTitle, contactsErrorsList, "StillHere could not turn on self-test mode:", [
        "StillHere could not be reached. Check your connection and try again."
      ]);
    }).then(function () {
      setBusy(false);
      if (selfTestEnable) selfTestEnable.textContent = "Turn on self-test mode";
    });
  }

  if (selfTestAddContact) {
    selfTestAddContact.addEventListener("click", function () {
      if (busy) return;
      focusAddContactForm();
    });
  }

  if (selfTestEnable) {
    selfTestEnable.addEventListener("click", function () {
      enableSelfTest();
    });
  }

  function saveContact(card, contactId) {
    hide(contactsSuccess);
    clearSectionError(contactsErrors, contactsErrorsList);
    var nameInput = card.querySelector("input[type='text']");
    var nameError = nameInput ? document.getElementById(nameInput.id + "-error") : null;
    var timezoneSelect = card.querySelector("select[data-field='timezone']");
    var timezoneError = card.querySelector("[data-field-error='timezone']");
    var name = cleanName(nameInput.value);
    var errors = [];
    setFieldError(nameInput, nameError, "");
    if (timezoneSelect) setFieldError(timezoneSelect, timezoneError, "");
    if (!name) {
      errors.push({ input: nameInput, error: nameError, message: "Enter this emergency contact’s full name." });
    } else if (!isValidName(name)) {
      errors.push({ input: nameInput, error: nameError, message: "Enter a first and last name for this emergency contact." });
    }
    if (timezoneSelect) {
      if (!timezoneSelect.value) {
        errors.push({ input: timezoneSelect, error: timezoneError, message: "Choose a time zone for this emergency contact." });
      } else if (!isValidTimeZone(timezoneSelect.value)) {
        errors.push({ input: timezoneSelect, error: timezoneError, message: "Enter a valid IANA timezone, such as America/Indiana/Indianapolis." });
      }
    }
    if (errors.length) {
      errors.forEach(function (item) {
        setFieldError(item.input, item.error, item.message);
      });
      showSectionError(contactsErrors, contactsErrorsTitle, contactsErrorsList, "Please fix the following:", errors.map(function (item) {
        return item.message;
      }));
      return;
    }

    var pauseInput = card.querySelector("input[data-permission='pause']");
    var allclearInput = card.querySelector("input[data-permission='allclear']");
    var self = card.dataset.self === "true";
    var body = {
      full_name: name,
      can_pause_escalation: self ? false : Boolean(pauseInput && pauseInput.checked),
      can_allclear_escalation: self ? false : Boolean(allclearInput && allclearInput.checked)
    };
    if (timezoneSelect) body.timezone = timezoneSelect.value;
    nameInput.value = name;
    mutateContact("/api/settings/contacts/" + encodeURIComponent(contactId), {
      method: "PATCH",
      auth: true,
      body: body
    }, self ? "Self-test contact saved." : "Emergency contact saved.", "StillHere could not save this emergency contact:", card);
  }

  function mutateContact(path, options, successMessage, errorTitle, card) {
    setBusy(true);
    api(path, options).then(function (result) {
      if (result.response.status === 401) {
        handleAuthFailure("Your session ended. Please sign in again.");
        return;
      }
      if (result.response.ok && result.data && result.data.ok === true) {
        return loadSettings().then(function () {
          contactsSuccess.textContent = successMessage;
          show(contactsSuccess);
        });
      }
      var messages = serverMessages(result.data);
      if (!messages.length) messages = [fallbackError(result.response.status)];
      if (card) {
        var timezoneSelect = card.querySelector("select[data-field='timezone']");
        var timezoneError = card.querySelector("[data-field-error='timezone']");
        if (timezoneSelect && messages[0] && /time ?zone/i.test(messages[0])) {
          setFieldError(timezoneSelect, timezoneError, messages[0]);
        }
      }
      showSectionError(contactsErrors, contactsErrorsTitle, contactsErrorsList, errorTitle, messages);
    }).catch(function () {
      showSectionError(contactsErrors, contactsErrorsTitle, contactsErrorsList, errorTitle, [
        "StillHere could not be reached. Check your connection and try again."
      ]);
    }).then(function () {
      setBusy(false);
    });
  }

  US_TIMEZONES.forEach(function (zone) {
    ensureTimezoneOption(zone.value);
  });

  if (getToken()) {
    loadSettings();
  } else if (storageGet(PENDING_MOBILE_KEY)) {
    showSignIn();
  } else {
    showSignIn();
  }
})();
