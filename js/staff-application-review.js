/* STAFF APPLICATION REVIEW PAGE - read one application and decide */

const signedInUser = showStaffLayout("applications");
if (signedInUser) {
  showApplication();
}

function showApplication() {
  const database = loadDatabase();
  const application = findApplicationById(database, getPageParameter("application"));
  if (!application) {
    document.querySelector(".dashboard-main").innerHTML = '<div class="empty-message">Application not found. <a href="staff-applications.html">Back to applications</a></div>';
    return;
  }
  const pet = findPetById(database, application.petId);
  const shelter = findShelterById(database, pet.shelterId);

  function createRows(rows) {
    return rows.map(function (row) {
      return '<div class="detail-row"><span>' + row[0] + "</span><span>" + safeText(row[1] || "—") + "</span></div>";
    }).join("");
  }

  document.getElementById("page-title").textContent = application.applicantName + " · " + pet.name;
  document.getElementById("page-subtitle").textContent = "Application " + application.id + " · Submitted " + formatDate(application.submittedDate) + " · " + shelter.name;
  document.getElementById("status-badge").innerHTML = createBadge(application.status);

  document.getElementById("applicant-details").innerHTML = createRows([
    ["Full name", application.applicantName], ["Email", application.email], ["Phone", application.phone], ["Address", application.address]
  ]);
  document.getElementById("home-details").innerHTML = createRows([
    ["Home type", application.homeType], ["Landlord permission", application.landlordPermission], ["Outdoor space", application.outdoorSpace],
    ["Who lives there", application.household], ["Other pets", application.otherPets], ["Hours alone per day", application.hoursAlone]
  ]);
  document.getElementById("experience-text").textContent = application.experience;
  document.getElementById("reference-details").innerHTML = createRows([["Personal reference", application.reference], ["Vet clinic", application.vetClinic]]);

  /* Quiz answers (only for applications sent through the website) */
  if (application.quizAnswers) {
    document.getElementById("quiz-answers").innerHTML = database.quizQuestions.map(function (question, index) {
      const chosenOption = question.options[application.quizAnswers[question.id]];
      return '<div class="detail-row"><span>' + (index + 1) + ". " + safeText(question.question) + "</span><span>" + safeText(chosenOption ? chosenOption.text + " (" + chosenOption.points + " pts)" : "—") + "</span></div>";
    }).join("");
  } else {
    document.getElementById("quiz-answers").innerHTML = '<p class="small-text light-text">Score only: ' + application.quizScore + " / 100 (answers were sent on paper).</p>";
  }

  /* Pet card */
  document.getElementById("pet-card").innerHTML =
    '<div style="height: 150px; border-radius: 12px; overflow: hidden;">' + createPetPictureHtml(pet, "width:100%;height:100%;object-fit:cover;") + "</div>" +
    '<h3 style="margin: 12px 0 2px;">' + safeText(pet.name) + '</h3><div class="small-text light-text">' + safeText(pet.breed) + " · " + safeText(pet.ageText) + " · " + safeText(shelter.name) + "</div>";

  /* Checks */
  const landlordNeeded = application.landlordPermission === "Owns home" ? "Not needed" : application.landlordPermission;
  const quizPassed = application.quizScore >= 70 ? "Passed" : "Below 70";
  document.getElementById("check-list").innerHTML =
    '<div class="detail-row"><span>Eligibility quiz</span><span>' + createBadge(quizPassed === "Passed" ? "Passed" : "Pending") + " " + application.quizScore + "/100</span></div>" +
    '<div class="detail-row"><span>Landlord permission</span><span>' + safeText(landlordNeeded) + "</span></div>" +
    '<div class="detail-row"><span>Reference check</span><span>' + createBadge(application.referenceCheck || "Pending") + "</span></div>" +
    '<div class="detail-row"><span>Meet-and-greet</span><span>' + safeText(application.meetDate ? formatDayAndDate(application.meetDate) : (application.visitTimes || []).join(", ") || "—") + "</span></div>";

  /* Decision form */
  document.getElementById("meet-date").value = application.meetDate || "";
  document.getElementById("reference-check").value = application.referenceCheck || "Pending";
  document.getElementById("staff-note").value = application.staffNote || "";
  const isFinished = application.status === "Adopted" || pet.status === "Adopted";
  document.getElementById("complete-adoption-button").classList.toggle("hidden", application.status !== "Approved" || isFinished);
  ["under-review-button", "reject-button", "approve-button"].forEach(function (buttonId) {
    document.getElementById(buttonId).disabled = isFinished;
  });

  function saveDecision(newStatus, messageText) {
    const freshDatabase = loadDatabase();
    const freshApplication = findApplicationById(freshDatabase, application.id);
    freshApplication.status = newStatus;
    freshApplication.meetDate = document.getElementById("meet-date").value;
    freshApplication.referenceCheck = document.getElementById("reference-check").value;
    freshApplication.staffNote = document.getElementById("staff-note").value.trim();
    freshApplication.reviewer = signedInUser.firstName;
    freshApplication.decisionDate = getTodayText();
    if (newStatus === "Approved" || newStatus === "Rejected") {
      freshDatabase.activities.unshift({ title: "Application " + newStatus.toLowerCase(), message: application.applicantName + " was " + newStatus.toLowerCase() + " for " + pet.name + ".", time: "Just now" });
    }
    saveDatabase(freshDatabase);
    showToast(messageText);
    showApplication();
  }

  document.getElementById("under-review-button").onclick = function () {
    saveDecision("Under review", "Marked as under review. The adopter can see this in My Pawberry.");
  };
  document.getElementById("approve-button").onclick = function () {
    saveDecision("Approved", "Application approved! The adopter has been told.");
  };
  document.getElementById("reject-button").onclick = function () {
    askToConfirm("Reject this application?", application.applicantName + " will see that the application was not approved.", "Reject", function () {
      saveDecision("Rejected", "Application rejected.");
    });
  };
  document.getElementById("complete-adoption-button").onclick = function () {
    askToConfirm("Complete the adoption?", pet.name + " will be marked as adopted and removed from the public website.", "Complete adoption", function () {
      const freshDatabase = loadDatabase();
      const freshApplication = findApplicationById(freshDatabase, application.id);
      const freshPet = findPetById(freshDatabase, pet.id);
      freshApplication.status = "Adopted";
      freshApplication.adoptionDay = getTodayText();
      freshPet.status = "Adopted";
      freshPet.healthStatus = "Adopted";
      freshPet.adoptedDate = getTodayText();
      freshPet.ownerUserId = application.userId || "";
      freshDatabase.activities.unshift({ title: "Adoption completed", message: pet.name + " went home with " + application.applicantName + ".", time: "Just now" });
      saveDatabase(freshDatabase);
      showToast(pet.name + " is going home! 🎉");
      showApplication();
    });
  };
}
