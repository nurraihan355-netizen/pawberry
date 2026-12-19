/* BOARDING UPDATES PAGE - the owner follows their pet's stay at the shelter */

const signedInUser = requireSignedInUser("adopter");
if (signedInUser) {
  showPublicHeader("pet-boarding");
  showSmallFooter();
  showBoardingUpdates();
}

function showBoardingUpdates() {
  const database = loadDatabase();
  let booking = findBoardingById(database, getPageParameter("booking"));
  if (!booking) {
    // No booking in the address: use the adopter's newest one.
    booking = database.boardings.find(function (item) { return item.ownerUserId === signedInUser.id; });
  }
  if (!booking || booking.ownerUserId !== signedInUser.id) {
    document.querySelector(".page-width").innerHTML = '<div class="empty-message" style="margin-top: 30px;">No boarding stays yet. <a href="pet-boarding.html">Book one now</a></div>';
    return;
  }
  const pet = findPetById(database, booking.petId);
  const shelter = findShelterById(database, booking.shelterId);
  const totalNights = countDaysBetween(booking.dropOff, booking.pickUp);
  const todayText = getTodayText();
  let nightsSoFar = countDaysBetween(booking.dropOff, todayText);
  nightsSoFar = Math.max(0, Math.min(totalNights, nightsSoFar));

  /* Top section */
  document.getElementById("pet-picture").innerHTML = pet ? createPetPictureHtml(pet, "width:100%;height:100%;object-fit:cover;") : "";
  document.getElementById("mail-icon").innerHTML = getIcon("mail", "icon-small");
  const isStaying = booking.status === "Currently Boarding" || (booking.status === "Approved" && todayText >= booking.dropOff && todayText <= booking.pickUp);
  let statusBadge = createBadge(booking.status === "Approved" ? "Approved" : booking.status);
  if (isStaying) { statusBadge = '<span class="badge badge-green">Checked in</span><span class="badge badge-blue">Day ' + Math.max(1, nightsSoFar) + " of " + totalNights + "</span>"; }
  document.getElementById("stay-badges").innerHTML = statusBadge;
  const titleVerb = isStaying ? " is staying with " : booking.status === "Completed" ? " stayed with " : booking.status === "Rejected" ? "’s stay was declined by " : " will stay with ";
  document.getElementById("stay-title").textContent = booking.petName + titleVerb + shelter.name;
  document.getElementById("stay-dates").textContent = formatDayAndDate(booking.dropOff) + " → " + formatDayAndDate(booking.pickUp) + " · Pick-up at " + booking.pickUpTime;
  document.getElementById("nights-text").textContent = nightsSoFar + " of " + totalNights + " nights";
  document.getElementById("nights-bar").style.width = (totalNights ? (nightsSoFar / totalNights) * 100 : 0) + "%";

  const topMessage = document.getElementById("top-message");
  if (getPageParameter("new") === "yes") {
    topMessage.innerHTML = '<div class="message-bar message-green">' + getIcon("check") + "Request sent! " + safeText(shelter.name) + " will confirm within 24 hours. Care updates will appear here during the stay.</div>";
  } else if (booking.status === "Pending") {
    topMessage.innerHTML = '<div class="message-bar message-yellow">Your request is waiting for the shelter to confirm.</div>';
  } else if (booking.status === "Rejected") {
    topMessage.innerHTML = '<div class="message-bar message-red">The shelter could not take this booking.' + (booking.staffNote ? " Note: “" + safeText(booking.staffNote) + "”" : "") + "</div>";
  }

  /* Care log with day tabs */
  const logDays = [];
  booking.careLog.forEach(function (entry) {
    if (logDays.indexOf(entry.date) === -1) { logDays.push(entry.date); }
  });
  logDays.sort().reverse();
  let chosenDay = logDays[0];
  const iconForType = { Feeding: "food", Medication: "pill", Exercise: "activity" };
  const badgeForType = { Feeding: "badge-blue", Medication: "badge-pink", Exercise: "badge-green" };

  function showCareLog() {
    const dayTabs = document.getElementById("day-tabs");
    dayTabs.innerHTML = logDays.slice(0, 3).map(function (day, index) {
      const label = index === 0 ? "Latest" : index === 1 ? "Day before" : formatDayAndDate(day).split(" ").slice(0, 2).join(" ");
      return '<button class="chip' + (day === chosenDay ? " selected" : "") + '" data-day="' + day + '">' + label + "</button>";
    }).join("");
    dayTabs.querySelectorAll(".chip").forEach(function (tab) {
      tab.addEventListener("click", function () { chosenDay = tab.dataset.day; showCareLog(); });
    });
    document.getElementById("log-day-text").textContent = chosenDay ? formatDayAndDate(chosenDay) : "";
    const entries = booking.careLog.filter(function (entry) { return entry.date === chosenDay; });
    document.getElementById("care-log-list").innerHTML = entries.length === 0
      ? '<p class="light-text small-text" style="margin-top: 16px;">No care entries yet. The shelter team logs meals, medication and walks here during the stay.</p>'
      : entries.map(function (entry) {
        return '<div class="care-entry"><span class="small-text">' + safeText(entry.time) + '</span><span class="care-entry-icon">' + getIcon(iconForType[entry.type] || "paw") + "</span>" +
          '<div><div class="row"><strong class="small-text">' + safeText(entry.title) + '</strong><span class="badge ' + (badgeForType[entry.type] || "") + '">' + safeText(entry.type) + "</span></div>" +
          '<div class="small-text" style="margin-top: 4px;">' + safeText(entry.description) + '</div><div class="small-text light-text">Logged by ' + safeText(entry.by) + "</div></div></div>";
      }).join("");
  }
  showCareLog();

  /* Photos */
  document.getElementById("photo-count").textContent = booking.photos.length + " photos";
  document.getElementById("photo-list").innerHTML = booking.photos.length === 0
    ? '<p class="light-text small-text" style="grid-column: 1 / -1;">Photos from the stay will appear here.</p>'
    : booking.photos.map(function (photo, index) {
      const positions = ["center", "30% 20%", "70% 30%"];
      return '<div><img src="' + safeText(photo.picture) + '" alt="" style="width: 100%; height: 125px; object-fit: cover; border-radius: 10px; object-position: ' + positions[index % 3] + ';">' +
        '<div class="small-text bold-text" style="margin-top: 8px;">' + safeText(photo.caption) + '</div><div class="small-text light-text">' + safeText(photo.time) + "</div></div>";
    }).join("");

  /* Health check = newest health update */
  document.getElementById("shield-icon").innerHTML = getIcon("shield");
  const latestHealth = booking.healthUpdates[0];
  if (latestHealth) {
    const allGood = latestHealth.type !== "Health concern" && latestHealth.mood !== "Anxious";
    document.getElementById("health-badge").innerHTML = allGood ? '<span class="badge badge-green">All good</span>' : '<span class="badge badge-yellow">Watching</span>';
    document.getElementById("health-date").textContent = formatDayAndDate(latestHealth.date) + " · by " + latestHealth.by;
    document.getElementById("health-details").innerHTML =
      (latestHealth.weight ? '<div class="detail-row"><span>Weight</span><span>' + safeText(latestHealth.weight) + " kg · stable</span></div>" : "") +
      '<div class="detail-row"><span>Appetite</span><span>' + safeText(latestHealth.appetite) + "</span></div>" +
      '<div class="detail-row"><span>Mood</span><span>' + safeText(latestHealth.mood) + "</span></div>" +
      '<div class="detail-row"><span>Medication</span><span>' + (booking.medication ? '<span class="badge badge-green">On schedule</span>' : "None") + "</span></div>" +
      '<div class="message-bar message-blue small-text" style="margin: 12px 0 0;">“' + safeText(latestHealth.note) + "”</div>";
  } else {
    document.getElementById("health-details").innerHTML = '<p class="small-text light-text">The vet team will post a health check once ' + safeText(booking.petName) + " arrives.</p>";
  }

  /* Owner's care instructions */
  const instructions = [booking.feeding, booking.medication].concat(booking.careNeeds).filter(function (text) { return text; });
  document.getElementById("instruction-list").innerHTML = instructions.map(function (text) {
    return '<div class="row">' + getIcon("check", "icon-small") + safeText(text) + "</div>";
  }).join("");

  /* Message the shelter */
  document.getElementById("message-button").addEventListener("click", function () {
    const modal = openModal(
      "<h3>Message " + safeText(shelter.name) + "</h3><p class=\"light-text small-text\">The team caring for " + safeText(booking.petName) + " will reply by email.</p>" +
      '<textarea id="message-text" placeholder="Hi! How is ' + safeText(booking.petName) + ' doing today?"></textarea>' +
      '<div class="modal-buttons"><button class="button button-white" data-close-modal>Cancel</button><button class="button" id="send-message-button">Send message</button></div>'
    );
    modal.querySelector("#send-message-button").addEventListener("click", function () {
      const messageText = modal.querySelector("#message-text").value.trim();
      if (messageText === "") { showToast("Please write a message first."); return; }
      const freshDatabase = loadDatabase();
      const freshBooking = findBoardingById(freshDatabase, booking.id);
      freshBooking.messages = freshBooking.messages || [];
      freshBooking.messages.push({ from: getFullName(signedInUser), text: messageText, date: getTodayText() });
      saveDatabase(freshDatabase);
      closeModal();
      showToast("Message sent to " + shelter.name + ".");
    });
  });
}
