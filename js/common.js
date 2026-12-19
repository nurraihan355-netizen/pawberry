/* =========================================================
   PAWBERRY - COMMON FILE
   Things that many pages share:
     1. Icons
     2. Signed in user (who is using the website)
     3. Small helpers (dates, text, messages, pop-up boxes)
     4. Public website header and footer
     5. Staff and admin layout (header + sidebar)
     6. Pet cards and match scores
   Every page loads data.js first and then this file.
   ========================================================= */

/* ---------- 1. Icons ---------- */
/* Each icon is a small drawing (SVG). getIcon("heart") gives back the drawing. */
const iconDrawings = {
  home: '<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/>',
  paw: '<circle cx="7" cy="9" r="2"/><circle cx="12" cy="6" r="2"/><circle cx="17" cy="9" r="2"/><path d="M8 17c0-3 2-5 4-5s4 2 4 5c0 2-2 2-4 2s-4 0-4-2z"/>',
  file: '<path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4"/><path d="M9 12h6M9 16h6"/>',
  syringe: '<path d="m18 2 4 4"/><path d="m17 7 3-3"/><path d="M19 9 9 19l-4 1 1-4L16 6z"/><path d="m9 11 4 4"/>',
  clipboard: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1"/><path d="m9 13 2 2 4-4"/>',
  activity: '<path d="M3 12h4l3-8 4 16 3-8h4"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
  heart: '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',
  arrowRight: '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
  arrowLeft: '<path d="M19 12H5"/><path d="m11 6-6 6 6 6"/>',
  arrowUpRight: '<path d="M7 17 17 7"/><path d="M8 7h9v9"/>',
  check: '<path d="m5 12 5 5 9-10"/>',
  building: '<rect x="5" y="3" width="14" height="18" rx="1"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2"/>',
  users: '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3 3-5 6-5s6 2 6 5"/><circle cx="17" cy="9" r="2"/><path d="M17 14c2 0 4 1.5 4 4"/>',
  userPlus: '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3 3-5 6-5s6 2 6 5"/><path d="M19 8v6M16 11h6"/>',
  chart: '<path d="M4 20V4"/><path d="M4 20h16"/><path d="M8 16v-4M12 16V8M16 16v-6"/>',
  report: '<path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4"/><path d="M9 17v-3M12 17v-5M15 17v-2"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 0 1 5 0c0 2-2.5 2-2.5 4"/><path d="M12 17h.01"/>',
  calendar: '<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M8 3v4M16 3v4M4 10h16"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>',
  logout: '<path d="M10 4H5v16h5"/><path d="M14 8l4 4-4 4"/><path d="M18 12H9"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  shield: '<path d="M12 3 5 6v6c0 4 3 7 7 9 4-2 7-5 7-9V6z"/><path d="m9 12 2 2 4-4"/>',
  sparkle: '<path d="M12 3v6M12 15v6M3 12h6M15 12h6"/><path d="m7 7 2 2M15 15l2 2M17 7l-2 2M9 15l-2 2"/>',
  search: '<circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5"/>',
  mapPin: '<path d="M12 21s-6-6-6-11a6 6 0 0 1 12 0c0 5-6 11-6 11z"/><circle cx="12" cy="10" r="2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  chevronDown: '<path d="m6 9 6 6 6-6"/>',
  chevronLeft: '<path d="m15 6-6 6 6 6"/>',
  chevronRight: '<path d="m9 6 6 6-6 6"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  trash: '<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 13h10l1-13"/>',
  download: '<path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/>',
  printer: '<path d="M7 9V3h10v6"/><rect x="4" y="9" width="16" height="8" rx="1"/><path d="M7 14h10v7H7z"/>',
  food: '<path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10"/><path d="M16 3c-2 0-3 3-3 6h3v12"/>',
  pill: '<rect x="3" y="9" width="18" height="7" rx="3.5" transform="rotate(-45 12 12.5)"/><path d="m9 9 6 6"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'
};

function getIcon(iconName, extraClassName) {
  const drawing = iconDrawings[iconName] || "";
  const className = "icon " + (extraClassName || "");
  return '<svg class="' + className + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + drawing + "</svg>";
}

/* ---------- 2. Signed in user ---------- */

function getSignedInUser() {
  const userId = localStorage.getItem(signedInUserStorageName);
  if (!userId) {
    return null;
  }
  const database = loadDatabase();
  return findUserById(database, userId) || null;
}

function signInUser(userId) {
  localStorage.setItem(signedInUserStorageName, userId);
}

function signOutUser() {
  localStorage.removeItem(signedInUserStorageName);
  window.location.href = "index.html";
}

