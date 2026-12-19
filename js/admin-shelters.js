/* ADMIN MANAGE SHELTERS PAGE */

const signedInUser = showAdminLayout("shelters");
if (signedInUser) {
  document.getElementById("date-pill").innerHTML = createDatePillHtml();
  document.getElementById("search-box").addEventListener("input", showShelters);
  document.getElementById("status-filter").addEventListener("change", showShelters);
  document.getElementById("add-shelter-button").addEventListener("click", function () { openShelterForm(null); });
  showShelters();
}

function showShelters() {
  const database = loadDatabase();
  const searchText = document.getElementById("search-box").value.trim().toLowerCase();
  const statusChoice = document.getElementById("status-filter").value;
  const activeShelters = database.shelters.filter(function (shelter) { return shelter.status === "Active"; });
  const states = new Set(database.shelters.map(function (shelter) { return shelter.city.split(",")[1]; }));
  document.getElementById("shelter-count").textContent = activeShelters.length + " verified shelters";
  document.getElementById("state-count").textContent = "Trusted partners across " + states.size + " states";

  const shownShelters = database.shelters.filter(function (shelter) {
    const matchesSearch = searchText === "" || (shelter.name + " " + shelter.city + " " + shelter.email).toLowerCase().indexOf(searchText) !== -1;
    return matchesSearch && (statusChoice === "All" || shelter.status === statusChoice);
  });

  document.getElementById("shelter-list").innerHTML = shownShelters.length === 0 ? '<div class="empty-message" style="grid-column: 1 / -1;">No shelters found.</div>' :
    shownShelters.map(function (shelter) {
      return '<div class="card" style="' + (shelter.status === "Inactive" ? "opacity: 0.7;" : "") + '">' +
        '<div class="row-between"><span class="avatar" style="background: var(--blue);">' + getInitials(shelter.name) + "</span>" + createBadge(shelter.status) + "</div>" +
        '<h4 style="margin-top: 14px;">' + safeText(shelter.name) + "</h4>" +
        '<div class="small-text light-text row">' + getIcon("mapPin", "icon-small") + safeText(shelter.city) + "</div>" +
        '<div class="small-text light-text row" style="margin-top: 4px;">' + getIcon("mail", "icon-small") + safeText(shelter.email) + "</div>" +
        '<div class="row-between" style="margin-top: 16px; border-top: 1px solid var(--border); padding-top: 12px;"><span class="small-text light-text">Available pets <strong style="color: var(--text-main); font-size: 16px;">' + shelter.availablePets + "</strong></span>" +
        '<button class="button button-small button-white" data-details="' + shelter.id + '">Details</button></div></div>';
    }).join("");

  document.querySelectorAll("[data-details]").forEach(function (button) {
    button.addEventListener("click", function () { showShelterDetails(button.dataset.details); });
  });
}

