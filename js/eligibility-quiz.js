/* ELIGIBILITY QUIZ PAGE - the last step of the adoption application */

const passingScore = 70;
const signedInUser = requireSignedInUser("adopter");
if (signedInUser) {
  showPublicHeader("find-a-pet");
  showSmallFooter();
  startEligibilityQuiz();
}

function startEligibilityQuiz() {
  const database = loadDatabase();
  const pet = findPetById(database, getPageParameter("pet") || "milo");
  const draftName = signedInUser.id + "|" + (pet ? pet.id : "");
  const draft = (database.applicationDrafts || {})[draftName];

  // The quiz only makes sense after steps 1-3 are filled in.
  if (!pet || !draft) {
    window.location.href = "adoption-application.html?pet=" + (pet ? pet.id : "milo");
    return;
  }

  const shelter = findShelterById(database, pet.shelterId);
  const questions = database.quizQuestions;
  const chosenAnswers = draft.quizAnswers || {}; // question id -> option number

  document.getElementById("small-title").textContent = "Adoption application · " + pet.name;
  document.getElementById("intro-text").textContent = "Before you submit, answer the shelter’s eligibility questions. They’re written by Pawberry admins to make sure every adoption is safe and lasting — for you and for " + pet.name + ".";
  ["check-one", "check-two", "check-three"].forEach(function (elementId) { document.getElementById(elementId).innerHTML = getIcon("check", "icon-small"); });
  document.getElementById("shield-icon").innerHTML = getIcon("shield");
  document.getElementById("back-button").href = "adoption-application.html?pet=" + pet.id;
  document.getElementById("pet-summary").innerHTML =
    '<div style="width: 56px; height: 56px; border-radius: 12px; overflow: hidden;">' + createPetPictureHtml(pet, "width:100%;height:100%;object-fit:cover;") + "</div>" +
    '<div style="flex: 1;"><div class="small-text light-text">Applying for</div><h3 style="margin: 0;">' + safeText(pet.name) + '</h3><div class="small-text light-text">' + safeText(pet.breed) + " · " + safeText(shelter ? shelter.name : "") + "</div></div>";

  /* Draw every question */
  const letters = ["A", "B", "C", "D", "E", "F"];
  document.getElementById("question-list").innerHTML = questions.map(function (question, questionIndex) {
    const number = String(questionIndex + 1).padStart(2, "0");
    return '<div class="quiz-question" id="box-' + question.id + '">' +
      '<div class="row-between"><div class="row"><span class="number-circle pink">' + number + "</span>" +
      '<div><div class="eyebrow" style="margin: 0; font-size: 10px;">' + safeText(question.category) + "</div><strong>" + safeText(question.question) + "</strong></div></div>" +
      '<span class="badge badge-pink">Required</span></div>' +
      '<div class="option-grid">' + question.options.map(function (option, optionIndex) {
        const selected = chosenAnswers[question.id] === optionIndex ? " selected" : "";
        return '<button type="button" class="option-button' + selected + '" data-question="' + question.id + '" data-option="' + optionIndex + '">' +
          '<span class="letter-circle">' + letters[optionIndex] + "</span>" + safeText(option.text) + "</button>";
      }).join("") + "</div></div>";
  }).join("");

  /* Clicking an answer */
  document.querySelectorAll(".quiz-question .option-button").forEach(function (button) {
    button.addEventListener("click", function () {
      const questionId = button.dataset.question;
      document.querySelectorAll('[data-question="' + questionId + '"]').forEach(function (otherButton) {
        otherButton.classList.remove("selected");
      });
      button.classList.add("selected");
      chosenAnswers[questionId] = Number(button.dataset.option);
      saveAnswersToDraft();
      showResult();
    });
  });

  function saveAnswersToDraft() {
    const freshDatabase = loadDatabase();
    freshDatabase.applicationDrafts[draftName].quizAnswers = chosenAnswers;
    saveDatabase(freshDatabase);
  }

  /* Work out the score, overall and for each category */
  function calculateScore() {
    const categories = {};
    let totalScore = 0;
    let totalPossible = 0;
    questions.forEach(function (question) {
      const bestPoints = Math.max.apply(null, question.options.map(function (option) { return option.points; }));
      const chosenIndex = chosenAnswers[question.id];
      const earnedPoints = (chosenIndex === undefined || !question.options[chosenIndex]) ? 0 : question.options[chosenIndex].points;
      if (!categories[question.category]) { categories[question.category] = { earned: 0, possible: 0 }; }
      categories[question.category].earned += earnedPoints;
      categories[question.category].possible += bestPoints;
      totalScore += earnedPoints;
      totalPossible += bestPoints;
    });
    // Always show the score out of 100, even if admins change the questions
    const scoreOutOf100 = totalPossible === 0 ? 0 : Math.round((totalScore / totalPossible) * 100);
    return { score: scoreOutOf100, categories: categories };
  }

  function showResult() {
    const answeredCount = questions.filter(function (question) { return chosenAnswers[question.id] !== undefined; }).length;
    document.getElementById("answered-count").textContent = answeredCount + " of " + questions.length + " answered";
    document.getElementById("answered-bar").style.width = (questions.length === 0 ? 0 : (answeredCount / questions.length) * 100) + "%";

    const result = calculateScore();
    document.getElementById("total-score").textContent = result.score;
    document.getElementById("category-scores").innerHTML = Object.keys(result.categories).map(function (categoryName) {
      const category = result.categories[categoryName];
      return '<div class="row-between small-text" style="margin-top: 10px;"><span>' + safeText(categoryName) + "</span><span>" + category.earned + " / " + category.possible + "</span></div>" +
        '<div class="progress-bar" style="height: 5px; margin-top: 4px;"><div style="width:' + (category.possible ? (category.earned / category.possible) * 100 : 0) + '%"></div></div>';
    }).join("");

    const resultMessage = document.getElementById("result-message");
    const allAnswered = answeredCount === questions.length;
    if (!allAnswered) {
      document.getElementById("result-badge").innerHTML = '<span class="badge badge-grey">In progress</span>';
      resultMessage.className = "message-bar message-blue small-text";
      resultMessage.textContent = "Answer every question to see your result.";
    } else if (result.score >= passingScore) {
      document.getElementById("result-badge").innerHTML = '<span class="badge badge-green">Eligible</span>';
      resultMessage.className = "message-bar message-green small-text";
      resultMessage.textContent = "You meet the shelter’s eligibility requirements. Submit to send your application and quiz result to the shelter team.";
    } else {
      document.getElementById("result-badge").innerHTML = '<span class="badge badge-yellow">Needs review</span>';
      resultMessage.className = "message-bar message-yellow small-text";
      resultMessage.textContent = "Your score is below " + passingScore + ". You can still submit — the shelter will talk it through with you.";
    }
  }
  showResult();

  /* Submit the whole application */
  document.getElementById("submit-button").addEventListener("click", function () {
    const errorBox = document.getElementById("error-message");
    const firstUnanswered = questions.find(function (question) { return chosenAnswers[question.id] === undefined; });
    if (firstUnanswered) {
      errorBox.textContent = "Please answer every question.";
      errorBox.classList.remove("hidden");
      document.getElementById("box-" + firstUnanswered.id).scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    if (!document.getElementById("honest-checkbox").checked || !document.getElementById("share-checkbox").checked) {
      errorBox.textContent = "Please tick both boxes before you submit.";
      errorBox.classList.remove("hidden");
      return;
    }

    const freshDatabase = loadDatabase();
    const fields = draft.fields;
    const newApplication = {
      id: createNextId(freshDatabase.applications, "PA"),
      petId: pet.id,
      userId: signedInUser.id,
      applicantName: fields["full-name"],
      email: fields.email,
      phone: fields.phone,
      address: fields.address,
      homeType: fields["home-type"],
      landlordPermission: fields["landlord-permission"],
      outdoorSpace: fields["outdoor-space"],
      household: fields.household,
      otherPets: signedInUser.matchAnswers && signedInUser.matchAnswers.petParent === "Yes" ? signedInUser.matchAnswers.currentPets : "None",
      hoursAlone: signedInUser.matchAnswers ? signedInUser.matchAnswers.aloneTime : "",
      experience: fields.experience,
      reference: fields.reference,
      vetClinic: fields["vet-clinic"],
      visitTimes: draft.visitTimes,
      quizAnswers: chosenAnswers,
      quizScore: calculateScore().score,
      status: "Pending",
      submittedDate: getTodayText(),
      staffNote: "",
      referenceCheck: "Pending"
    };
    freshDatabase.applications.unshift(newApplication);
    delete freshDatabase.applicationDrafts[draftName];
    freshDatabase.activities.unshift({ title: "New application", message: newApplication.applicantName + " applied to adopt " + pet.name + ".", time: "Just now" });
    freshDatabase.notifications.unshift({ id: "note-" + Date.now(), title: "New adoption application", message: newApplication.applicantName + " applied to adopt " + pet.name + " (" + newApplication.id + ").", time: "Just now", read: false });
    saveDatabase(freshDatabase);
    window.location.href = "my-pawberry.html?sent=" + newApplication.id;
  });
}