// Use at the top of pages that need a signed in user.
// If nobody (or the wrong kind of user) is signed in, go to the sign in page.
function requireSignedInUser(neededRole) {
  const user = getSignedInUser();
  if (user === null || (neededRole && user.role !== neededRole)) {
    const currentPage = window.location.pathname.split("/").pop() + window.location.search;
    window.location.href = "sign-in.html?role=" + (neededRole || "adopter") + "&next=" + encodeURIComponent(currentPage);
    return null;
  }
  return user;
}

function getFullName(user) {
  return user.firstName + " " + user.lastName;
}

function getInitials(fullName) {
  return fullName.split(" ").filter(function (part) { return part.length > 0; }).map(function (part) { return part[0]; }).join("").slice(0, 2).toUpperCase();
}

// The page a user goes to after signing in, depending on their role.
function getHomePageForRole(role) {
  if (role === "staff") { return "staff-dashboard.html"; }
  if (role === "admin") { return "admin-dashboard.html"; }
  return "my-pawberry.html";
}

/* ---------- 3. Small helpers ---------- */

// Read a value from the page address, for example pet-profile.html?pet=milo
function getPageParameter(parameterName) {
  const parameters = new URLSearchParams(window.location.search);
  return parameters.get(parameterName);
}

// Make text safe to put inside HTML (so typed text cannot break the page).
function safeText(text) {
  return String(text === undefined || text === null ? "" : text)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

const shortMonthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const longMonthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const shortDayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const longDayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

// Turn "2026-11-12" into a Date without time zone problems.
function readDate(dateText) {
  const parts = String(dateText).split("-");
  return new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
}

// Turn a Date into "2026-11-12".
function writeDate(dateObject) {
  const month = String(dateObject.getMonth() + 1).padStart(2, "0");
  const day = String(dateObject.getDate()).padStart(2, "0");
  return dateObject.getFullYear() + "-" + month + "-" + day;
}

function getTodayText() {
  return writeDate(new Date());
}

// "2026-11-12" -> "12 Nov 2026"
function formatDate(dateText) {
  if (!dateText) { return "—"; }
  const date = readDate(dateText);
  return date.getDate() + " " + shortMonthNames[date.getMonth()] + " " + date.getFullYear();
}

// "2026-11-12" -> "12 Nov"
function formatShortDate(dateText) {
  if (!dateText) { return "—"; }
  const date = readDate(dateText);
  return date.getDate() + " " + shortMonthNames[date.getMonth()];
}

// "2026-11-12" -> "Thu 12 Nov"
function formatDayAndDate(dateText) {
  const date = readDate(dateText);
  return shortDayNames[date.getDay()] + " " + date.getDate() + " " + shortMonthNames[date.getMonth()];
}

// Today written like "Saturday, 19 December"
function getTodayLongText() {
  const today = new Date();
  return longDayNames[today.getDay()] + ", " + today.getDate() + " " + longMonthNames[today.getMonth()];
}

// Number of days between two dates.
function countDaysBetween(firstDateText, secondDateText) {
  const oneDay = 24 * 60 * 60 * 1000;
  return Math.round((readDate(secondDateText) - readDate(firstDateText)) / oneDay);
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) { return "Good morning"; }
  if (hour < 18) { return "Good afternoon"; }
  return "Good evening";
}

// Pick a badge colour for a status word.
function getBadgeClassForStatus(status) {
  const greenWords = ["Approved", "Active", "Ready to adopt", "Up to date", "Healthy & happy", "Available", "Passed", "Completed", "All good", "On schedule", "Good", "Happy", "Checked in"];
  const yellowWords = ["Pending", "Under review", "Due soon", "Vaccination due", "New arrival", "Medium", "Reduced", "Calm"];
  const redWords = ["Rejected", "Suspended", "Inactive", "Overdue", "Poor", "Anxious", "Declined", "Cancelled"];
  const blueWords = ["Currently Boarding", "Adopted"];
  if (greenWords.indexOf(status) !== -1) { return "badge badge-green"; }
  if (yellowWords.indexOf(status) !== -1) { return "badge badge-yellow"; }
  if (redWords.indexOf(status) !== -1) { return "badge badge-red"; }
  if (blueWords.indexOf(status) !== -1) { return "badge badge-blue"; }
  return "badge badge-grey";
}

function createBadge(status) {
  return '<span class="' + getBadgeClassForStatus(status) + '">' + safeText(status) + "</span>";
}

// Vaccination status from its next due date.
function getVaccinationStatus(nextDueText) {
  const daysLeft = countDaysBetween(getTodayText(), nextDueText);
  if (daysLeft < 0) { return "Overdue"; }
  if (daysLeft <= 30) { return "Due soon"; }
  return "Up to date";
}

