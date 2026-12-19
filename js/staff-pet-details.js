/* STAFF PET DETAILS PAGE - medication, food, exercise and notes for one pet */

const signedInUser = showStaffLayout("pets");
if (signedInUser) {
  showPetDetails();
}

function showPetDetails() {
  const database = loadDatabase();
  const pet = findPetById(database, getPageParameter("pet"));
  if (!pet) {
    document.querySelector(".dashboard-main").innerHTML = '<div class="empty-message">Pet not found. <a href="staff-pets.html">Back to pets</a></div>';
    return;
  }

  /* Pink top card */
  document.getElementById("cover-photo").innerHTML = pet.photo
    ? createPetPictureHtml(pet, "width:100%;height:100%;object-fit:cover;")
    : '<div style="height:100%;display:flex;align-items:center;justify-content:center;" class="small-text light-text">Cover photo</div>';
  document.getElementById("status-badge").innerHTML = createBadge(pet.status === "Ready to adopt" ? "Available" : pet.status);
  document.getElementById("pet-name").textContent = pet.name;
  document.getElementById("pet-details").textContent = pet.breed + " · " + pet.ageText + " · " + (pet.sex === "Boy" ? "Male" : "Female") + " · " + pet.weight;
  document.getElementById("pet-tags").innerHTML = pet.personalityTags.map(function (tag) { return '<span class="badge">' + safeText(tag) + "</span>"; }).join("");
  document.getElementById("edit-button").href = "staff-add-pet.html?pet=" + pet.id;

  /* Medication table */
  document.getElementById("medication-rows").innerHTML = pet.medications.length === 0
    ? '<tr><td colspan="6" class="light-text">No medication.</td></tr>'
    : pet.medications.map(function (medication, index) {
      return "<tr><td><strong>" + safeText(medication.name) + '</strong><div class="person-email">' + safeText(medication.instructions) + "</div></td>" +
        "<td>" + safeText(medication.dose) + "</td><td>" + safeText(medication.when) + "</td><td>" + safeText(medication.course) + "</td>" +
        "<td>" + createBadge(medication.status) + "</td>" +
        '<td><button class="icon-button" data-remove-medication="' + index + '" title="Remove" aria-label="Remove">' + getIcon("trash", "icon-small") + "</button></td></tr>";
    }).join("");
  document.querySelectorAll("[data-remove-medication]").forEach(function (button) {
    button.addEventListener("click", function () {
      askToConfirm("Remove this medication?", "It will be removed from " + pet.name + "’s care plan.", "Remove", function () {
        const freshDatabase = loadDatabase();
        findPetById(freshDatabase, pet.id).medications.splice(Number(button.dataset.removeMedication), 1);
        saveDatabase(freshDatabase);
        showPetDetails();
      });
    });
  });
  document.getElementById("add-medication-button").onclick = function () {
    const modal = openModal(
      "<h3>Add medication for " + safeText(pet.name) + "</h3>" +
      '<div class="grid-two" style="margin-top: 14px;">' +
      '<div class="field"><label>Medication</label><input type="text" id="new-name"></div>' +
      '<div class="field"><label>Instructions</label><input type="text" id="new-instructions"></div>' +
      '<div class="field"><label>Dose</label><input type="text" id="new-dose"></div>' +
      '<div class="field"><label>When</label><select id="new-when"><option>Morning</option><option>Evening</option><option>Twice a day</option><option>1st of month</option></select></div>' +
      '<div class="field"><label>Course</label><input type="text" id="new-course" placeholder="Until 30 Nov"></div>' +
      '<div class="field"><label>Status</label><select id="new-status"><option>Active</option><option>Due soon</option></select></div></div>' +
      '<div class="modal-buttons"><button class="button button-white" data-close-modal>Cancel</button><button class="button" id="save-medication-button">Add medication</button></div>'
    );
    modal.querySelector("#save-medication-button").addEventListener("click", function () {
      const name = modal.querySelector("#new-name").value.trim();
      if (name === "") { showToast("Please type the medication name."); return; }
      const freshDatabase = loadDatabase();
      findPetById(freshDatabase, pet.id).medications.push({
        name: name, instructions: modal.querySelector("#new-instructions").value.trim(),
        dose: modal.querySelector("#new-dose").value.trim(), when: modal.querySelector("#new-when").value,
        course: modal.querySelector("#new-course").value.trim() || "Ongoing", status: modal.querySelector("#new-status").value
      });
      saveDatabase(freshDatabase);
      closeModal();
      showToast("Medication added.");
      showPetDetails();
    });
  };

  /* Food plan */
  const mealColours = ["background-yellow", "", "background-pink"];
  document.getElementById("food-plan").innerHTML = pet.foodPlan.length === 0
    ? '<p class="small-text light-text">No food plan yet.</p>'
    : pet.foodPlan.map(function (meal, index) {
      return '<div class="stat-card ' + mealColours[index % 3] + '" style="' + (mealColours[index % 3] === "" ? "background: var(--page-background);" : "") + '">' +
        '<div class="small-text light-text">' + safeText(meal.meal) + '</div><div class="stat-number" style="font-size: 22px;">' + safeText(meal.time) + "</div>" +
        '<div class="bold-text small-text">' + safeText(meal.portion) + '</div><div class="small-text light-text">' + safeText(meal.food) + "</div></div>";
    }).join("");
  document.getElementById("allergies").textContent = pet.allergies || "None known";
  document.getElementById("water-and-treats").textContent = pet.waterAndTreats || "Fresh water always";

  /* Exercise */
  document.getElementById("exercise-list").innerHTML = pet.exercise.length === 0
    ? '<p class="small-text light-text">No exercise plan yet.</p>'
    : pet.exercise.map(function (activity) {
      return '<div class="detail-row" style="align-items: center;"><span style="width: 70px; color: var(--text-main);">' + safeText(activity.time) + '</span>' +
        '<span style="flex: 1; text-align: left; color: var(--text-main); font-weight: 600;">' + safeText(activity.activity) + '<br><span class="small-text light-text" style="font-weight: 400;">' + safeText(activity.description) + "</span></span>" +
        '<span class="badge badge-blue">' + safeText(activity.length) + "</span></div>";
    }).join("");

  /* About */
  document.getElementById("about-title").textContent = "About " + pet.name;
  document.getElementById("about-facts").innerHTML = [
    ["Microchip", pet.microchip], ["Arrived", formatDate(pet.arrived)], ["Spayed / neutered", pet.spayedOrNeutered],
    ["Weight", pet.weight], ["Kennel", pet.kennel], ["Assigned to", pet.assignedTo]
  ].map(function (fact) { return '<div class="detail-row small-text"><span>' + fact[0] + "</span><span>" + safeText(fact[1]) + "</span></div>"; }).join("");

  /* Next vaccination */
  const nextVaccine = pet.vaccinations.slice().sort(function (first, second) { return first.nextDue.localeCompare(second.nextDue); })[0];
  document.getElementById("next-vaccination").innerHTML = nextVaccine
    ? "<h3>Next vaccination<br>" + safeText(nextVaccine.name) + '</h3><p class="small-text light-text">Due ' + formatDate(nextVaccine.nextDue) + " · " + describeDaysLeft(nextVaccine.nextDue) + '</p><a class="small-text bold-text" href="staff-vaccinations.html">Open vaccination records</a>'
    : '<h3>No vaccinations yet</h3><a class="small-text bold-text" href="staff-vaccinations.html">Add a record</a>';

  /* Staff notes */
  document.getElementById("staff-notes").textContent = pet.staffNotes || "No notes yet.";
  document.getElementById("edit-notes-button").onclick = function () {
    const modal = openModal("<h3>Staff notes for " + safeText(pet.name) + '</h3><textarea id="notes-text" style="min-height: 120px;">' + safeText(pet.staffNotes) + '</textarea><div class="modal-buttons"><button class="button button-white" data-close-modal>Cancel</button><button class="button" id="save-notes-button">Save notes</button></div>');
    modal.querySelector("#save-notes-button").addEventListener("click", function () {
      const freshDatabase = loadDatabase();
      findPetById(freshDatabase, pet.id).staffNotes = modal.querySelector("#notes-text").value.trim();
      saveDatabase(freshDatabase);
      closeModal();
      showPetDetails();
    });
  };
}

function describeDaysLeft(dateText) {
  const daysLeft = countDaysBetween(getTodayText(), dateText);
  if (daysLeft < 0) { return Math.abs(daysLeft) + " days overdue"; }
  if (daysLeft === 0) { return "due today"; }
  return "in " + daysLeft + " days";
}
