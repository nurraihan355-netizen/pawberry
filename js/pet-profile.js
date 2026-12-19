/* PET PROFILE PAGE - shows one pet. The pet is chosen in the address: pet-profile.html?pet=milo */

showPublicHeader("find-a-pet");
showSmallFooter();

const database = loadDatabase();
const pet = findPetById(database, getPageParameter("pet") || "milo");

if (!pet) {
  document.querySelector(".page-width").innerHTML = '<div class="empty-message" style="margin-top: 40px;">Sorry, we could not find this pet. <a href="find-a-pet.html">Back to all pets</a></div>';
} else {
  showPetProfile();
}

function showPetProfile() {
  const shelter = findShelterById(database, pet.shelterId);
  const signedInUser = getSignedInUser();
  document.title = pet.name + " · Pawberry";

  const speciesPlural = pet.species === "Dog" ? "Dogs" : pet.species === "Cat" ? "Cats" : "Other pets";
  document.getElementById("breadcrumb").innerHTML =
    '<a href="find-a-pet.html">Find a pet</a> › <a href="find-a-pet.html?kind=' + pet.species + '">' + speciesPlural + "</a> › <strong>" + safeText(pet.name) + "</strong>";

  /* Pictures */
  const allPictures = [pet.photo].concat(pet.extraPhotos || []).filter(function (picture) { return picture; });
  function showMainPicture(pictureAddress) {
    document.getElementById("main-picture-holder").innerHTML = pictureAddress
      ? '<img class="big-pet-picture" src="' + safeText(pictureAddress) + '" alt="' + safeText(pet.name) + '">'
      : '<div class="big-pet-picture light-text" style="display:flex;align-items:center;justify-content:center;">Photos coming soon</div>';
  }
  showMainPicture(allPictures[0]);
  const thumbnailRow = document.getElementById("thumbnail-row");
  thumbnailRow.innerHTML = allPictures.map(function (picture, index) {
    return '<img src="' + safeText(picture) + '" data-picture="' + safeText(picture) + '" class="' + (index === 0 ? "selected" : "") + '" alt="">';
  }).join("") + (allPictures.length > 0 ? '<button id="more-photos-button">+4 photos</button>' : "");
  thumbnailRow.querySelectorAll("img").forEach(function (thumbnail) {
    thumbnail.addEventListener("click", function () {
      thumbnailRow.querySelectorAll("img").forEach(function (other) { other.classList.remove("selected"); });
      thumbnail.classList.add("selected");
      showMainPicture(thumbnail.dataset.picture);
    });
  });
  const morePhotosButton = document.getElementById("more-photos-button");
  if (morePhotosButton) {
    morePhotosButton.addEventListener("click", function () {
      showToast("More photos will be added by the shelter soon.");
    });
  }

  /* About and personality */
  document.getElementById("about-title").textContent = "About " + pet.name;
  document.getElementById("about-text").textContent = pet.about;
  const tagColours = ["badge-pink", "badge-blue", "badge-green", ""];
  document.getElementById("personality-tags").innerHTML = pet.personalityTags.map(function (tag, index) {
    return '<span class="badge ' + tagColours[index % tagColours.length] + '">' + safeText(tag) + "</span>";
  }).join("");
  document.getElementById("trait-bars").innerHTML = Object.keys(pet.traits).map(function (traitName) {
    const value = pet.traits[traitName];
    return '<div class="trait-row"><span>' + traitName + '</span><div class="progress-bar"><div style="width:' + (value * 10) + '%"></div></div><span class="small-text light-text">' + value + " / 10</span></div>";
  }).join("");

  /* Health */
  document.getElementById("shield-icon").innerHTML = getIcon("shield");
  document.getElementById("vaccination-list").innerHTML = pet.vaccinations.length === 0
    ? '<p class="small-text light-text">Vaccination records will be added after the first vet visit.</p>'
    : pet.vaccinations.map(function (vaccine) {
      const status = getVaccinationStatus(vaccine.nextDue);
      const statusWord = status === "Overdue" ? "Due soon" : status;
      return '<div class="detail-row" style="align-items:center;"><div class="row">' + getIcon("syringe") +
        '<div><div class="bold-text">' + safeText(vaccine.name) + '</div><div class="small-text light-text">Given ' + formatDate(vaccine.given) + " · next due " + formatDate(vaccine.nextDue) + "</div></div></div>" +
        createBadge(statusWord) + "</div>";
    }).join("");
  document.getElementById("health-tags").innerHTML = pet.healthTags.map(function (tag) {
    return '<span class="badge badge-blue">' + safeText(tag) + "</span>";
  }).join("");

  /* Summary card */
  document.getElementById("pet-name").textContent = pet.name;
  document.getElementById("pet-status").innerHTML = createBadge(pet.status);
  document.getElementById("pet-breed-and-shelter").textContent = pet.breed + " · " + (shelter ? shelter.name : "");
  const facts = [["Age", pet.ageText], ["Sex", pet.sex], ["Size", pet.size + " · " + pet.weight], ["Good with", pet.goodWithText], ["Adoption fee", "$" + pet.fee + " (includes vaccines & chip)"]];
  document.getElementById("pet-facts").innerHTML = facts.map(function (fact) {
    return '<div class="detail-row"><span>' + fact[0] + "</span><span>" + safeText(fact[1]) + "</span></div>";
  }).join("");

  const quizHint = document.getElementById("quiz-hint");
  if (getMatchAnswers()) {
    const score = calculateMatchScore(pet, getMatchAnswers());
    quizHint.innerHTML = getIcon("sparkle") + "<span>You and " + safeText(pet.name) + " are a <strong>" + score + "% match</strong> based on your quiz.</span>";
  } else {
    quizHint.innerHTML = getIcon("sparkle") + '<span>Take the <a href="match-quiz.html">5-minute match quiz</a> to see how well ' + safeText(pet.name) + " fits your home and routine.</span>";
  }

  const applyButton = document.getElementById("apply-button");
  if (pet.status === "Adopted") {
    applyButton.textContent = pet.name + " has found a home";
    applyButton.classList.add("button-blue");
  } else {
    applyButton.innerHTML = "Apply to adopt " + safeText(pet.name) + " " + getIcon("arrowRight", "icon-small");
    applyButton.href = "adoption-application.html?pet=" + pet.id;
  }

  const saveButton = document.getElementById("save-button");
  function showSaveButtonText() {
    const saved = isPetSaved(pet.id);
    saveButton.innerHTML = (saved ? "Saved " : "Save ") + safeText(pet.name) + " " + getIcon("heart", "icon-small");
    saveButton.classList.toggle("button-blue", saved);
  }
  showSaveButtonText();
  saveButton.addEventListener("click", function () {
    toggleSavedPet(pet.id);
    showSaveButtonText();
  });

  /* Shelter */
  document.getElementById("building-icon").innerHTML = getIcon("building");
  if (shelter) {
    document.getElementById("shelter-name").textContent = shelter.name;
    document.getElementById("shelter-details").textContent = pet.distance + " miles away · Meet-and-greets " + shelter.hours.split(",")[0];
  }
}