function showShelterDetails(shelterId) {
  const database = loadDatabase();
  const shelter = findShelterById(database, shelterId);
  const staff = database.users.filter(function (user) { return user.role === "staff" && user.shelterId === shelter.id; });
  const modal = openModal(
    '<div class="row-between"><div class="row"><span class="avatar" style="background: var(--blue);">' + getInitials(shelter.name) + "</span><div><h3 style=\"margin: 0;\">" + safeText(shelter.name) + '</h3><div class="small-text light-text">' + safeText(shelter.city) + "</div></div></div>" + createBadge(shelter.status) + "</div>" +
    '<p class="small-text light-text" style="margin-top: 12px;">Verified pawberry partner since ' + safeText(shelter.partnerSince) + "</p>" +
    "<h4>About this shelter</h4><p class=\"small-text\">" + safeText(shelter.about) + "</p>" +
    '<div class="detail-row small-text"><span>Address</span><span>' + safeText(shelter.address) + "</span></div>" +
    '<div class="detail-row small-text"><span>Phone</span><span>' + safeText(shelter.phone) + "</span></div>" +
    '<div class="detail-row small-text"><span>Email</span><span>' + safeText(shelter.email) + "</span></div>" +
    '<div class="detail-row small-text"><span>Hours</span><span>' + safeText(shelter.hours) + "</span></div>" +
    '<div class="detail-row small-text"><span>Capacity</span><span>' + shelter.capacity + "</span></div>" +
    '<h4 style="margin-top: 16px;">Assigned staff</h4>' +
    (staff.length === 0 ? '<p class="small-text light-text">No staff assigned yet.</p>' : staff.map(function (person) {
      return '<div class="row small-text" style="margin-top: 8px;"><span class="avatar" style="width: 30px; height: 30px; font-size: 11px;">' + getInitials(getFullName(person)) + "</span><span><strong>" + safeText(getFullName(person)) + '</strong><br><span class="light-text">' + safeText(person.jobTitle) + "</span></span></div>";
    }).join("")) +
    '<div class="modal-buttons" style="flex-wrap: wrap;">' +
    '<button class="button ' + (shelter.status === "Active" ? "button-white" : "button-green") + '" id="toggle-status-button" style="' + (shelter.status === "Active" ? "color: var(--red-text);" : "") + '">' + (shelter.status === "Active" ? "Deactivate" : "Reactivate") + "</button>" +
    '<button class="button button-white" id="edit-shelter-button">Edit</button>' +
    '<button class="button button-white" id="manage-staff-button">Manage staff</button>' +
    '<button class="button" data-close-modal>Close</button></div>'
  );
  modal.querySelector("#edit-shelter-button").addEventListener("click", function () { openShelterForm(shelter.id); });
  modal.querySelector("#manage-staff-button").addEventListener("click", function () { openManageStaff(shelter.id); });
  modal.querySelector("#toggle-status-button").addEventListener("click", function () {
    if (shelter.status === "Active") {
      askToConfirm("Deactivate shelter?", shelter.name + " will be hidden from adopters and its " + shelter.availablePets + " listed pets won’t receive new applications. You can reactivate it at any time.", "Deactivate shelter", function () {
        changeShelterStatus(shelter.id, "Inactive");
      });
    } else {
      changeShelterStatus(shelter.id, "Active");
    }
  });
}

function changeShelterStatus(shelterId, newStatus) {
  const database = loadDatabase();
  const shelter = findShelterById(database, shelterId);
  shelter.status = newStatus;
  database.activities.unshift({ title: "Shelter " + (newStatus === "Active" ? "reactivated" : "deactivated"), message: shelter.name + " is now " + newStatus.toLowerCase() + ".", time: "Just now" });
  saveDatabase(database);
  closeModal();
  showToast(shelter.name + " is now " + newStatus.toLowerCase() + ".");
  showShelters();
}

