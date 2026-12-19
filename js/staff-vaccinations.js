/* STAFF VACCINATIONS PAGE */

const signedInUser = showStaffLayout("vaccinations");
if (signedInUser) {
  document.getElementById("record-given").value = getTodayText();
  document.getElementById("add-record-form").addEventListener("submit", addRecord);
  showVaccinations();
}

function showVaccinations() {
  const database = loadDatabase();
  const shelterPets = getPetsForShelter(database, signedInUser.shelterId);
  const allRecords = getVaccinationsForShelter(database, signedInUser.shelterId);

  /* Only the newest record of each vaccine for each pet counts for the numbers */
  const newestRecords = {};
  allRecords.forEach(function (record) {
    const key = record.pet.id + "|" + record.vaccine.name;
    if (!newestRecords[key] || newestRecords[key].vaccine.nextDue < record.vaccine.nextDue) { newestRecords[key] = record; }
  });
  const currentRecords = Object.keys(newestRecords).map(function (key) { return newestRecords[key]; });

  const overdue = currentRecords.filter(function (record) { return record.status === "Overdue"; });
  const dueSoon = currentRecords.filter(function (record) { return record.status === "Due soon"; });
  const petsWithProblems = {};
  overdue.forEach(function (record) { petsWithProblems[record.pet.id] = true; });
  const upToDatePercent = shelterPets.length === 0 ? 100 : Math.round(((shelterPets.length - Object.keys(petsWithProblems).length) / shelterPets.length) * 100);

  document.getElementById("overdue-count").textContent = overdue.length;
  document.getElementById("due-soon-count").textContent = dueSoon.length;
  document.getElementById("up-to-date-percent").textContent = upToDatePercent + "%";
  document.getElementById("shelter-pet-count").textContent = shelterPets.length + " pets";

  /* Upcoming: overdue and due soon first */
  const upcoming = currentRecords.slice().sort(function (first, second) { return first.vaccine.nextDue.localeCompare(second.vaccine.nextDue); }).slice(0, 5);
  document.getElementById("upcoming-list").innerHTML = upcoming.map(function (record) {
    const daysLeft = countDaysBetween(getTodayText(), record.vaccine.nextDue);
    let whenText = formatDate(record.vaccine.nextDue);
    if (daysLeft < 0) { whenText = Math.abs(daysLeft) + " days overdue"; }
    if (daysLeft === 0) { whenText = "Due today"; }
    return '<div class="detail-row" style="align-items: center;"><span><strong style="color: var(--text-main);">' + safeText(record.pet.name) + "</strong> · " + safeText(record.vaccine.name) + "</span>" +
      '<span class="row">' + createBadge(record.status === "Up to date" ? "Up to date" : record.status) + '<span class="small-text">' + whenText + "</span>" +
      '<button class="button button-small button-white" data-renew-pet="' + record.pet.id + '" data-renew-vaccine="' + safeText(record.vaccine.name) + '">Mark given today</button></span></div>';
  }).join("") || '<p class="small-text light-text">Nothing coming up.</p>';

  /* History table: every record */
  const history = allRecords.slice().sort(function (first, second) { return second.vaccine.given.localeCompare(first.vaccine.given); });
  document.getElementById("history-rows").innerHTML = history.map(function (record) {
    return "<tr><td><strong>" + safeText(record.pet.name) + "</strong></td><td>" + safeText(record.vaccine.name) + "</td>" +
      "<td>" + formatDate(record.vaccine.given) + "</td><td>" + formatDate(record.vaccine.nextDue) + "</td><td>" + safeText(record.vaccine.by) + "</td>" +
      "<td>" + createBadge(record.status) + "</td>" +
      '<td><button class="icon-button" data-delete-pet="' + record.pet.id + '" data-delete-index="' + record.index + '" title="Delete" aria-label="Delete">' + getIcon("trash", "icon-small") + "</button></td></tr>";
  }).join("");

  /* Boarding pets (owner proof) */
  document.getElementById("boarding-pet-count").textContent = new Set(database.boardingVaccinations.map(function (record) { return record.petName; })).size + " pets";
  document.getElementById("boarding-rows").innerHTML = database.boardingVaccinations.map(function (record) {
    return "<tr><td><strong>" + safeText(record.petName) + '</strong><div class="person-email">Owner: ' + safeText(record.owner) + "</div></td><td>" + safeText(record.proof) + "</td>" +
      "<td>" + safeText(record.vaccine) + "</td><td>" + formatDate(record.given) + "</td><td>" + formatDate(record.validUntil) + "</td><td>" + createBadge(getVaccinationStatus(record.validUntil)) + "</td></tr>";
  }).join("");

  /* Pet choices in the add form */
  document.getElementById("record-pet").innerHTML = shelterPets.map(function (pet) {
    return '<option value="' + pet.id + '">' + safeText(pet.name) + "</option>";
  }).join("");

  /* Buttons */
  document.querySelectorAll("[data-renew-pet]").forEach(function (button) {
    button.addEventListener("click", function () {
      const freshDatabase = loadDatabase();
      const pet = findPetById(freshDatabase, button.dataset.renewPet);
      const nextYear = new Date();
      nextYear.setFullYear(nextYear.getFullYear() + 1);
      pet.vaccinations.push({ name: button.dataset.renewVaccine, given: getTodayText(), nextDue: writeDate(nextYear), by: signedInUser.firstName + " " + signedInUser.lastName[0] + "." });
      saveDatabase(freshDatabase);
      showToast(button.dataset.renewVaccine + " recorded for " + pet.name + ".");
      showVaccinations();
    });
  });
  document.querySelectorAll("[data-delete-pet]").forEach(function (button) {
    button.addEventListener("click", function () {
      askToConfirm("Delete this record?", "This vaccination record will be removed.", "Delete", function () {
        const freshDatabase = loadDatabase();
        findPetById(freshDatabase, button.dataset.deletePet).vaccinations.splice(Number(button.dataset.deleteIndex), 1);
        saveDatabase(freshDatabase);
        showVaccinations();
      });
    });
  });
}

function addRecord(event) {
  event.preventDefault();
  const given = document.getElementById("record-given").value;
  const nextDue = document.getElementById("record-next-due").value;
  if (nextDue <= given) { showToast("The next due date must be after the date given."); return; }
  const freshDatabase = loadDatabase();
  const pet = findPetById(freshDatabase, document.getElementById("record-pet").value);
  pet.vaccinations.push({
    name: document.getElementById("record-vaccine").value.trim(),
    given: given, nextDue: nextDue,
    by: document.getElementById("record-by").value.trim() || signedInUser.firstName
  });
  saveDatabase(freshDatabase);
  document.getElementById("record-vaccine").value = "";
  document.getElementById("record-next-due").value = "";
  showToast("Vaccination record saved for " + pet.name + ".");
  showVaccinations();
}
