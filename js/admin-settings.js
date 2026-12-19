/* ADMIN SYSTEM SETTINGS PAGE */

const signedInUser = showAdminLayout("settings");

const notificationLabels = {
  newApplications: ["New adoption applications", "Get notified when an adopter submits an application."],
  shelterVerification: ["Shelter verification requests", "Get notified when a shelter needs approval."],
  boardingUpdates: ["Boarding updates", "Get notified about new boarding requests and changes."],
  weeklySummary: ["Weekly summary email", "A short report of platform activity every Monday."],
  securityAlerts: ["Security alerts", "Get notified about sign-ins from new devices."]
};

if (signedInUser) {
  document.getElementById("date-pill").innerHTML = createDatePillHtml();

  // Tabs: show one panel at a time
  const tabs = document.getElementById("settings-tabs");
  makeChipsSelectable(tabs, true);
  tabs.addEventListener("change", function () {
    const chosenTab = getSelectedChipValues(tabs)[0] || "platform";
    document.querySelectorAll(".settings-panel").forEach(function (panel) {
      panel.classList.toggle("hidden", panel.id !== chosenTab + "-panel");
    });
  });

  fillForms();
  document.getElementById("platform-panel").addEventListener("submit", savePlatform);
  document.getElementById("profile-panel").addEventListener("submit", saveProfile);
  document.getElementById("notifications-panel").addEventListener("submit", saveNotificationChoices);
  document.getElementById("security-panel").addEventListener("submit", savePassword);
  document.getElementById("reset-button").addEventListener("click", function () {
    askToConfirm("Reset all demo data?", "Every change made in this browser will be lost and you will be signed out.", "Reset everything", function () {
      resetDatabase();
      localStorage.removeItem("pawberryVisitorMatchAnswers");
      window.location.href = "index.html";
    });
  });
}

function fillForms() {
  const database = loadDatabase();
  const settings = database.settings;
  const user = findUserById(database, signedInUser.id);

  document.getElementById("platform-name").value = settings.platformName;
  document.getElementById("support-email").value = settings.supportEmail;
  document.getElementById("platform-description").value = settings.description;
  document.getElementById("timezone").value = settings.timezone;
  document.getElementById("boarding-price").value = settings.boardingPricePerNight;

  document.getElementById("profile-initials").textContent = getInitials(getFullName(user));
  document.getElementById("first-name").value = user.firstName;
  document.getElementById("last-name").value = user.lastName;
  document.getElementById("profile-email").value = user.email;
  document.getElementById("profile-role").value = user.jobTitle || "Platform Administrator";

  let choicesHtml = "";
  Object.keys(notificationLabels).forEach(function (key) {
    choicesHtml +=
      '<label class="row-between" style="padding: 12px 0; border-bottom: 1px solid #e8e7e5;"><span><strong>' + notificationLabels[key][0] + '</strong><br><span class="small-text light-text">' + notificationLabels[key][1] + "</span></span>" +
      '<span class="switch"><input type="checkbox" data-choice="' + key + '"' + (settings.notificationChoices[key] ? " checked" : "") + '><span></span></span></label>';
  });
  document.getElementById("notification-choices").innerHTML = choicesHtml;
}

function savePlatform(event) {
  event.preventDefault();
  const database = loadDatabase();
  database.settings.platformName = document.getElementById("platform-name").value.trim();
  database.settings.supportEmail = document.getElementById("support-email").value.trim();
  database.settings.description = document.getElementById("platform-description").value.trim();
  database.settings.timezone = document.getElementById("timezone").value;
  database.settings.boardingPricePerNight = Number(document.getElementById("boarding-price").value) || 35;
  saveDatabase(database);
  showToast("Platform information saved.");
}

function saveProfile(event) {
  event.preventDefault();
  const database = loadDatabase();
  const newEmail = document.getElementById("profile-email").value.trim().toLowerCase();
  const emailTaken = database.users.some(function (user) { return user.email.toLowerCase() === newEmail && user.id !== signedInUser.id; });
  if (emailTaken) { showToast("Another account already uses that email."); return; }
  const user = findUserById(database, signedInUser.id);
  user.firstName = document.getElementById("first-name").value.trim();
  user.lastName = document.getElementById("last-name").value.trim();
  user.email = newEmail;
  saveDatabase(database);
  showAdminLayout("settings");
  document.getElementById("profile-initials").textContent = getInitials(getFullName(user));
  showToast("Profile saved.");
}

function saveNotificationChoices(event) {
  event.preventDefault();
  const database = loadDatabase();
  document.querySelectorAll("[data-choice]").forEach(function (checkbox) {
    database.settings.notificationChoices[checkbox.dataset.choice] = checkbox.checked;
  });
  saveDatabase(database);
  showToast("Notification preferences saved.");
}

function savePassword(event) {
  event.preventDefault();
  const errorBox = document.getElementById("password-error");
  const database = loadDatabase();
  const user = findUserById(database, signedInUser.id);
  const currentPassword = document.getElementById("current-password").value;
  const newPassword = document.getElementById("new-password").value;
  const confirmPassword = document.getElementById("confirm-password").value;

  let problem = "";
  if (currentPassword !== user.password) { problem = "Your current password is not correct."; }
  else if (newPassword.length < 8) { problem = "The new password needs at least 8 characters."; }
  else if (newPassword !== confirmPassword) { problem = "The two new passwords do not match."; }

  if (problem !== "") {
    errorBox.textContent = problem;
    errorBox.classList.remove("hidden");
    return;
  }
  errorBox.classList.add("hidden");
  user.password = newPassword;
  saveDatabase(database);
  document.getElementById("security-panel").reset();
  showToast("Password changed.");
}
