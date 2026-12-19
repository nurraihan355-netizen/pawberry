/* ADMIN NOTIFICATIONS PAGE */

const signedInUser = showAdminLayout("notifications");
let shownFilter = "All";

if (signedInUser) {
  document.getElementById("date-pill").innerHTML = createDatePillHtml();
  const filterTabs = document.getElementById("filter-tabs");
  makeChipsSelectable(filterTabs, true);
  filterTabs.addEventListener("change", function () {
    shownFilter = getSelectedChipValues(filterTabs)[0] || "All";
    showNotifications();
  });
  document.getElementById("mark-all-button").addEventListener("click", function () {
    const database = loadDatabase();
    database.notifications.forEach(function (note) { note.read = true; });
    saveDatabase(database);
    refreshPage("All notifications marked as read.");
  });
  showNotifications();
}

// The sidebar shows the unread number, so we rebuild it too.
function refreshPage(message) {
  showAdminLayout("notifications");
  showNotifications();
  if (message) { showToast(message); }
}

function showNotifications() {
  const database = loadDatabase();
  const unreadCount = database.notifications.filter(function (note) { return !note.read; }).length;
  document.getElementById("unread-tab").textContent = "Unread (" + unreadCount + ")";
  const shownNotes = database.notifications.filter(function (note) { return shownFilter === "All" || !note.read; });

  if (shownNotes.length === 0) {
    document.getElementById("notification-list").innerHTML = '<p class="light-text">You are all caught up. No notifications here.</p>';
    return;
  }

  document.getElementById("notification-list").innerHTML = shownNotes.map(function (note) {
    return '<div class="row-between" style="padding: 14px 0; border-bottom: 1px solid var(--border); cursor: pointer;" data-note="' + note.id + '">' +
      '<div class="row" style="align-items: flex-start;"><span class="avatar" style="width: 36px; height: 36px; flex-shrink: 0;">' + getIcon("bell") + "</span><div>" +
      "<div" + (note.read ? "" : ' class="bold-text"') + ">" + safeText(note.title) + (note.read ? "" : ' <span class="badge badge-blue">New</span>') + "</div>" +
      '<div class="small-text light-text">' + safeText(note.message) + '</div><div class="small-text light-text">' + safeText(note.time) + "</div></div></div>" +
      '<button class="button button-small button-white" data-delete="' + note.id + '">Delete</button></div>';
  }).join("");

  document.querySelectorAll("[data-note]").forEach(function (row) {
    row.addEventListener("click", function () {
      const freshDatabase = loadDatabase();
      const note = freshDatabase.notifications.find(function (oneNote) { return oneNote.id === row.dataset.note; });
      if (note.read) { return; }
      note.read = true;
      saveDatabase(freshDatabase);
      refreshPage("");
    });
  });
  document.querySelectorAll("[data-delete]").forEach(function (button) {
    button.addEventListener("click", function (event) {
      event.stopPropagation();
      const freshDatabase = loadDatabase();
      freshDatabase.notifications = freshDatabase.notifications.filter(function (note) { return note.id !== button.dataset.delete; });
      saveDatabase(freshDatabase);
      refreshPage("Notification deleted.");
    });
  });
}
