/* YOUR MATCHES PAGE - pets sorted by how well they fit the match quiz answers */

showPublicHeader("match-quiz");
showSmallFooter();
document.getElementById("help-icon").innerHTML = getIcon("help");

const answers = getMatchAnswers();
if (!answers) {
  // No quiz answers yet: send the visitor to the quiz first.
  window.location.href = "match-quiz.html";
} else {
  showMatches();
}

function showMatches() {
  const database = loadDatabase();

  /* Small summary of the answers, with a link to edit them */
  const summaryWords = [
    answers.petType === "Any" ? "Any pet" : answers.petType,
    answers.age, answers.size, answers.homeType,
    answers.children === "No" ? "No kids" : "Kids " + answers.children.replace("Yes — ", "").replace("ages ", ""),
    answers.activity, answers.budget
  ];
  document.getElementById("answer-summary").innerHTML = summaryWords.map(function (word) {
    return '<span class="badge">' + safeText(word) + "</span>";
  }).join("") + '<a class="small-text bold-text" href="match-quiz.html">' + getIcon("edit", "icon-small") + " Edit answers</a>";

  /* Eligibility box */
  const eligibilityBox = document.getElementById("eligibility-box");
  if (answers.petsAllowed === "No") {
    eligibilityBox.className = "message-bar message-yellow";
    eligibilityBox.innerHTML = getIcon("shield") + "<div><strong>Check your housing first</strong><div class=\"small-text\">Pets aren’t allowed at your home yet. Shelters will ask for permission before approving.</div></div>";
  } else {
    eligibilityBox.innerHTML = getIcon("shield") + "<div><strong>You can apply for these pets</strong><div class=\"small-text\">Pets are allowed at your home and you’re ready for the commitment. You’ll confirm eligibility in the final step of your application.</div></div>";
  }

  /* Score every pet and sort from best to worst */
  const scoredPets = getAdoptablePets(database).map(function (pet) {
    return { pet: pet, score: calculateMatchScore(pet, answers) };
  }).sort(function (first, second) { return second.score - first.score; });

  if (scoredPets.length === 0) {
    document.getElementById("top-match").innerHTML = '<div class="empty-message">No pets are available right now. Please check back soon!</div>';
    return;
  }

  /* Top match in a big card */
  const topPet = scoredPets[0].pet;
  const shelter = findShelterById(database, topPet.shelterId);
  const reasons = getMatchReasons(topPet, answers);
  document.getElementById("top-match").innerHTML =
    '<div class="card" style="display: grid; grid-template-columns: 375px 1fr; gap: 28px; padding: 12px;">' +
    '<div style="height: 278px; border-radius: 14px; overflow: hidden;">' + createPetPictureHtml(topPet, "width:100%;height:100%;object-fit:cover;") + "</div>" +
    '<div style="padding: 8px 0;">' +
    '<div class="row"><span class="badge badge-green">Top match · ' + scoredPets[0].score + "%</span>" + createBadge(topPet.status).replace("badge-green", "") + "</div>" +
    '<h1 style="font-size: 36px; margin: 12px 0 6px;">' + safeText(topPet.name) + "</h1>" +
    '<p class="light-text">' + safeText(topPet.breed) + " · " + safeText(topPet.ageText) + " · " + safeText(shelter ? shelter.name : "") + "</p>" +
    '<h4 style="margin-top: 14px;">Why you’re a great fit</h4>' +
    reasons.map(function (reason) {
      return '<div class="row small-text" style="margin: 8px 0;"><span class="badge badge-green" style="padding: 2px 5px;">' + getIcon("check", "icon-small") + "</span>" + safeText(reason) + "</div>";
    }).join("") +
    '<div class="row" style="margin-top: 18px;">' +
    '<a class="button" href="adoption-application.html?pet=' + topPet.id + '">Apply to adopt ' + safeText(topPet.name) + " " + getIcon("arrowRight", "icon-small") + "</a>" +
    '<a class="button button-white" href="pet-profile.html?pet=' + topPet.id + '">View profile</a></div>' +
    "</div></div>";

  /* The next three matches as normal pet cards */
  const moreMatchesBox = document.getElementById("more-matches");
  moreMatchesBox.innerHTML = scoredPets.slice(1, 4).map(function (scoredPet) {
    return createPetCardHtml(scoredPet.pet, scoredPet.score + "% match");
  }).join("");
  moreMatchesBox.querySelectorAll(".pet-card-picture .badge").forEach(function (badge) {
    badge.className = "badge badge-green";
  });
  connectHeartButtons(moreMatchesBox);
}