// A small message at the bottom of the screen that disappears by itself.
function showToast(messageText) {
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = messageText;
  document.body.appendChild(toast);
  setTimeout(function () { toast.remove(); }, 2800);
}

// A pop-up box. Give it HTML; it returns the box so the page can add button actions.
function openModal(innerHtml) {
  closeModal();
  const background = document.createElement("div");
  background.className = "modal-background";
  background.id = "modal-background";
  background.innerHTML = '<div class="modal-box">' + innerHtml + "</div>";
  background.addEventListener("click", function (event) {
    if (event.target === background) { closeModal(); }
  });
  document.body.appendChild(background);
  background.querySelectorAll("[data-close-modal]").forEach(function (button) {
    button.addEventListener("click", closeModal);
  });
  return background;
}

function closeModal() {
  const oldModal = document.getElementById("modal-background");
  if (oldModal) { oldModal.remove(); }
}

// Ask "are you sure?" in a pop-up. runWhenConfirmed only runs if the user agrees.
function askToConfirm(title, messageText, confirmButtonText, runWhenConfirmed) {
  const modal = openModal(
    "<h3>" + safeText(title) + "</h3>" +
    '<p class="light-text">' + safeText(messageText) + "</p>" +
    '<div class="modal-buttons"><button class="button button-white" data-close-modal>Cancel</button>' +
    '<button class="button button-red" id="confirm-button">' + safeText(confirmButtonText) + "</button></div>"
  );
  modal.querySelector("#confirm-button").addEventListener("click", function () {
    closeModal();
    runWhenConfirmed();
  });
}

// Make chips (small round buttons) clickable on/off.
function makeChipsSelectable(containerElement, allowOnlyOne) {
  containerElement.querySelectorAll(".chip, .option-button").forEach(function (chip) {
    chip.addEventListener("click", function () {
      if (allowOnlyOne) {
        containerElement.querySelectorAll(".chip, .option-button").forEach(function (otherChip) {
          otherChip.classList.remove("selected");
        });
        chip.classList.add("selected");
      } else {
        chip.classList.toggle("selected");
      }
      containerElement.dispatchEvent(new Event("change"));
    });
  });
}

// Read which chips are selected (their text or data-value).
function getSelectedChipValues(containerElement) {
  const values = [];
  containerElement.querySelectorAll(".selected").forEach(function (chip) {
    values.push(chip.dataset.value || chip.textContent.trim());
  });
  return values;
}

// Mark the chips whose value is in the list as selected.
function setSelectedChipValues(containerElement, listOfValues) {
  containerElement.querySelectorAll(".chip, .option-button").forEach(function (chip) {
    const value = chip.dataset.value || chip.textContent.trim();
    chip.classList.toggle("selected", listOfValues.indexOf(value) !== -1);
  });
}

