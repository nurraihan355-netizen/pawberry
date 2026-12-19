/* MY PAWBERRY PAGE - the adopter's own home page */

const signedInUser = requireSignedInUser("adopter");
if (signedInUser) {
  showPublicHeader("");
  showSmallFooter();
  showMyPawberry();
}

function showMyPawberry() {
  const database = loadDatabase();
  const user = findUserById(database, signedInUser.id);
  document.getElementById("welcome-title").textContent = "Welcome back, " + user.firstName;

  /* Green message right after sending an application */
  const sentApplicationId = getPageParameter("sent");
  if (sentApplicationId) {
    const sentApplication = findApplicationById(database, sentApplicationId);
    const sentPet = sentApplication ? findPetById(database, sentApplication.petId) : null;
    const sentShelter = sentPet ? findShelterById(database, sentPet.shelterId) : null;
    document.getElementById("sent-message").innerHTML =
      '<div class="message-bar message-green">' + getIcon("check") + "Application sent! " + safeText(sentShelter ? sentShelter.name : "The shelter") + " usually replies within 3 days. We’ll email you at every step.</div>";
  }

  /* Applications with a status timeline */
  const myApplications = database.applications.filter(function (application) { return application.userId === user.id; });
  const applicationCards = document.getElementById("application-cards");
  if (myApplications.length === 0) {
    applicationCards.innerHTML = '<div class="card"><h3>No applications yet</h3><p class="light-text">When you apply to adopt a pet, you can follow every step here.</p><a class="button" href="find-a-pet.html">Find a pet</a></div>';
  } else {
    applicationCards.innerHTML = myApplications.map(function (application) {
      return createApplicationCardHtml(database, application);
    }).join("");
  }

  /* Adopted pets */
  const myPets = database.pets.filter(function (pet) { return pet.ownerUserId === user.id; });
  document.getElementById("adopted-count").textContent = myPets.length + " adopted";
  document.getElementById("my-pets-list").innerHTML = myPets.length === 0
    ? '<p class="light-text small-text" style="margin-top: 10px;">Your adopted pets will appear here.</p>'
    : myPets.map(function (pet) {
      const booking = database.boardings.find(function (boarding) {
        return boarding.petId === pet.id && boarding.ownerUserId === user.id && ["Pending", "Approved", "Currently Boarding"].indexOf(boarding.status) !== -1;
      });
      const bookingLine = booking
        ? '<div class="small-text row" style="color: var(--green-text); margin-top: 8px;">' + getIcon("calendar", "icon-small") + "Boarding " + (booking.status === "Pending" ? "requested" : "booked") + " · " + formatShortDate(booking.dropOff) + "–" + formatShortDate(booking.pickUp) + " at " + safeText(findShelterById(database, booking.shelterId).name) + "</div>"
        : "";
      const careButton = booking
        ? '<a class="button button-white" href="boarding-updates.html?booking=' + booking.id + '">View care updates ' + getIcon("camera", "icon-small") + "</a>"
        : "";
      return '<div style="margin-top: 16px;"><div class="row" style="align-items: center; gap: 16px;">' +
        '<div style="width: 140px; height: 98px; border-radius: 10px; overflow: hidden;">' + createPetPictureHtml(pet, "width:100%;height:100%;object-fit:cover;") + "</div>" +
        '<div><div class="row"><h2 style="margin: 0;">' + safeText(pet.name) + '</h2><span class="badge badge-pink">Adopted ' + formatDate(pet.adoptedDate).slice(3) + "</span></div>" +
        '<div class="light-text small-text" style="margin-top: 4px;">' + safeText(pet.breed) + " · " + safeText(pet.ageText) + "</div>" + bookingLine + "</div></div>" +
        '<div class="row" style="margin-top: 16px;"><a class="button" href="pet-boarding.html?pet=' + pet.id + '">Book pet boarding ' + getIcon("calendar", "icon-small") + "</a>" + careButton + "</div></div>";
    }).join("");

  /* Saved pets */
  const savedPets = (user.savedPetIds || []).map(function (petId) { return findPetById(database, petId); }).filter(function (pet) { return pet; });
  const savedList = document.getElementById("saved-pets-list");
  savedList.innerHTML = savedPets.length === 0
    ? '<p class="light-text small-text" style="grid-column: 1 / -1;">Tap the ♡ on any pet to save it here.</p>'
    : savedPets.map(function (pet) { return createPetCardHtml(pet); }).join("");
  savedList.querySelectorAll(".pet-card-picture").forEach(function (picture) { picture.style.height = "130px"; });
  connectHeartButtons(savedList);
  savedList.onclick = function (event) {
    if (event.target.closest(".heart-button")) { setTimeout(showMyPawberry, 50); }
  };

  /* Recommended pets */
  const answers = getMatchAnswers();
  const adoptablePets = getAdoptablePets(database);
  const recommendedPets = answers
    ? adoptablePets.map(function (pet) { return { pet: pet, score: calculateMatchScore(pet, answers) }; }).sort(function (first, second) { return second.score - first.score; }).slice(0, 3)
    : adoptablePets.filter(function (pet) { return pet.photo; }).slice(0, 3).map(function (pet) { return { pet: pet, score: null }; });
  document.getElementById("sparkle-icon").innerHTML = getIcon("sparkle");
  document.getElementById("recommended-list").innerHTML = recommendedPets.map(function (item) {
    return '<a class="detail-row" href="pet-profile.html?pet=' + item.pet.id + '" style="align-items: center; color: inherit; text-decoration: none;">' +
      '<span class="row" style="color: var(--text-main);"><span style="width: 40px; height: 40px; border-radius: 8px; overflow: hidden; display: inline-block;">' + createPetPictureHtml(item.pet, "width:100%;height:100%;object-fit:cover;") + "</span>" +
      '<span><span class="bold-text">' + safeText(item.pet.name) + '</span><br><span class="small-text light-text" style="font-weight: 400;">' + safeText(item.pet.breed) + " · " + safeText(item.pet.ageText) + "</span></span></span>" +
      (item.score ? '<span class="badge badge-green">' + item.score + "%</span>" : "<span></span>") + "</a>";
  }).join("");
  if (!answers) {
    document.getElementById("see-matches-link").textContent = "Take the match quiz →";
    document.getElementById("see-matches-link").href = "match-quiz.html";
  }

  /* Quick links */
  document.getElementById("retake-link").innerHTML = getIcon("help") + (answers ? "Retake the match quiz" : "Take the match quiz");
  document.getElementById("saved-link").innerHTML = getIcon("heart") + "Saved pets (" + savedPets.length + ")";
  document.getElementById("faq-link").innerHTML = getIcon("file") + "Adoption FAQs";
  document.getElementById("faq-link").onclick = function (event) { event.preventDefault(); showAdoptionQuestions(); };
}