// The add / edit shelter form. shelterId = null means "add a new shelter".
function openShelterForm(shelterId) {
  const database = loadDatabase();
  const shelter = shelterId ? findShelterById(database, shelterId) : { name: "", city: "", phone: "", email: "", address: "", hours: "Mon–Sat, 9:00 AM – 6:00 PM", capacity: 40, about: "" };
  const modal = openModal(
    "<h3>" + (shelterId ? "Edit " + safeText(shelter.name) : "Add a shelter") + "</h3>" +
    '<form id="shelter-form"><div class="grid-two" style="margin-top: 14px;">' +
    '<div class="field"><label>Shelter name</label><input type="text" id="form-name" value="' + safeText(shelter.name) + '" required></div>' +
    '<div class="field"><label>Location (City, State)</label><input type="text" id="form-city" value="' + safeText(shelter.city) + '" placeholder="Portland, OR" required></div>' +
    '<div class="field"><label>Contact number</label><input type="tel" id="form-phone" value="' + safeText(shelter.phone) + '" required></div>' +
    '<div class="field"><label>Email address</label><input type="email" id="form-email" value="' + safeText(shelter.email) + '" required></div>' +
    '<div class="field"><label>Street address</label><input type="text" id="form-address" value="' + safeText(shelter.address) + '"></div>' +
    '<div class="field"><label>Operating hours</label><input type="text" id="form-hours" value="' + safeText(shelter.hours) + '"></div>' +
    '<div class="field"><label>Shelter capacity</label><input type="number" id="form-capacity" value="' + shelter.capacity + '" min="1"></div></div>' +
    '<div class="field"><label>About shelter</label><textarea id="form-about">' + safeText(shelter.about) + "</textarea></div>" +
    '<div class="modal-buttons"><button type="button" class="button button-white" data-close-modal>Cancel</button><button type="submit" class="button">' + (shelterId ? "Save changes" : "Add shelter") + "</button></div></form>"
  );
  modal.querySelector("#shelter-form").addEventListener("submit", function (event) {
    event.preventDefault();
    const freshDatabase = loadDatabase();
    const values = {
      name: modal.querySelector("#form-name").value.trim(), city: modal.querySelector("#form-city").value.trim(),
      phone: modal.querySelector("#form-phone").value.trim(), email: modal.querySelector("#form-email").value.trim(),
      address: modal.querySelector("#form-address").value.trim(), hours: modal.querySelector("#form-hours").value.trim(),
      capacity: Number(modal.querySelector("#form-capacity").value) || 1, about: modal.querySelector("#form-about").value.trim()
    };
    if (shelterId) {
      Object.assign(findShelterById(freshDatabase, shelterId), values);
    } else {
      const today = new Date();
      freshDatabase.shelters.push(Object.assign({ id: createIdFromName(values.name), status: "Active", availablePets: 0, partnerSince: longMonthNames[today.getMonth()] + " " + today.getFullYear() }, values));
      freshDatabase.activities.unshift({ title: "New shelter joined", message: values.name + " completed verification.", time: "Just now" });
    }
    saveDatabase(freshDatabase);
    closeModal();
    showToast(shelterId ? "Shelter updated." : values.name + " added.");
    showShelters();
  });
}

function openManageStaff(shelterId) {
  const database = loadDatabase();
  const shelter = findShelterById(database, shelterId);
  const allStaff = database.users.filter(function (user) { return user.role === "staff"; });
  const assigned = {};
  allStaff.forEach(function (person) { assigned[person.id] = person.shelterId === shelterId; });

  const modal = openModal(
    "<h3>Manage staff · " + safeText(shelter.name) + '</h3><p class="small-text light-text">Choose who works at this shelter. Assigned staff can manage its pets, applications and care logs.</p><div id="staff-choices"></div>' +
    '<div class="modal-buttons"><button class="button button-white" data-close-modal>Cancel</button><button class="button" id="save-staff-button">Save changes</button></div>'
  );
  function showChoices() {
    modal.querySelector("#staff-choices").innerHTML = allStaff.map(function (person) {
      const isAssigned = assigned[person.id];
      return '<div class="detail-row" style="align-items: center;"><span class="row" style="color: var(--text-main);"><span class="avatar" style="width: 32px; height: 32px; font-size: 11px;">' + getInitials(getFullName(person)) + "</span><span><strong>" + safeText(getFullName(person)) + '</strong><br><span class="small-text light-text" style="font-weight: 400;">' + safeText(person.jobTitle) + "</span></span></span>" +
        '<button class="button button-small ' + (isAssigned ? "button-green" : "button-white") + '" data-person="' + person.id + '">' + (isAssigned ? "✓ Assigned" : "+ Assign") + "</button></div>";
    }).join("");
    modal.querySelectorAll("[data-person]").forEach(function (button) {
      button.addEventListener("click", function () {
        assigned[button.dataset.person] = !assigned[button.dataset.person];
        showChoices();
      });
    });
  }
  showChoices();
  modal.querySelector("#save-staff-button").addEventListener("click", function () {
    const freshDatabase = loadDatabase();
    freshDatabase.users.forEach(function (user) {
      if (user.role !== "staff") { return; }
      if (assigned[user.id]) { user.shelterId = shelterId; }
      else if (user.shelterId === shelterId) { user.shelterId = ""; }
    });
    saveDatabase(freshDatabase);
    closeModal();
    showToast("Staff for " + shelter.name + " updated.");
  });
}