// Save a list of rows as a CSV file the user can open in Excel.
function downloadCsvFile(fileName, listOfRows) {
  const csvText = listOfRows.map(function (row) {
    return row.map(function (cell) { return '"' + String(cell).replace(/"/g, '""') + '"'; }).join(",");
  }).join("\n");
  const fileBlob = new Blob([csvText], { type: "text/csv" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(fileBlob);
  link.download = fileName;
  link.click();
}

// Read a picture the user chose, make it smaller, and give back a text version of it
// (so it can be saved in the browser - big photos would not fit).
function readPictureFile(fileObject, runWithPicture) {
  const reader = new FileReader();
  reader.onload = function () {
    const picture = new Image();
    picture.onload = function () {
      const biggestSide = 900;
      const scale = Math.min(1, biggestSide / Math.max(picture.width, picture.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(picture.width * scale);
      canvas.height = Math.round(picture.height * scale);
      canvas.getContext("2d").drawImage(picture, 0, 0, canvas.width, canvas.height);
      runWithPicture(canvas.toDataURL("image/jpeg", 0.8));
    };
    picture.src = reader.result;
  };
  reader.readAsDataURL(fileObject);
}

/* ---------- 4. Public website header and footer ---------- */

const logoHtml = '<a class="logo" href="index.html"><span class="logo-circle">' + getIcon("paw") + "</span>pawberry</a>";

// activePage is the name of the menu item to highlight, for example "find-a-pet".
function showPublicHeader(activePage, useHomeMenu) {
  const user = getSignedInUser();
  let menuLinks;
  if (useHomeMenu) {
    menuLinks = [["find-a-pet", "find-a-pet.html", "Find a pet"], ["how-it-works", "index.html#how-it-works", "How it works"], ["happy-tails", "index.html#happy-tails", "Happy tails"], ["about-us", "index.html#about-us", "About us"]];
  } else {
    menuLinks = [["find-a-pet", "find-a-pet.html", "Find a pet"], ["match-quiz", "match-quiz.html", "Match quiz"], ["pet-boarding", "pet-boarding.html", "Pet boarding"], ["happy-tails", "index.html#happy-tails", "Happy tails"]];
  }
  const menuHtml = menuLinks.map(function (link) {
    const activeClass = link[0] === activePage ? ' class="active" aria-current="page"' : "";
    return '<a href="' + link[1] + '"' + activeClass + ">" + link[2] + "</a>";
  }).join("");

  let actionsHtml;
  if (user === null) {
    const firstButton = useHomeMenu
      ? '<a class="button button-white" href="sign-in.html?role=staff">For shelters</a>'
      : '<a class="button button-white" href="sign-in.html">Sign in</a>';
    actionsHtml = firstButton + '<a class="button" href="match-quiz.html">Find my match</a>';
  } else if (user.role === "adopter") {
    const database = loadDatabase();
    const hasNews = database.applications.some(function (application) {
      return application.userId === user.id && application.status !== "Under review" && application.status !== "Pending";
    });
    actionsHtml =
      '<a class="icon-button" href="my-pawberry.html" title="Notifications" aria-label="Notifications">' + getIcon("bell") + (hasNews ? '<span class="notification-dot"></span>' : "") + "</a>" +
      '<a class="button button-blue" href="my-pawberry.html">My Pawberry</a>' +
      '<button class="avatar" id="avatar-button" title="Sign out" aria-label="Sign out">' + getInitials(getFullName(user)) + "</button>";
  } else {
    actionsHtml = '<a class="button" href="' + getHomePageForRole(user.role) + '">Go to dashboard</a>' +
      '<button class="avatar avatar-dark" id="avatar-button" title="Sign out" aria-label="Sign out">' + getInitials(getFullName(user)) + "</button>";
  }

  // Extra links that only show inside the phone menu (the header buttons are hidden on phones).
  let phoneOnlyLinks;
  if (user === null) {
    phoneOnlyLinks = '<a href="sign-in.html">Sign in</a><a href="match-quiz.html">Find my match</a>';
  } else if (user.role === "adopter") {
    phoneOnlyLinks = '<a href="my-pawberry.html">My Pawberry</a>';
  } else {
    phoneOnlyLinks = '<a href="' + getHomePageForRole(user.role) + '">Go to dashboard</a>';
  }

  document.getElementById("site-header").innerHTML =
    '<header class="site-header"><div class="page-width">' + logoHtml +
    '<nav class="main-menu" id="main-menu">' + menuHtml + '<span class="phone-only">' + phoneOnlyLinks + "</span></nav>" +
    '<div class="header-actions">' + actionsHtml +
    '<button class="icon-button menu-button" id="menu-button" aria-label="Open menu" aria-expanded="false">' + getIcon("menu") + "</button>" +
    "</div></div></header>";

  // The menu button opens and closes the menu on small screens.
  const menuButton = document.getElementById("menu-button");
  menuButton.addEventListener("click", function () {
    const menu = document.getElementById("main-menu");
    const isOpen = menu.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", isOpen ? "true" : "false");
    menuButton.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
    menuButton.innerHTML = getIcon(isOpen ? "close" : "menu");
  });

  const avatarButton = document.getElementById("avatar-button");
  if (avatarButton) {
    avatarButton.addEventListener("click", function () {
      askToConfirm("Sign out?", "You are signed in as " + getFullName(user) + ".", "Sign out", signOutUser);
    });
  }
}

function showSmallFooter() {
  document.getElementById("site-footer").innerHTML =
    '<footer class="site-footer"><div class="page-width"><span>© 2026 Pawberry. Good hearts. Happy tails.</span>' +
    '<span><a href="#" onclick="showPolicy(\'Privacy policy\'); return false;">Privacy policy</a>' +
    '<a href="#" onclick="showPolicy(\'Terms of use\'); return false;">Terms of use</a></span></div></footer>';
}

function showAdoptionQuestions() {
  openModal(
    "<h3>Adoption FAQs</h3>" +
    '<p class="bold-text">How long does adoption take?</p><p class="light-text">Most shelters reply within 3 days. From application to adoption day usually takes 1–2 weeks.</p>' +
    '<p class="bold-text">How much does it cost?</p><p class="light-text">Each pet shows its adoption fee. It usually includes vaccines and a microchip.</p>' +
    '<p class="bold-text">Can I meet the pet first?</p><p class="light-text">Yes! Every application includes a meet-and-greet at the shelter.</p>' +
    '<p class="bold-text">What is pet boarding?</p><p class="light-text">Pets adopted through Pawberry can stay with their shelter while you travel, with daily care logs and photos.</p>' +
    '<div class="modal-buttons"><button class="button" data-close-modal>Close</button></div>'
  );
}

function showPolicy(policyName) {
  openModal("<h3>" + policyName + "</h3><p class=\"light-text\">Pawberry only uses your details to match you with pets and to keep shelters informed about your application or boarding stay. This is a demo website: everything is saved only in your own browser.</p><div class=\"modal-buttons\"><button class=\"button\" data-close-modal>Close</button></div>");
}

/* ---------- 5. Staff and admin layout ---------- */

// On small screens the sidebar is a strip that scrolls sideways.
// This scrolls it so the link for the current page can be seen.
function showActiveSidebarLink() {
  const sidebar = document.getElementById("sidebar");
  const activeLink = sidebar.querySelector("a.active");
  if (activeLink && sidebar.scrollWidth > sidebar.clientWidth) {
    sidebar.scrollLeft = activeLink.offsetLeft - 16;
  }
}

function showStaffLayout(activePage) {
  const user = requireSignedInUser("staff");
  if (user === null) { return null; }
  const links = [
    ["dashboard", "staff-dashboard.html", "home", "Dashboard"],
    ["pets", "staff-pets.html", "paw", "Pets"],
    ["applications", "staff-applications.html", "file", "Applications"],
    ["vaccinations", "staff-vaccinations.html", "syringe", "Vaccinations"],
    ["care-log", "staff-care-log.html", "clipboard", "Care log"],
    ["health-updates", "staff-health-updates.html", "activity", "Health updates"]
  ];
  document.getElementById("dashboard-header").innerHTML =
    '<div class="dashboard-header">' + logoHtml +
    '<div class="row"><span class="badge badge-blue">Shelter staff</span>' +
    '<button class="avatar avatar-dark" id="avatar-button" title="Sign out" aria-label="Sign out">' + getInitials(getFullName(user)) + "</button></div></div>";
  document.getElementById("sidebar").innerHTML = links.map(function (link) {
    return '<a href="' + link[1] + '"' + (link[0] === activePage ? ' class="active" aria-current="page"' : "") + ">" + getIcon(link[2]) + link[3] + "</a>";
  }).join("") + '<a href="index.html">' + getIcon("eye") + "View public website</a>";
  document.getElementById("sidebar").className = "sidebar";
  document.getElementById("avatar-button").addEventListener("click", function () {
    askToConfirm("Sign out?", "You are signed in as " + getFullName(user) + ".", "Sign out", signOutUser);
  });
  showActiveSidebarLink();
  return user;
}

function showAdminLayout(activePage) {
  const user = requireSignedInUser("admin");
  if (user === null) { return null; }
  const database = loadDatabase();
  const unreadCount = database.notifications.filter(function (note) { return !note.read; }).length;
  const links = [
    ["dashboard", "admin-dashboard.html", "home", "Overview"],
    ["shelters", "admin-shelters.html", "building", "Manage Shelters"],
    ["staff", "admin-staff.html", "userPlus", "Manage Staff"],
    ["users", "admin-users.html", "users", "Manage Users"],
    ["statistics", "admin-statistics.html", "chart", "Adoption Statistics"],
    ["reports", "admin-reports.html", "report", "Generate Reports"],
    ["quiz", "admin-quiz.html", "help", "Quiz Question Management"],
    ["boarding", "admin-boarding.html", "calendar", "Boarding Overview"],
    ["notifications", "admin-notifications.html", "bell", "Notifications"],
    ["settings", "admin-settings.html", "settings", "Settings"]
  ];
  const fullName = getFullName(user);
  document.getElementById("dashboard-header").innerHTML =
    '<div class="dashboard-header">' + logoHtml +
    '<div class="row"><a class="icon-button" href="admin-notifications.html" aria-label="Notifications">' + getIcon("bell") + (unreadCount > 0 ? '<span class="notification-dot"></span>' : "") + "</a>" +
    '<span class="badge badge-blue">Admin</span>' +
    '<span class="avatar avatar-dark">' + getInitials(fullName) + "</span>" +
    '<div class="hide-on-phone"><div class="bold-text">' + safeText(fullName) + '</div><div class="small-text light-text">Platform admin</div></div></div></div>';
  const sidebar = document.getElementById("sidebar");
  sidebar.className = "sidebar admin-sidebar";
  sidebar.innerHTML =
    '<div class="sidebar-profile"><span class="avatar">' + getInitials(fullName) + '</span><div><div class="bold-text">' + safeText(fullName) + '</div><div class="small-text" style="opacity:0.7">ADMIN</div></div></div>' +
    links.map(function (link) {
      const countHtml = link[0] === "notifications" && unreadCount > 0 ? '<span class="count-dot">' + unreadCount + "</span>" : "";
      return '<a href="' + link[1] + '"' + (link[0] === activePage ? ' class="active" aria-current="page"' : "") + ">" + getIcon(link[2]) + link[3] + countHtml + "</a>";
    }).join("") +
    '<div class="sidebar-bottom"><a href="#" id="sign-out-link">' + getIcon("logout") + "Log out</a></div>";
  document.getElementById("sign-out-link").addEventListener("click", function (event) {
    event.preventDefault();
    signOutUser();
  });
  showActiveSidebarLink();
  return user;
}

/* ---------- 6. Pet cards and match scores ---------- */

function isPetSaved(petId) {
  const user = getSignedInUser();
  return user !== null && Array.isArray(user.savedPetIds) && user.savedPetIds.indexOf(petId) !== -1;
}

// Add or remove a pet from the signed in adopter's saved list.
function toggleSavedPet(petId) {
  const user = getSignedInUser();
  if (user === null || user.role !== "adopter") {
    showToast("Please sign in as an adopter to save pets.");
    setTimeout(function () { window.location.href = "sign-in.html?next=" + encodeURIComponent(window.location.pathname.split("/").pop() + window.location.search); }, 1200);
    return false;
  }
  const database = loadDatabase();
  const savedUser = findUserById(database, user.id);
  if (!Array.isArray(savedUser.savedPetIds)) { savedUser.savedPetIds = []; }
  const position = savedUser.savedPetIds.indexOf(petId);
  let nowSaved;
  if (position === -1) {
    savedUser.savedPetIds.push(petId);
    nowSaved = true;
    showToast("Saved! You can find it in My Pawberry.");
  } else {
    savedUser.savedPetIds.splice(position, 1);
    nowSaved = false;
    showToast("Removed from your saved pets.");
  }
  saveDatabase(database);
  return nowSaved;
}

// The coloured box shown when a pet has no photo yet.
function createPetPictureHtml(pet, extraStyle) {
  if (pet.photo) {
    return '<img src="' + safeText(pet.photo) + '" alt="' + safeText(pet.name) + '" style="' + (extraStyle || "") + '">';
  }
  const colour = pet.species === "Cat" ? "var(--pink)" : "var(--blue)";
  return '<div style="width:100%;height:100%;background:' + colour + ';' + (extraStyle || "") + '"></div>';
}

// A pet card used on the home page, find a pet page and matches page.
function createPetCardHtml(pet, badgeText) {
  const badge = badgeText || (pet.status === "New arrival" && !pet.photo ? "New arrival · photos soon" : pet.status);
  const badgeClass = badge.indexOf("New arrival") === 0 ? "badge badge-yellow" : "badge";
  const tagColour = pet.species === "Cat" ? "badge-pink" : "badge-blue";
  return (
    '<div class="pet-card">' +
    '<div class="pet-card-picture">' +
    '<a href="pet-profile.html?pet=' + pet.id + '" aria-label="See ' + safeText(pet.name) + '’s profile">' + createPetPictureHtml(pet) + "</a>" +
    '<span class="' + badgeClass + '">' + safeText(badge) + "</span>" +
    '<button class="heart-button' + (isPetSaved(pet.id) ? " saved" : "") + '" data-pet-id="' + pet.id + '" title="Save" aria-label="Save ' + safeText(pet.name) + '">' + getIcon("heart") + "</button>" +
    "</div>" +
    '<a class="cover-link" href="pet-profile.html?pet=' + pet.id + '"><div class="pet-card-body">' +
    "<h3>" + safeText(pet.name) + "</h3>" +
    '<div class="meta">' + safeText(pet.breed) + " · " + safeText(pet.ageText) + " · " + safeText(pet.sex) + "</div>" +
    '<span class="badge ' + tagColour + '">' + safeText(pet.tagline) + "</span>" +
    '<div class="location">' + getIcon("mapPin", "icon-small") + safeText(pet.location) + " · " + pet.distance + " miles away</div>" +
    "</div></a></div>"
  );
}

// After pet cards are on the page, make their heart buttons work.
function connectHeartButtons(containerElement) {
  containerElement.querySelectorAll(".heart-button").forEach(function (button) {
    button.addEventListener("click", function (event) {
      event.preventDefault();
      const nowSaved = toggleSavedPet(button.dataset.petId);
      button.classList.toggle("saved", nowSaved === true);
    });
  });
}

// Match quiz answers: saved on the account if signed in, otherwise saved for the visitor.
const visitorAnswersStorageName = "pawberryVisitorMatchAnswers";

function getMatchAnswers() {
  const user = getSignedInUser();
  if (user && user.matchAnswers) { return user.matchAnswers; }
  const visitorAnswersText = localStorage.getItem(visitorAnswersStorageName);
  return visitorAnswersText ? JSON.parse(visitorAnswersText) : null;
}

function saveMatchAnswers(answers) {
  const user = getSignedInUser();
  if (user && user.role === "adopter") {
    const database = loadDatabase();
    findUserById(database, user.id).matchAnswers = answers;
    saveDatabase(database);
  } else {
    localStorage.setItem(visitorAnswersStorageName, JSON.stringify(answers));
  }
}

// Work out how well a pet fits the adopter's quiz answers (a number from 0 to 100).
function calculateMatchScore(pet, answers) {
  if (!answers) { return 0; }
  let score = 50;

  // 1. Kind of pet
  if (answers.petType === "Any" || answers.petType === pet.species) {
    score += answers.petType === "Any" ? 10 : 20;
  } else {
    score -= 25;
  }

  // 2. Age
  const petAge = pet.ageGroup === "Baby" ? "Young" : pet.ageGroup;
  if (answers.age === "Any age" || answers.age === petAge) { score += 8; }

  // 3. Size
  if (answers.size === "Any size" || answers.size === pet.size) { score += 7; }

  // 4. Personality (up to 10 points)
  let personalityPoints = 0;
  (answers.personality || []).forEach(function (trait) {
    if (pet.personality.indexOf(trait) !== -1) { personalityPoints += 5; }
  });
  score += Math.min(personalityPoints, 10);

  // 5. Children at home
  if (answers.children && answers.children.indexOf("Yes") === 0) {
    score += pet.goodWith.indexOf("Children") !== -1 ? 5 : -10;
  }

  // 6. Activity level compared with the pet's energy
  const energy = pet.traits.Energy;
  if (answers.activity === "Relaxed" && energy <= 5) { score += 5; }
  if (answers.activity === "Moderately active" && energy >= 4 && energy <= 8) { score += 5; }
  if (answers.activity === "Very active" && energy >= 7) { score += 5; }

  // 7. Time alone
  if (answers.aloneTime === "More than 8 hours" && energy >= 7) { score -= 8; }

  // 8. Readiness
  if (answers.commitment === "Not right now") { score -= 10; }

  return Math.max(30, Math.min(99, score));
}

// Short sentences explaining why a pet fits the adopter.
function getMatchReasons(pet, answers) {
  const reasons = [];
  if (!answers) { return reasons; }
  const energy = pet.traits.Energy;
  if (answers.activity) { reasons.push("Matches your " + answers.activity.toLowerCase() + " routine"); }
  if (answers.children && answers.children.indexOf("Yes") === 0 && pet.goodWith.indexOf("Children") !== -1) {
    reasons.push("Gentle and patient with children" + (answers.children.indexOf("6–12") !== -1 ? " 6–12" : ""));
  }
  if (answers.homeType) {
    reasons.push((energy <= 7 ? "Happy in a " : "Would love a ") + answers.homeType.toLowerCase() + (energy <= 7 ? " with two daily walks" : " with lots of exercise"));
  }
  if (answers.budget) { reasons.push("Fits your " + answers.budget.replace(" / month", "") + " monthly care budget"); }
  return reasons.slice(0, 4);
}

// All pets that can be adopted, from active shelters only.
function getAdoptablePets(database) {
  return database.pets.filter(function (pet) {
    const shelter = findShelterById(database, pet.shelterId);
    return pet.status !== "Adopted" && (!shelter || shelter.status === "Active");
  });
}

/* ---------- 7. Helpers for shelter staff pages ---------- */

// Applications for pets that live at one shelter, newest first.
function getApplicationsForShelter(database, shelterId) {
  return database.applications.filter(function (application) {
    const pet = findPetById(database, application.petId);
    return pet && pet.shelterId === shelterId;
  }).sort(function (first, second) { return second.submittedDate.localeCompare(first.submittedDate); });
}

// Pets that belong to one shelter (not adopted ones).
function getPetsForShelter(database, shelterId) {
  return database.pets.filter(function (pet) { return pet.shelterId === shelterId && pet.status !== "Adopted"; });
}

// Every vaccination of every shelter pet, with the pet name added.
function getVaccinationsForShelter(database, shelterId) {
  const list = [];
  getPetsForShelter(database, shelterId).forEach(function (pet) {
    pet.vaccinations.forEach(function (vaccine, index) {
      list.push({ pet: pet, vaccine: vaccine, index: index, status: getVaccinationStatus(vaccine.nextDue) });
    });
  });
  return list;
}

// One table row for an application (used on the staff dashboard and applications page).
function createApplicationRowHtml(database, application, showQuizScore) {
  const pet = findPetById(database, application.petId);
  return "<tr>" +
    '<td><div class="bold-text">' + safeText(application.applicantName) + '</div><div class="person-email">' + safeText(application.email) + "</div></td>" +
    "<td>" + safeText(pet ? pet.name : "—") + "</td>" +
    '<td class="light-text">' + safeText(application.homeType) + "</td>" +
    (showQuizScore ? "<td>" + (application.quizScore || "—") + " / 100</td>" : "") +
    '<td class="light-text">' + formatShortDate(application.submittedDate) + "</td>" +
    "<td>" + createBadge(application.status) + "</td>" +
    '<td style="text-align: right;"><a class="button button-small" href="staff-application-review.html?application=' + application.id + '">Review</a></td>' +
    "</tr>";
}

/* ---------- 8. Helpers for admin pages (charts) ---------- */

const chartColours = ["#304f69", "#e8a8b8", "#e9c27a", "#9cc3a4", "#b9b5e3"];

// A line chart drawn with SVG. labels = ["Jul", "Aug", ...], values = [28, 37, ...]
function createLineChartHtml(labels, values) {
  const width = 600;
  const height = 220;
  const padding = 30;
  const biggestValue = Math.max(100, Math.max.apply(null, values));
  const stepX = (width - padding * 2) / Math.max(1, values.length - 1);
  const points = values.map(function (value, index) {
    const x = padding + index * stepX;
    const y = height - padding - (value / biggestValue) * (height - padding * 2);
    return { x: x, y: y, value: value };
  });
  let svg = '<svg viewBox="0 0 ' + width + " " + height + '" style="width: 100%; height: auto;">';
  [0, 25, 50, 75, 100].forEach(function (lineValue) {
    const y = height - padding - (lineValue / biggestValue) * (height - padding * 2);
    svg += '<line x1="' + padding + '" x2="' + (width - padding) + '" y1="' + y + '" y2="' + y + '" stroke="#eceae6"/>';
    svg += '<text x="4" y="' + (y + 4) + '" font-size="10" fill="#64727e">' + lineValue + "</text>";
  });
  svg += '<polyline fill="none" stroke="#304f69" stroke-width="3" points="' + points.map(function (point) { return point.x + "," + point.y; }).join(" ") + '"/>';
  points.forEach(function (point, index) {
    svg += '<circle cx="' + point.x + '" cy="' + point.y + '" r="5" fill="white" stroke="#304f69" stroke-width="2.5"><title>' + labels[index] + ": " + point.value + "</title></circle>";
    svg += '<text x="' + point.x + '" y="' + (height - 8) + '" font-size="10" fill="#64727e" text-anchor="middle">' + labels[index] + "</text>";
  });
  return svg + "</svg>";
}

// A ring chart. parts = [{ label: "Dogs", value: 54 }, ...]
function createDonutHtml(parts, centerNumber, centerWord) {
  const total = parts.reduce(function (sum, part) { return sum + part.value; }, 0) || 1;
  let startPercent = 0;
  const slices = parts.map(function (part, index) {
    const endPercent = startPercent + (part.value / total) * 100;
    const slice = chartColours[index % chartColours.length] + " " + startPercent + "% " + endPercent + "%";
    startPercent = endPercent;
    return slice;
  });
  const legend = parts.map(function (part, index) {
    return '<span><i style="background:' + chartColours[index % chartColours.length] + '"></i>' + safeText(part.label) + " <strong>" + Math.round((part.value / total) * 100) + "%</strong></span>";
  }).join("");
  return '<div class="donut" style="background: conic-gradient(' + slices.join(", ") + ');"><div class="donut-center">' + centerNumber + "<span>" + centerWord + "</span></div></div>" +
    '<div class="legend">' + legend + "</div>";
}

// Horizontal bars. rows = [["Approved", 68], ...] - values are percentages or numbers
function createBarListHtml(rows, colours) {
  const biggest = Math.max.apply(null, rows.map(function (row) { return row[1]; }).concat([1]));
  return rows.map(function (row, index) {
    const colour = (colours && colours[index]) || chartColours[0];
    return '<div style="margin-top: 14px;"><div class="row-between small-text"><span>' + safeText(row[0]) + '</span><strong>' + safeText(row[2] || row[1]) + "</strong></div>" +
      '<div class="progress-bar" style="margin-top: 6px;"><div style="width:' + (row[1] / biggest) * 100 + "%; background:" + colour + ';"></div></div></div>';
  }).join("");
}

// Shows today's date in the top right of admin pages.
function createDatePillHtml() {
  return '<span class="badge" style="padding: 8px 14px; font-size: 12px;">' + getIcon("calendar", "icon-small") + " " + getTodayLongText() + "</span>";
}
