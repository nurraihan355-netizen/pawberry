/* ADOPTION APPLICATION PAGE - steps 1 to 3. Step 4 is the eligibility quiz page. */

const signedInUser = requireSignedInUser("adopter");
if (signedInUser) {
  showPublicHeader("find-a-pet");
  showSmallFooter();
  startApplicationPage();
}

// Draft applications are saved per adopter and per pet.
function getDraftName(petId) {
  return signedInUser.id + "|" + petId;
}

// Show the 4 step buttons at the top. A step is "done" when its fields are filled in.
function showStepper() {
  const steps = [
    ["About you", "about-you-section", ["full-name", "phone", "email", "address"]],
    ["Your home", "your-home-section", ["household"]],
    ["Experience", "experience-section", ["experience", "reference"]],
    ["Eligibility quiz", "", []]
  ];
  let currentStepFound = false;
  document.getElementById("stepper").innerHTML = steps.map(function (step, index) {
    const isDone = step[2].length > 0 && step[2].every(function (fieldId) { return document.getElementById(fieldId).value.trim() !== ""; });
    let stateClass = "later";
    if (isDone) { stateClass = "done"; }
    else if (!currentStepFound) { stateClass = "current"; currentStepFound = true; }
    const circleContent = isDone ? getIcon("check", "icon-small") : String(index + 1);
    return '<div class="stepper-item ' + stateClass + '" data-section="' + step[1] + '"><span class="number-circle">' + circleContent + "</span>" + step[0] + "</div>";
  }).join("");
  document.querySelectorAll(".stepper-item").forEach(function (stepButton) {
    stepButton.addEventListener("click", function () {
      if (stepButton.dataset.section) {
        document.getElementById(stepButton.dataset.section).scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });
}

function startApplicationPage() {
  const database = loadDatabase();
  const pet = findPetById(database, getPageParameter("pet") || "milo");
  if (!pet || pet.status === "Adopted") {
    document.querySelector(".page-width").innerHTML = '<div class="empty-message" style="margin-top: 30px;">This pet can’t receive applications right now. <a href="find-a-pet.html">See other pets</a></div>';
    return;
  }
  const shelter = findShelterById(database, pet.shelterId);
  const answers = getMatchAnswers();
  const matchScore = answers ? calculateMatchScore(pet, answers) : null;

  document.title = "Apply for " + pet.name + " · Pawberry";
  document.getElementById("page-title").textContent = "Let’s get " + pet.name + " home.";
  document.getElementById("arrow-icon").innerHTML = getIcon("arrowRight", "icon-small");
  document.getElementById("visit-question").textContent = "When could you visit " + pet.name + "?";
  document.getElementById("meet-text").textContent = "Spend time with " + pet.name + " at " + (shelter ? shelter.name : "the shelter") + ".";
  document.getElementById("back-button").href = "pet-profile.html?pet=" + pet.id;

  /* Pet summary on the right */
  document.getElementById("pet-summary").innerHTML =
    '<div style="height: 160px; border-radius: 12px; overflow: hidden;">' + createPetPictureHtml(pet, "width:100%;height:100%;object-fit:cover;") + "</div>" +
    '<div style="padding: 14px 6px 4px;"><div class="small-text light-text">Applying for</div>' +
    '<div class="row-between"><h3 style="margin: 0;">' + safeText(pet.name) + "</h3>" + (matchScore ? '<span class="badge badge-green">' + matchScore + "% match</span>" : "") + "</div>" +
    '<p class="small-text light-text" style="margin-top: 8px;">' + safeText(pet.breed) + " · " + safeText(pet.ageText) + " · " + safeText(shelter ? shelter.name : "") + "</p>" +
    '<div class="detail-row" style="border-top: 1px solid var(--border);"><span>Adoption fee</span><span>$' + pet.fee + "</span></div></div>";

  /* Meet-and-greet choices: the next 3 days the shelter is open, plus "Flexible" */
  const visitTimesBox = document.getElementById("visit-times");
  const partsOfDay = ["morning", "afternoon", "evening"];
  const visitChoices = [];
  for (let dayNumber = 1; dayNumber <= 3; dayNumber++) {
    const day = new Date();
    day.setDate(day.getDate() + dayNumber + 1);
    visitChoices.push(formatDayAndDate(writeDate(day)) + " · " + partsOfDay[dayNumber - 1]);
  }
  visitChoices.push("Flexible");
  visitTimesBox.innerHTML = visitChoices.map(function (choice) {
    return '<button type="button" class="chip">' + choice + "</button>";
  }).join("");
  makeChipsSelectable(visitTimesBox, false);

  /* Check for an application that is already sent */
  const existingApplication = database.applications.find(function (application) {
    return application.userId === signedInUser.id && application.petId === pet.id && application.status !== "Rejected";
  });
  if (existingApplication) {
    const message = document.getElementById("already-applied-message");
    message.innerHTML = "You already applied for " + safeText(pet.name) + " (status: " + safeText(existingApplication.status) + '). <a href="my-pawberry.html">See it in My Pawberry</a>';
    message.classList.remove("hidden");
  }

  /* Fill the form: from a saved draft if there is one, otherwise from the account and quiz */
  database.applicationDrafts = database.applicationDrafts || {};
  const draft = database.applicationDrafts[getDraftName(pet.id)];
  if (draft) {
    Object.keys(draft.fields).forEach(function (fieldId) {
      document.getElementById(fieldId).value = draft.fields[fieldId];
    });
    setSelectedChipValues(visitTimesBox, draft.visitTimes || []);
  } else {
    document.getElementById("full-name").value = getFullName(signedInUser);
    document.getElementById("email").value = signedInUser.email;
    document.getElementById("phone").value = signedInUser.phone || "";
    document.getElementById("address").value = signedInUser.address || "";
    if (answers) {
      document.getElementById("home-type").value = answers.homeType;
      if (answers.petsAllowed.indexOf("own") !== -1) { document.getElementById("landlord-permission").value = "Owns home"; }
      if (answers.petsAllowed === "Waiting for approval") { document.getElementById("landlord-permission").value = "Approval pending"; }
      if (answers.petsAllowed === "No") { document.getElementById("landlord-permission").value = "No"; }
      const outdoorWords = { "Private fenced yard": "Fenced back yard", "Balcony only": "Balcony", "None": "None", "Shared outdoor space": "Shared courtyard" };
      document.getElementById("outdoor-space").value = outdoorWords[answers.outdoorSpace] || "Shared courtyard";
      document.getElementById("household").value = answers.children === "No" ? "Adults only" : "Adults and children (" + answers.children.replace("Yes — ", "") + ")";
      if (answers.petParent === "Yes") { document.getElementById("experience").value = "I currently care for: " + answers.currentPets + ". "; }
    }
  }
  showStepper();
  document.getElementById("application-form").addEventListener("input", showStepper);

  /* Read all fields into one object */
  const fieldIds = ["full-name", "phone", "email", "address", "home-type", "landlord-permission", "outdoor-space", "household", "experience", "reference", "vet-clinic"];
  function readForm() {
    const fields = {};
    fieldIds.forEach(function (fieldId) { fields[fieldId] = document.getElementById(fieldId).value.trim(); });
    return { fields: fields, visitTimes: getSelectedChipValues(visitTimesBox), emailUpdates: document.getElementById("email-updates").checked };
  }

  function saveDraft() {
    const freshDatabase = loadDatabase();
    freshDatabase.applicationDrafts = freshDatabase.applicationDrafts || {};
    freshDatabase.applicationDrafts[getDraftName(pet.id)] = readForm();
    // Keep the phone and address on the account for next time
    const savedUser = findUserById(freshDatabase, signedInUser.id);
    savedUser.phone = document.getElementById("phone").value.trim();
    savedUser.address = document.getElementById("address").value.trim();
    saveDatabase(freshDatabase);
  }

  document.getElementById("save-draft-button").addEventListener("click", function () {
    saveDraft();
    showToast("Draft saved. You can come back to it anytime.");
  });

  document.getElementById("application-form").addEventListener("submit", function (event) {
    event.preventDefault();
    const errorBox = document.getElementById("error-message");
    if (getSelectedChipValues(visitTimesBox).length === 0) {
      errorBox.textContent = "Please choose at least one time for the meet-and-greet.";
      errorBox.classList.remove("hidden");
      return;
    }
    if (!document.getElementById("agree-home-check").checked) {
      errorBox.textContent = "Please agree to the home check and adoption terms.";
      errorBox.classList.remove("hidden");
      return;
    }
    saveDraft();
    window.location.href = "eligibility-quiz.html?pet=" + pet.id;
  });
}