// One application card with the 5-step status timeline.
function createApplicationCardHtml(database, application) {
  const pet = findPetById(database, application.petId);
  const shelter = pet ? findShelterById(database, pet.shelterId) : null;
  const shelterName = shelter ? shelter.name : "the shelter";

  // Which step is the application on?
  let stepsDone = 1;
  if (application.status === "Under review") { stepsDone = 1; }
  if (application.status === "Approved") { stepsDone = 4; }
  if (application.status === "Adopted") { stepsDone = 5; }
  const meetDate = application.meetDate || (application.visitTimes && application.visitTimes[0] ? application.visitTimes[0].split(" · ")[0] : "—");
  const steps = [
    ["Submitted", formatShortDate(application.submittedDate)],
    ["Under review", application.status === "Pending" ? "Waiting" : application.status === "Under review" ? "In progress" : "Done"],
    ["Meet-and-greet", meetDate],
    ["Approved", application.status === "Approved" ? "Yes!" : "—"],
    ["Adoption day", application.adoptionDay ? formatShortDate(application.adoptionDay) : "—"]
  ];
  const timelineHtml = application.status === "Rejected" ? "" :
    '<div class="timeline">' + steps.map(function (step, index) {
      let stateClass = "";
      if (index < stepsDone) { stateClass = "done"; }
      else if (index === stepsDone) { stateClass = "current"; }
      const dotContent = stateClass === "done" ? getIcon("check") : "";
      return '<div class="timeline-step ' + stateClass + '"><div class="timeline-dot">' + dotContent + '</div><div class="bold-text">' + step[0] + '</div><div class="light-text">' + safeText(step[1]) + "</div></div>";
    }).join("") + "</div>";

  let noteText = "A staff member from " + shelterName + " will review your application soon.";
  if (application.status === "Under review") { noteText = (application.reviewer || "A team member") + " from " + shelterName + " is reviewing your application."; }
  if (application.status === "Approved") { noteText = "Great news! " + shelterName + " approved your application. They’ll contact you to arrange adoption day."; }
  if (application.status === "Rejected") { noteText = "Unfortunately this application was not approved." + (application.staffNote ? " Note from the shelter: “" + application.staffNote + "”" : ""); }

  const statusText = application.status === "Pending" ? "Submitted" : application.status;
  return '<div class="card" style="margin-bottom: 16px;">' +
    '<div class="row-between"><div class="row"><div style="width: 56px; height: 56px; border-radius: 12px; overflow: hidden;">' + (pet ? createPetPictureHtml(pet, "width:100%;height:100%;object-fit:cover;") : "") + "</div>" +
    '<div><h3 style="margin: 0;">Application for ' + safeText(pet ? pet.name : "a pet") + '</h3><div class="small-text light-text">Submitted ' + formatDate(application.submittedDate) + " · " + safeText(shelterName) + " · " + application.id + "</div></div></div>" +
    createBadge(statusText) + "</div>" + timelineHtml +
    '<div class="message-bar ' + (application.status === "Rejected" ? "message-red" : application.status === "Approved" ? "message-green" : "message-blue") + '" style="margin: 0;">' + getIcon("users") + safeText(noteText) + "</div></div>";
}
