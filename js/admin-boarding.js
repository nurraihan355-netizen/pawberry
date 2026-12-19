/* ADMIN BOARDING OVERVIEW PAGE
   Shows every boarding stay on the platform, with filters and a details window. */

const signedInUser = showAdminLayout("boarding");

if (signedInUser) {
  document.getElementById("date-pill").innerHTML = createDatePillHtml();
  const database = loadDatabase();
  let shelterOptions = "<option value=\"All\">All shelters</option>";
  database.shelters.forEach(function (shelter) { shelterOptions += '<option value="' + shelter.id + '">' + safeText(shelter.name) + "</option>"; });
  document.getElementById("shelter-filter").innerHTML = shelterOptions;
  document.getElementById("shelter-filter").addEventListener("change", showBoardings);
  document.getElementById("status-filter").addEventListener("change", showBoardings);
  showBoardings();
}

function showBoardings() {
  const database = loadDatabase();
  const boardings = database.boardings;

  // The three numbers at the top
  const activeStays = boardings.filter(function (boarding) { return boarding.status === "Currently Boarding"; });
  const activeShelterIds = [];
  activeStays.forEach(function (boarding) { if (activeShelterIds.indexOf(boarding.shelterId) === -1) { activeShelterIds.push(boarding.shelterId); } });
  const pendingStays = boardings.filter(function (boarding) { return boarding.status === "Pending"; });
  const weekFromToday = new Date();
  weekFromToday.setDate(weekFromToday.getDate() + 7);
  const arrivingSoon = pendingStays.filter(function (boarding) { return boarding.dropOff <= writeDate(weekFromToday); }).length;
  document.getElementById("active-count").textContent = activeStays.length;
  document.getElementById("active-shelters").textContent = "Across " + activeShelterIds.length + " shelter" + (activeShelterIds.length === 1 ? "" : "s");
  document.getElementById("pending-count").textContent = pendingStays.length;
  document.getElementById("arriving-text").textContent = arrivingSoon + " arriving within 7 days";
  document.getElementById("completed-count").textContent = boardings.filter(function (boarding) { return boarding.status === "Completed"; }).length;

  // The table
  const shelterChoice = document.getElementById("shelter-filter").value;
  const statusChoice = document.getElementById("status-filter").value;
  const shownBoardings = boardings.filter(function (boarding) {
    return (shelterChoice === "All" || boarding.shelterId === shelterChoice) && (statusChoice === "All statuses" || boarding.status === statusChoice);
  });
  document.getElementById("found-count").textContent = shownBoardings.length + " stays";
  document.getElementById("boarding-rows").innerHTML = shownBoardings.length === 0 ? '<tr><td colspan="8" class="light-text">No boarding stays match these filters.</td></tr>' :
    shownBoardings.map(function (boarding) {
      const shelter = findShelterById(database, boarding.shelterId);
      return "<tr><td style=\"white-space: nowrap;\"><strong>" + boarding.id + "</strong></td><td>" + safeText(boarding.petName) + "</td><td>" + safeText(boarding.ownerName) + "</td>" +
        "<td>" + safeText(shelter ? shelter.name : "—") + '</td><td class="small-text">' + formatShortDate(boarding.dropOff) + " – " + formatShortDate(boarding.pickUp) + "</td>" +
        '<td class="small-text light-text">' + safeText(boarding.notes || boarding.feeding || "—") + "</td><td>" + createBadge(boarding.status) + "</td>" +
        '<td><button class="button button-small button-white" data-view="' + boarding.id + '">View</button></td></tr>';
    }).join("");
  document.querySelectorAll("[data-view]").forEach(function (button) {
    button.addEventListener("click", function () { showBoardingDetails(button.dataset.view); });
  });
}

function showBoardingDetails(boardingId) {
  const database = loadDatabase();
  const boarding = findBoardingById(database, boardingId);
  const shelter = findShelterById(database, boarding.shelterId);
  const nights = countDaysBetween(boarding.dropOff, boarding.pickUp);
  const price = database.settings.boardingPricePerNight;

  // A simple status timeline
  const steps = ["Pending", "Approved", "Currently Boarding", "Completed"];
  const currentStep = steps.indexOf(boarding.status);
  let timelineHtml = "";
  if (boarding.status === "Rejected") {
    timelineHtml = '<div class="message-bar message-red small-text">This request was rejected.</div>';
  } else {
    timelineHtml = '<div class="row wrap" style="margin: 10px 0;">' + steps.map(function (step, index) {
      return '<span class="chip' + (index <= currentStep ? " selected" : "") + '" style="cursor: default;">' + step + "</span>";
    }).join("") + "</div>";
  }

  const isPending = boarding.status === "Pending";
  const modal = openModal(
    '<div class="eyebrow">Boarding request ' + boarding.id + '</div><div class="row-between"><h3 style="margin: 0;">' + safeText(boarding.petName) + " · " + safeText(boarding.ownerName) + "</h3>" + createBadge(boarding.status) + "</div>" +
    timelineHtml +
    '<div class="detail-row small-text"><span>Shelter</span><span>' + safeText(shelter ? shelter.name : "—") + "</span></div>" +
    '<div class="detail-row small-text"><span>Drop-off</span><span>' + formatDate(boarding.dropOff) + " · " + safeText(boarding.dropOffTime) + "</span></div>" +
    '<div class="detail-row small-text"><span>Pick-up</span><span>' + formatDate(boarding.pickUp) + " · " + safeText(boarding.pickUpTime) + "</span></div>" +
    '<div class="detail-row small-text"><span>Length of stay</span><span>' + nights + " nights · $" + (nights * price) + "</span></div>" +
    '<div class="detail-row small-text"><span>Feeding</span><span>' + safeText(boarding.feeding || "—") + "</span></div>" +
    '<div class="detail-row small-text"><span>Medication</span><span>' + safeText(boarding.medication || "None") + "</span></div>" +
    '<div class="detail-row small-text"><span>Care notes</span><span>' + safeText(boarding.notes || "—") + "</span></div>" +
    '<div class="detail-row small-text"><span>Emergency contact</span><span>' + safeText(boarding.emergencyContact) + " · " + safeText(boarding.emergencyPhone) + "</span></div>" +
    '<div class="detail-row small-text"><span>Care log entries</span><span>' + boarding.careLog.length + " · Health updates: " + boarding.healthUpdates.length + "</span></div>" +
    '<div class="modal-buttons"><button class="button button-white" data-close-modal>Close</button>' +
    (isPending ? '<button class="button button-red" id="reject-button">Reject</button><button class="button button-green" id="approve-button">Approve</button>' : "") + "</div>"
  );

  if (isPending) {
    modal.querySelector("#approve-button").addEventListener("click", function () { changeBoardingStatus(boardingId, "Approved"); });
    modal.querySelector("#reject-button").addEventListener("click", function () { changeBoardingStatus(boardingId, "Rejected"); });
  }
}

function changeBoardingStatus(boardingId, newStatus) {
  const database = loadDatabase();
  const boarding = findBoardingById(database, boardingId);
  boarding.status = newStatus;
  database.activities.unshift({ title: "Boarding " + newStatus.toLowerCase(), message: boarding.petName + "’s boarding request (" + boarding.id + ") was " + newStatus.toLowerCase() + ".", time: "Just now" });
  saveDatabase(database);
  closeModal();
  showBoardings();
  showToast(boarding.petName + "’s stay was " + newStatus.toLowerCase() + ".");
}
