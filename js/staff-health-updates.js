/* STAFF HEALTH UPDATES PAGE - post updates for pets that are boarding */

const signedInUser = showStaffLayout("health-updates");
let chosenBoardingId = getPageParameter("booking");
let newUpdatePhotos = [];

if (signedInUser) {
  showPage();
}

function showPage() {
  const database = loadDatabase();
  const todayText = getTodayText();
  const shelterBoardings = database.boardings.filter(function (boarding) { return boarding.shelterId === signedInUser.shelterId; });
  const staying = shelterBoardings.filter(function (boarding) { return boarding.status === "Currently Boarding"; });
  const arriving = shelterBoardings.filter(function (boarding) { return boarding.status === "Approved"; });

  if (!chosenBoardingId || !findBoardingById(database, chosenBoardingId)) {
    chosenBoardingId = staying[0] ? staying[0].id : arriving[0] ? arriving[0].id : null;
  }

  function createListItem(boarding, buttonText) {
    const selected = boarding.id === chosenBoardingId ? " selected" : "";
    return '<button class="option-button' + selected + '" data-boarding-id="' + boarding.id + '" style="margin-top: 8px;">' +
      '<span class="avatar" style="width: 34px; height: 34px;">' + getInitials(boarding.petName) + "</span>" +
      '<span style="flex: 1;"><strong>' + safeText(boarding.petName) + '</strong><br><span class="small-text light-text" style="font-weight: 400;">until ' + formatShortDate(boarding.pickUp) + "</span></span>" +
      (buttonText ? '<span class="badge badge-blue">' + buttonText + "</span>" : "") + "</button>";
  }
  document.getElementById("boarding-list").innerHTML = staying.length === 0 ? '<p class="small-text light-text">No pets boarding right now.</p>' : staying.map(function (boarding) { return createListItem(boarding, ""); }).join("");
  document.getElementById("arriving-list").innerHTML = arriving.length === 0 ? '<p class="small-text light-text">No arrivals booked.</p>' : arriving.map(function (boarding) { return createListItem(boarding, formatShortDate(boarding.dropOff)); }).join("");
  document.querySelectorAll("[data-boarding-id]").forEach(function (button) {
    button.addEventListener("click", function () {
      chosenBoardingId = button.dataset.boardingId;
      newUpdatePhotos = [];
      showPage();
    });
  });

  const updateArea = document.getElementById("update-area");
  const boarding = findBoardingById(database, chosenBoardingId);
  if (!boarding) {
    updateArea.innerHTML = '<div class="empty-message">Choose a boarding pet on the left.</div>';
    return;
  }

  /* Check-in / check-out bar */
  let stayBar;
  if (boarding.status === "Approved") {
    stayBar = '<div class="message-bar message-blue row-between"><span>' + safeText(boarding.petName) + " arrives " + formatDayAndDate(boarding.dropOff) + " at " + safeText(boarding.dropOffTime) + ".</span>" +
      '<button class="button button-small" id="check-in-button">Check in ' + safeText(boarding.petName) + "</button></div>";
  } else {
    const dayNumber = Math.max(1, countDaysBetween(boarding.dropOff, todayText) + 1);
    const totalDays = countDaysBetween(boarding.dropOff, boarding.pickUp);
    stayBar = '<div class="message-bar message-green row-between"><span>Day ' + Math.min(dayNumber, totalDays) + " of " + totalDays + " · Owner: " + safeText(boarding.ownerName) + " · " + safeText(boarding.emergencyPhone) + "</span>" +
      '<button class="button button-small button-white" id="check-out-button">Check out (picked up)</button></div>';
  }

  /* New update form */
  const formHtml =
    '<div class="card"><h3>New update for ' + safeText(boarding.petName) + "</h3>" +
    '<span class="field-label" style="margin-top: 14px;">Update type</span><div class="chip-list" id="type-options"><button class="chip selected">Daily check-in</button><button class="chip">Health concern</button><button class="chip">Vet visit</button><button class="chip">Medication given</button></div>' +
    '<div class="grid-two" style="margin-top: 14px;"><div><span class="field-label">Mood</span><div class="chip-list" id="mood-options"><button class="chip selected">Happy</button><button class="chip">Calm</button><button class="chip">Anxious</button></div></div>' +
    '<div><span class="field-label">Appetite</span><div class="chip-list" id="appetite-options"><button class="chip selected">Good</button><button class="chip">Reduced</button><button class="chip">Poor</button></div></div></div>' +
    '<div class="field" style="margin-top: 14px;"><label for="health-note">Health note for the owner</label><textarea id="health-note" placeholder="How is ' + safeText(boarding.petName) + ' today?"></textarea></div>' +
    '<div class="grid-two"><div class="field"><label for="weight">Weight (kg)</label><input type="number" step="0.1" id="weight"></div><div class="field"><label for="temperature">Temperature (°C)</label><input type="number" step="0.1" id="temperature"></div></div>' +
    '<span class="field-label">Photos</span><label class="photo-drop" for="update-photo-input"><strong>Drop photos here</strong><div class="small-text light-text">JPG or PNG, up to 5 MB each</div></label>' +
    '<input type="file" id="update-photo-input" accept="image/*" class="hidden"><div class="photo-preview-row" id="update-photo-preview"></div>' +
    '<div class="row" style="justify-content: flex-end; margin-top: 16px;"><button class="button button-white" id="save-draft-button">Save draft</button><button class="button" id="post-update-button">Post update</button></div></div>';

  /* Timeline of earlier updates */
  const totalDays = countDaysBetween(boarding.dropOff, boarding.pickUp);
  const dayNumber = Math.min(totalDays, Math.max(1, countDaysBetween(boarding.dropOff, todayText) + 1));
  const timelineHtml =
    '<div class="card"><h3 style="margin: 0;">' + safeText(boarding.petName) + "'s stay so far</h3>" +
    '<p class="small-text light-text">Day ' + dayNumber + " of " + totalDays + " · Owner: " + safeText(boarding.ownerName) + "</p>" +
    (boarding.healthUpdates.length === 0 ? '<p class="small-text light-text">No updates posted yet.</p>' :
      boarding.healthUpdates.map(function (update) {
        return '<div style="border-left: 3px solid var(--blue-border); padding: 4px 0 4px 16px; margin-top: 16px;">' +
          '<div class="small-text light-text">' + formatShortDate(update.date) + ", " + safeText(update.time) + "</div>" +
          '<strong class="small-text">' + safeText(update.type) + "</strong>" +
          '<p class="small-text" style="margin: 4px 0;">' + safeText(update.note) + "</p>" +
          '<div class="small-text light-text">Mood: ' + createBadge(update.mood) + " · Appetite: " + createBadge(update.appetite) + " · By " + safeText(update.by) + "</div></div>";
      }).join("")) + "</div>";

  /* Messages from the owner */
  const messagesHtml = (boarding.messages || []).length === 0 ? "" :
    '<div class="card card-pink"><h4>Messages from the owner</h4>' + boarding.messages.map(function (message) {
      return '<p class="small-text"><strong>' + safeText(message.from) + "</strong> · " + formatShortDate(message.date) + "<br>" + safeText(message.text) + "</p>";
    }).join("") + "</div>";

  updateArea.innerHTML = stayBar + messagesHtml + (boarding.status === "Currently Boarding" ? formHtml : "") + timelineHtml;

  /* Buttons */
  const checkInButton = document.getElementById("check-in-button");
  if (checkInButton) {
    checkInButton.addEventListener("click", function () {
      const freshDatabase = loadDatabase();
      const freshBoarding = findBoardingById(freshDatabase, boarding.id);
      freshBoarding.status = "Currently Boarding";
      freshBoarding.careLog.unshift({ date: todayText, time: new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }), title: "Checked in", type: "Exercise", description: boarding.petName + " arrived and settled in.", by: signedInUser.firstName + " " + signedInUser.lastName[0] + "." });
      saveDatabase(freshDatabase);
      showToast(boarding.petName + " is checked in.");
      showPage();
    });
  }
  const checkOutButton = document.getElementById("check-out-button");
  if (checkOutButton) {
    checkOutButton.addEventListener("click", function () {
      askToConfirm("Check out " + boarding.petName + "?", "The stay will be marked as completed.", "Check out", function () {
        const freshDatabase = loadDatabase();
        findBoardingById(freshDatabase, boarding.id).status = "Completed";
        saveDatabase(freshDatabase);
        chosenBoardingId = null;
        showToast(boarding.petName + " went home. Stay completed.");
        showPage();
      });
    });
  }
  if (boarding.status !== "Currently Boarding") { return; }

  ["type-options", "mood-options", "appetite-options"].forEach(function (groupId) {
    makeChipsSelectable(document.getElementById(groupId), true);
  });

  /* Load a saved draft */
  const draftName = "pawberryHealthDraft-" + boarding.id;
  const draftText = localStorage.getItem(draftName);
  if (draftText) {
    const draft = JSON.parse(draftText);
    document.getElementById("health-note").value = draft.note;
    document.getElementById("weight").value = draft.weight;
    document.getElementById("temperature").value = draft.temperature;
    setSelectedChipValues(document.getElementById("type-options"), [draft.type]);
    setSelectedChipValues(document.getElementById("mood-options"), [draft.mood]);
    setSelectedChipValues(document.getElementById("appetite-options"), [draft.appetite]);
  }

  function readUpdateForm() {
    return {
      date: todayText,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      type: getSelectedChipValues(document.getElementById("type-options"))[0],
      mood: getSelectedChipValues(document.getElementById("mood-options"))[0],
      appetite: getSelectedChipValues(document.getElementById("appetite-options"))[0],
      note: document.getElementById("health-note").value.trim(),
      weight: document.getElementById("weight").value,
      temperature: document.getElementById("temperature").value,
      by: signedInUser.firstName + " " + signedInUser.lastName[0] + "."
    };
  }

  function showUpdatePhotos() {
    document.getElementById("update-photo-preview").innerHTML = newUpdatePhotos.map(function (photo) { return '<img src="' + photo + '" alt="">'; }).join("");
  }
  showUpdatePhotos();
  document.getElementById("update-photo-input").addEventListener("change", function (event) {
    if (event.target.files[0]) {
      readPictureFile(event.target.files[0], function (pictureText) {
        newUpdatePhotos.push(pictureText);
        showUpdatePhotos();
      });
    }
  });

  document.getElementById("save-draft-button").addEventListener("click", function () {
    localStorage.setItem(draftName, JSON.stringify(readUpdateForm()));
    showToast("Draft saved.");
  });

  document.getElementById("post-update-button").addEventListener("click", function () {
    const update = readUpdateForm();
    if (update.note === "") { showToast("Please write a short note for the owner."); return; }
    const freshDatabase = loadDatabase();
    const freshBoarding = findBoardingById(freshDatabase, boarding.id);
    freshBoarding.healthUpdates.unshift(update);
    newUpdatePhotos.forEach(function (photo) {
      freshBoarding.photos.unshift({ picture: photo, caption: update.type + " · " + update.mood, time: update.time + " · " + update.by });
    });
    try {
      saveDatabase(freshDatabase);
    } catch (error) {
      showToast("The photos are too big to save. Please try a smaller photo.");
      return;
    }
    localStorage.removeItem(draftName);
    newUpdatePhotos = [];
    showToast("Update posted. " + boarding.ownerName + " can see it now.");
    showPage();
  });
}
