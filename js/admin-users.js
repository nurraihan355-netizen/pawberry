/* ADMIN MANAGE USERS PAGE */

const signedInUser = showAdminLayout("users");
const roleNames = { adopter: "Adopter", staff: "Shelter Staff", admin: "Admin" };

if (signedInUser) {
  document.getElementById("date-pill").innerHTML = createDatePillHtml();
  ["search-box", "role-filter", "status-filter"].forEach(function (elementId) {
    document.getElementById(elementId).addEventListener("input", showUsers);
  });
  document.getElementById("export-button").addEventListener("click", exportUsers);
  showUsers();
}

function getShownUsers(database) {
  const searchText = document.getElementById("search-box").value.trim().toLowerCase();
  const roleChoice = document.getElementById("role-filter").value;
  const statusChoice = document.getElementById("status-filter").value;
  return database.users.filter(function (user) {
    const matchesSearch = searchText === "" || (getFullName(user) + " " + user.email).toLowerCase().indexOf(searchText) !== -1;
    return matchesSearch && (roleChoice === "All" || user.role === roleChoice) && (statusChoice === "All statuses" || user.status === statusChoice);
  });
}

function showUsers() {
  const database = loadDatabase();
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  document.getElementById("user-count").textContent = database.users.length + " registered users";
  document.getElementById("new-user-count").textContent = "+" + database.users.filter(function (user) { return user.joinedDate >= writeDate(thirtyDaysAgo); }).length + " joined in the last 30 days";

  const shownUsers = getShownUsers(database);
  document.getElementById("user-rows").innerHTML = shownUsers.length === 0 ? '<tr><td colspan="6" class="light-text">No users found.</td></tr>' :
    shownUsers.map(function (user) {
      return '<tr><td><span class="row"><span class="avatar" style="width: 32px; height: 32px; font-size: 11px;">' + getInitials(getFullName(user)) + "</span><strong>" + safeText(getFullName(user)) + "</strong></span></td>" +
        '<td class="light-text">' + safeText(user.email) + "</td><td>" + roleNames[user.role] + "</td><td>" + formatDate(user.joinedDate) + "</td>" +
        "<td>" + createBadge(user.status) + '</td><td><button class="button button-small button-white" data-view="' + user.id + '">View / Manage</button></td></tr>';
    }).join("");
  document.querySelectorAll("[data-view]").forEach(function (button) {
    button.addEventListener("click", function () { showUserAccount(button.dataset.view); });
  });
}

function showUserAccount(userId) {
  const database = loadDatabase();
  const user = findUserById(database, userId);
  const applications = database.applications.filter(function (application) { return application.userId === user.id || application.email === user.email; });
  const approved = applications.filter(function (application) { return application.status === "Approved" || application.status === "Adopted"; }).length;
  const isSelf = user.id === signedInUser.id;
  const isSuspended = user.status !== "Active";
  const modal = openModal(
    '<div class="eyebrow">User account</div><div class="row-between"><div class="row"><span class="avatar">' + getInitials(getFullName(user)) + '</span><div><h3 style="margin: 0;">' + safeText(getFullName(user)) + '</h3><div class="small-text light-text">' + safeText(user.email) + "</div></div></div>" + createBadge(user.status) + "</div>" +
    '<div style="margin-top: 14px;">' +
    '<div class="detail-row small-text"><span>Role</span><span>' + roleNames[user.role] + "</span></div>" +
    '<div class="detail-row small-text"><span>Joined</span><span>' + formatDate(user.joinedDate) + "</span></div>" +
    '<div class="detail-row small-text"><span>Applications</span><span>' + applications.length + " total · " + approved + " approved</span></div>" +
    '<div class="detail-row small-text"><span>Last active</span><span>' + safeText(user.lastActive || "—") + "</span></div></div>" +
    '<div class="modal-buttons"><button class="button button-white" data-close-modal>Close</button>' +
    (isSelf ? "" : '<button class="button ' + (isSuspended ? "button-green" : "button-red") + '" id="status-button">' + (isSuspended ? "Restore account" : "Suspend account") + "</button>") + "</div>"
  );
  const statusButton = modal.querySelector("#status-button");
  if (statusButton) {
    statusButton.addEventListener("click", function () {
      function save() {
        const freshDatabase = loadDatabase();
        const freshUser = findUserById(freshDatabase, user.id);
        freshUser.status = isSuspended ? "Active" : "Suspended";
        saveDatabase(freshDatabase);
        showToast(getFullName(user) + (isSuspended ? " can sign in again." : " has been suspended."));
        showUsers();
      }
      if (isSuspended) { closeModal(); save(); }
      else { askToConfirm("Suspend " + getFullName(user) + "?", "They won’t be able to sign in, apply or book boarding until you restore the account.", "Suspend account", save); }
    });
  }
}

function exportUsers() {
  const database = loadDatabase();
  const rows = [["Name", "Email", "Role", "Registration date", "Status"]];
  getShownUsers(database).forEach(function (user) {
    rows.push([getFullName(user), user.email, roleNames[user.role], user.joinedDate, user.status]);
  });
  downloadCsvFile("pawberry-users.csv", rows);
  showToast("Exported " + (rows.length - 1) + " users.");
}
