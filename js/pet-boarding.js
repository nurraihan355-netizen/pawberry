/* PET BOARDING PAGE - book a stay at the shelter for an adopted pet */

const signedInUser = requireSignedInUser("adopter");
if (signedInUser) {
  showPublicHeader("pet-boarding");
  showSmallFooter();
  startBoardingPage();
}

function startBoardingPage() {
  const database = loadDatabase();
  const pricePerNight = database.settings.boardingPricePerNight;
  const myPets = database.pets.filter(function (pet) { return pet.ownerUserId === signedInUser.id; });

  document.getElementById("included-list").innerHTML = [
    ["food", "Meals and medication, logged daily"], ["activity", "Walks, playtime and enrichment"],
    ["camera", "Photo and health updates"], ["shield", "Staff and a vet on call 24/7"]
  ].map(function (item) { return '<div class="row">' + getIcon(item[0]) + item[1] + "</div>"; }).join("");

  if (myPets.length === 0) {
    document.getElementById("boarding-form").innerHTML =
      '<div class="card"><h3>No adopted pets yet</h3><p class="light-text">Boarding is for pets adopted through Pawberry. Once you adopt, you can book a stay here.</p><a class="button" href="find-a-pet.html">Find a pet</a></div>';
    return;
  }

  /* ----- Step 1: choose the pet ----- */
  let chosenPet = findPetById(database, getPageParameter("pet")) || myPets[0];
  if (chosenPet.ownerUserId !== signedInUser.id) { chosenPet = myPets[0]; }

  function showPetChoices() {
    document.getElementById("pet-choices").innerHTML = myPets.map(function (pet) {
      const selected = pet.id === chosenPet.id;
      return '<button type="button" class="option-button' + (selected ? " selected" : "") + '" data-pet-id="' + pet.id + '" style="width: 270px; padding: 10px;">' +
        '<span style="width: 50px; height: 50px; border-radius: 8px; overflow: hidden; display: inline-block;">' + createPetPictureHtml(pet, "width:100%;height:100%;object-fit:cover;") + "</span>" +
        '<span style="flex: 1;"><strong>' + safeText(pet.name) + '</strong><br><span class="small-text light-text" style="font-weight: 400;">' + safeText(pet.breed) + " · adopted " + formatDate(pet.adoptedDate).slice(3) + "</span></span>" +
        (selected ? '<span class="avatar avatar-dark" style="width: 22px; height: 22px;">' + getIcon("check", "icon-small") + "</span>" : "") + "</button>";
    }).join("");
    document.querySelectorAll("#pet-choices .option-button").forEach(function (button) {
      button.addEventListener("click", function () {
        chosenPet = findPetById(database, button.dataset.petId);
        showPetChoices();
        updateSummary();
      });
    });
    document.getElementById("page-title").textContent = "Going away? " + chosenPet.name + " can stay with friends.";
    document.getElementById("vet-consent-text").textContent = "It’s okay for the shelter vet to treat " + chosenPet.name + " in an emergency.";
    document.getElementById("summary-picture").innerHTML = createPetPictureHtml(chosenPet, "width:100%;height:100%;object-fit:cover;");
  }

  /* ----- Step 2: calendar ----- */
  const today = new Date();
  let shownMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  let dropOffDate = null;   // text like "2026-12-20"
  let pickUpDate = null;

  document.getElementById("previous-month-button").innerHTML = getIcon("chevronLeft");
  document.getElementById("next-month-button").innerHTML = getIcon("chevronRight");
  document.getElementById("previous-month-button").addEventListener("click", function () {
    shownMonth = new Date(shownMonth.getFullYear(), shownMonth.getMonth() - 1, 1);
    showCalendar();
  });
  document.getElementById("next-month-button").addEventListener("click", function () {
    shownMonth = new Date(shownMonth.getFullYear(), shownMonth.getMonth() + 1, 1);
    showCalendar();
  });

  function showCalendar() {
    document.getElementById("month-title").textContent = longMonthNames[shownMonth.getMonth()] + " " + shownMonth.getFullYear();
    const dayNames = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
    let html = dayNames.map(function (dayName) { return '<div class="day-name">' + dayName + "</div>"; }).join("");
    // Empty boxes before the 1st (weeks start on Monday)
    const firstWeekday = (shownMonth.getDay() + 6) % 7;
    for (let empty = 0; empty < firstWeekday; empty++) { html += "<div></div>"; }
    const daysInMonth = new Date(shownMonth.getFullYear(), shownMonth.getMonth() + 1, 0).getDate();
    const todayText = writeDate(today);
    for (let dayNumber = 1; dayNumber <= daysInMonth; dayNumber++) {
      const dateText = writeDate(new Date(shownMonth.getFullYear(), shownMonth.getMonth(), dayNumber));
      let className = "";
      if (dateText === dropOffDate || dateText === pickUpDate) { className = "range-end"; }
      else if (dropOffDate && pickUpDate && dateText > dropOffDate && dateText < pickUpDate) { className = "in-range"; }
      const disabled = dateText < todayText ? " disabled" : "";
      html += '<button type="button" class="' + className + '" data-date="' + dateText + '"' + disabled + ">" + dayNumber + "</button>";
    }
    document.getElementById("calendar-grid").innerHTML = html;
    document.querySelectorAll("#calendar-grid button[data-date]").forEach(function (dayButton) {
      dayButton.addEventListener("click", function () { chooseDate(dayButton.dataset.date); });
    });
  }

  // First click = drop-off, second click = pick-up. A third click starts again.
  function chooseDate(dateText) {
    if (dropOffDate === null || pickUpDate !== null || dateText <= dropOffDate) {
      dropOffDate = dateText;
      pickUpDate = null;
    } else {
      pickUpDate = dateText;
    }
    showCalendar();
    updateSummary();
  }

  /* ----- Step 3: care needs chips ----- */
  makeChipsSelectable(document.getElementById("care-needs"), false);

  /* ----- Summary on the right ----- */
  function countNights() {
    return dropOffDate && pickUpDate ? countDaysBetween(dropOffDate, pickUpDate) : 0;
  }

  function updateSummary() {
    const nights = countNights();
    const dropOffTime = document.getElementById("drop-off-time").value;
    const pickUpTime = document.getElementById("pick-up-time").value;
    document.getElementById("summary-pet").textContent = chosenPet.name;
    document.getElementById("drop-off-date-text").value = dropOffDate ? formatDayAndDate(dropOffDate) + " " + readDate(dropOffDate).getFullYear() : "Choose a day";
    document.getElementById("pick-up-date-text").value = pickUpDate ? formatDayAndDate(pickUpDate) + " " + readDate(pickUpDate).getFullYear() : "Choose a day";
    document.getElementById("summary-drop-off").textContent = dropOffDate ? formatDayAndDate(dropOffDate) + " · " + dropOffTime : "—";
    document.getElementById("summary-pick-up").textContent = pickUpDate ? formatDayAndDate(pickUpDate) + " · " + pickUpTime : "—";
    document.getElementById("summary-nights-label").textContent = nights + (nights === 1 ? " night" : " nights") + " × $" + pricePerNight;
    document.getElementById("summary-nights-price").textContent = "$" + (nights * pricePerNight);
    document.getElementById("summary-total").textContent = "$" + (nights * pricePerNight);

    // Check how many pets are already boarding at the shelter during these dates
    const spaceMessage = document.getElementById("space-message");
    if (nights === 0) {
      spaceMessage.className = "message-bar message-blue small-text";
      spaceMessage.textContent = "Choose your drop-off and pick-up days on the calendar.";
      return;
    }
    const shelter = findShelterById(database, chosenPet.shelterId);
    const overlappingStays = database.boardings.filter(function (boarding) {
      return boarding.shelterId === chosenPet.shelterId && ["Approved", "Currently Boarding"].indexOf(boarding.status) !== -1 &&
        boarding.dropOff < pickUpDate && boarding.pickUp > dropOffDate;
    }).length;
    const boardingSpaces = Math.max(5, Math.round(shelter.capacity / 5));
    if (overlappingStays < boardingSpaces) {
      spaceMessage.className = "message-bar message-green small-text";
      spaceMessage.innerHTML = getIcon("check", "icon-small") + " Space available for all " + nights + " nights";
    } else {
      spaceMessage.className = "message-bar message-yellow small-text";
      spaceMessage.textContent = "The shelter is nearly full on these dates. You can still send a request.";
    }
  }
  document.getElementById("drop-off-time").addEventListener("change", updateSummary);
  document.getElementById("pick-up-time").addEventListener("change", updateSummary);

  /* Fill the emergency contact from the account */
  document.getElementById("emergency-phone").value = signedInUser.phone || "";

  showPetChoices();
  showCalendar();
  updateSummary();

  /* ----- Send the request ----- */
  document.getElementById("boarding-form").addEventListener("submit", function (event) {
    event.preventDefault();
    const errorBox = document.getElementById("error-message");
    if (countNights() < 1) {
      errorBox.textContent = "Please choose a drop-off and a pick-up day on the calendar.";
      errorBox.classList.remove("hidden");
      return;
    }
    const freshDatabase = loadDatabase();
    const shelter = findShelterById(freshDatabase, chosenPet.shelterId);
    const newBooking = {
      id: createNextId(freshDatabase.boardings, "BR"),
      petId: chosenPet.id, petName: chosenPet.name,
      ownerUserId: signedInUser.id, ownerName: getFullName(signedInUser),
      shelterId: chosenPet.shelterId,
      dropOff: dropOffDate, dropOffTime: document.getElementById("drop-off-time").value,
      pickUp: pickUpDate, pickUpTime: document.getElementById("pick-up-time").value,
      feeding: document.getElementById("feeding").value.trim(),
      medication: document.getElementById("medication").value.trim(),
      careNeeds: getSelectedChipValues(document.getElementById("care-needs")),
      notes: document.getElementById("notes").value.trim(),
      emergencyContact: document.getElementById("emergency-contact").value.trim(),
      emergencyPhone: document.getElementById("emergency-phone").value.trim(),
      vetConsent: document.getElementById("vet-consent").checked,
      dailyPhoto: document.getElementById("daily-photo").checked,
      status: "Pending", submittedDate: getTodayText(),
      careLog: [], healthUpdates: [], photos: []
    };
    freshDatabase.boardings.unshift(newBooking);
    freshDatabase.notifications.unshift({ id: "note-" + Date.now(), title: "Boarding request needs review", message: chosenPet.name + "’s stay at " + shelter.name + " (" + newBooking.id + ") is waiting for a decision.", time: "Just now", read: false });
    freshDatabase.activities.unshift({ title: "Boarding request", message: chosenPet.name + "’s boarding request is awaiting review.", time: "Just now" });
    saveDatabase(freshDatabase);
    window.location.href = "boarding-updates.html?booking=" + newBooking.id + "&new=yes";
  });
}
