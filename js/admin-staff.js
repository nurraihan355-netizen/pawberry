/* ADMIN MANAGE STAFF PAGE */

const signedInUser = showAdminLayout("staff");
const jobTitles = ["Shelter Manager", "Care Coordinator", "Adoption Officer", "Veterinary Liaison"];

if (signedInUser) {
  document.getElementById("date-pill").innerHTML = createDatePillHtml();
  const database = loadDatabase();
  document.getElementById("shelter-filter").innerHTML = '<option value="All">All shelters</option>' + database.shelters.map(function (shelter) {
    return '<option value="' + shelter.id + '">' + safeText(shelter.name) + "</option>";
  }).join("");
  ["search-box", "shelter-filter", "status-filter"].forEach(function (elementId) {
    document.getElementById(elementId).addEventListener("input", showStaff);
  });
  document.getElementById("add-staff-button").addEventListener("click", function () { openStaffForm(null); });
  showStaff();
}

function showStaff() {
  const database = loadDatabase();
  const allStaff = database.users.filter(function (user) { return user.role === "staff"; });
  document.getElementById("staff-count").textContent = allStaff.length + " staff members";
  document.getElementById("inactive-count").textContent = allStaff.filter(function (person) { return person.status !== "Active"; }).length + " currently inactive";

  const searchText = document.getElementById("search-box").value.trim().toLowerCase();
  const shelterChoice = document.getElementById("shelter-filter").value;
  const statusChoice = document.getElementById("status-filter").value;
  const shownStaff = allStaff.filter(function (person) {
    const matchesSearch = searchText === "" || (getFullName(person) + " " + person.email).toLowerCase().indexOf(searchText) !== -1;
    const matchesShelter = shelterChoice === "All" || person.shelterId === shelterChoice;
    const matchesStatus = statusChoice === "All statuses" || person.status === statusChoice;
    return matchesSearch && matchesShelter && matchesStatus;
  });

  document.getElementById("staff-rows").innerHTML = shownStaff.length === 0 ? '<tr><td colspan="6" class="light-text">No staff found.</td></tr>' :
    shownStaff.map(function (person) {
      const shelter = findShelterById(database, person.shelterId);
      const isActive = person.status === "Active";
      return '<tr><td><span class="row"><span class="avatar" style="width: 32px; height: 32px; font-size: 11px;">' + getInitials(getFullName(person)) + "</span><strong>" + safeText(getFullName(person)) + "</strong></span></td>" +
        '<td class="light-text">' + safeText(person.email) + "</td><td>" + safeText(shelter ? shelter.name : "Not assigned") + "</td><td>" + safeText(person.jobTitle) + "</td>" +
        "<td>" + createBadge(person.status) + "</td>" +
        '<td><span class="row"><button class="icon-button" data-edit="' + person.id + '" title="Edit" aria-label="Edit">' + getIcon("edit", "icon-small") + "</button>" +
        '<button class="button button-small button-white" data-toggle="' + person.id + '">' + (isActive ? "Deactivate" : "Activate") + "</button></span></td></tr>";
    }).join("");

  document.querySelectorAll("[data-edit]").forEach(function (button) {
    button.addEventListener("click", function () { openStaffForm(button.dataset.edit); });
  });
  document.querySelectorAll("[data-toggle]").forEach(function (button) {
    button.addEventListener("click", function () {
      const freshDatabase = loadDatabase();
      const person = findUserById(freshDatabase, button.dataset.toggle);
      function save() {
        person.status = person.status === "Active" ? "Inactive" : "Active";
        saveDatabase(freshDatabase);
        showToast(getFullName(person) + " is now " + person.status.toLowerCase() + ".");
        showStaff();
      }
      if (person.status === "Active") {
        askToConfirm("Deactivate " + getFullName(person) + "?", "They will not be able to sign in until you activate the account again.", "Deactivate", save);
      } else {
        save();
      }
    });
  });
}

function openStaffForm(personId) {
  const database = loadDatabase();
  const person = personId ? findUserById(database, personId) : { firstName: "", lastName: "", email: "", shelterId: database.shelters[0].id, jobTitle: "Care Coordinator" };
  const shelterOptions = database.shelters.map(function (shelter) {
    return '<option value="' + shelter.id + '"' + (shelter.id === person.shelterId ? " selected" : "") + ">" + safeText(shelter.name) + "</option>";
  }).join("");
  const roleOptions = jobTitles.map(function (title) { return "<option" + (title === person.jobTitle ? " selected" : "") + ">" + title + "</option>"; }).join("");
  const modal = openModal(
    "<h3>" + (personId ? "Edit staff account" : "Create staff account") + "</h3>" +
    '<form id="staff-form" style="margin-top: 14px;"><div class="grid-two">' +
    '<div class="field"><label>First name</label><input type="text" id="form-first-name" value="' + safeText(person.firstName) + '" required></div>' +
    '<div class="field"><label>Last name</label><input type="text" id="form-last-name" value="' + safeText(person.lastName) + '" required></div></div>' +
    '<div class="field"><label>Email address</label><input type="email" id="form-email" value="' + safeText(person.email) + '" required></div>' +
    '<div class="grid-two"><div class="field"><label>Assigned shelter</label><select id="form-shelter">' + shelterOptions + "</select></div>" +
    '<div class="field"><label>Role</label><select id="form-role">' + roleOptions + "</select></div></div>" +
    (personId ? "" : '<p class="small-text light-text">The new account’s first password is <strong>password123</strong>. They can change it with “Forgot password”.</p>') +
    '<div class="field-error hidden" id="form-error"></div>' +
    '<div class="modal-buttons"><button type="button" class="button button-white" data-close-modal>Cancel</button><button type="submit" class="button">' + (personId ? "Save changes" : "Create account") + "</button></div></form>"
  );
  modal.querySelector("#staff-form").addEventListener("submit", function (event) {
    event.preventDefault();
    const freshDatabase = loadDatabase();
    const email = modal.querySelector("#form-email").value.trim().toLowerCase();
    const emailUsed = freshDatabase.users.some(function (user) { return user.email.toLowerCase() === email && user.id !== personId; });
    if (emailUsed) {
      modal.querySelector("#form-error").textContent = "Another account already uses this email.";
      modal.querySelector("#form-error").classList.remove("hidden");
      return;
    }
    const values = {
      firstName: modal.querySelector("#form-first-name").value.trim(), lastName: modal.querySelector("#form-last-name").value.trim(),
      email: email, shelterId: modal.querySelector("#form-shelter").value, jobTitle: modal.querySelector("#form-role").value
    };
    if (personId) {
      Object.assign(findUserById(freshDatabase, personId), values);
    } else {
      freshDatabase.users.push(Object.assign({ id: createIdFromName(values.firstName + " " + values.lastName), password: "password123", role: "staff", joinedDate: getTodayText(), status: "Active", lastActive: "Never" }, values));
      freshDatabase.notifications.unshift({ id: "note-" + Date.now(), title: "Staff account created", message: values.firstName + " " + values.lastName + " joined " + findShelterById(freshDatabase, values.shelterId).name + ".", time: "Just now", read: true });
    }
    saveDatabase(freshDatabase);
    closeModal();
    showToast(personId ? "Staff account updated." : "Staff account created.");
    showStaff();
  });
}
