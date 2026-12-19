/* FIND A PET PAGE - search and filter all adoptable pets */

showPublicHeader("find-a-pet");
showSmallFooter();
document.getElementById("search-icon").innerHTML = getIcon("search", "icon-small");

const database = loadDatabase();
const allAdoptablePets = getAdoptablePets(database);
const signedInUser = getSignedInUser();
const petsShownAtFirst = 6;
let numberOfPetsToShow = petsShownAtFirst;

const sizeChips = document.getElementById("size-chips");
const ageChips = document.getElementById("age-chips");
const personalityChips = document.getElementById("personality-chips");
makeChipsSelectable(sizeChips, false);
makeChipsSelectable(ageChips, false);
makeChipsSelectable(personalityChips, false);

/* Use the choices from the address (sent from the home page search) */
const kindFromAddress = getPageParameter("kind");
const placeFromAddress = getPageParameter("place");
const ageFromAddress = getPageParameter("age");
if (kindFromAddress) { document.getElementById("search-kind").value = kindFromAddress; }
if (placeFromAddress) { document.getElementById("search-place").value = placeFromAddress; }
if (ageFromAddress) { document.getElementById("search-age").value = ageFromAddress; }
copyTopSearchIntoFilters();

// The search bar at the top sets the filters on the left.
function copyTopSearchIntoFilters() {
  const kind = document.getElementById("search-kind").value;
  const age = document.getElementById("search-age").value;
  document.querySelectorAll('input[name="species"]').forEach(function (checkbox) {
    if (kind === "Dogs & cats") { checkbox.checked = checkbox.value === "Dog" || checkbox.value === "Cat"; }
    else if (kind === "Any") { checkbox.checked = false; }
    else { checkbox.checked = checkbox.value === kind; }
  });
  if (age === "Any age") { setSelectedChipValues(ageChips, []); }
  else if (age === "Young or adult") { setSelectedChipValues(ageChips, ["Young", "Adult"]); }
  else { setSelectedChipValues(ageChips, [age]); }
}

function getCheckedValues(checkboxName) {
  const values = [];
  document.querySelectorAll('input[name="' + checkboxName + '"]:checked').forEach(function (checkbox) {
    values.push(checkbox.value);
  });
  return values;
}

// Check one pet against every filter. Returns true if the pet should be shown.
function petMatchesFilters(pet) {
  const chosenSpecies = getCheckedValues("species");
  const chosenSizes = getSelectedChipValues(sizeChips);
  const chosenAges = getSelectedChipValues(ageChips);
  const chosenPersonality = getSelectedChipValues(personalityChips);
  const chosenGoodWith = getCheckedValues("good-with");
  const readyOnly = document.getElementById("ready-only").checked;
  const placeText = document.getElementById("search-place").value.trim().toLowerCase();

  if (chosenSpecies.length > 0 && chosenSpecies.indexOf(pet.species) === -1) { return false; }
  if (chosenSizes.length > 0 && chosenSizes.indexOf(pet.size) === -1) { return false; }
  if (chosenAges.length > 0 && chosenAges.indexOf(pet.ageGroup) === -1) { return false; }
  if (chosenPersonality.length > 0) {
    const hasOneTrait = chosenPersonality.some(function (trait) { return pet.personality.indexOf(trait) !== -1; });
    if (!hasOneTrait) { return false; }
  }
  for (let index = 0; index < chosenGoodWith.length; index++) {
    if (pet.goodWith.indexOf(chosenGoodWith[index]) === -1) { return false; }
  }
  if (readyOnly && pet.status !== "Ready to adopt") { return false; }
  if (placeText !== "") {
    // Only filter by place if the typed text looks like a city we know (otherwise show everything nearby)
    const typedCity = placeText.split(",")[0].replace(/[0-9]/g, "").trim();
    const knownCity = allAdoptablePets.some(function (otherPet) { return otherPet.location.toLowerCase().indexOf(typedCity) !== -1; });
    if (typedCity !== "" && knownCity && pet.location.toLowerCase().indexOf(typedCity) === -1) { return false; }
  }
  return true;
}

function sortPets(listOfPets) {
  const sortChoice = document.getElementById("sort-choice").value;
  const ageOrder = { Baby: 0, Young: 1, Adult: 2, Senior: 3 };
  const answers = getMatchAnswers();
  return listOfPets.slice().sort(function (firstPet, secondPet) {
    if (sortChoice === "nearest") { return firstPet.distance - secondPet.distance; }
    if (sortChoice === "youngest") { return ageOrder[firstPet.ageGroup] - ageOrder[secondPet.ageGroup]; }
    if (sortChoice === "name") { return firstPet.name.localeCompare(secondPet.name); }
    // "best": use the match quiz if the user took it, otherwise pets with photos and ready to adopt first
    if (answers) { return calculateMatchScore(secondPet, answers) - calculateMatchScore(firstPet, answers); }
    const firstPoints = (firstPet.photo ? 2 : 0) + (firstPet.status === "Ready to adopt" ? 1 : 0);
    const secondPoints = (secondPet.photo ? 2 : 0) + (secondPet.status === "Ready to adopt" ? 1 : 0);
    return secondPoints - firstPoints;
  });
}

function showPets() {
  const matchingPets = sortPets(allAdoptablePets.filter(petMatchesFilters));
  const resultsBox = document.getElementById("pet-results");
  document.getElementById("result-count").textContent = matchingPets.length + (matchingPets.length === 1 ? " pet near you" : " pets near you");
  document.getElementById("hero-count-text").textContent = allAdoptablePets.length + " adoptable pets near Austin, TX — profiles are updated by shelter staff every day.";

  if (matchingPets.length === 0) {
    resultsBox.innerHTML = '<div class="empty-message" style="grid-column: 1 / -1;">No pets match these filters yet. Try clearing a few filters.</div>';
  } else {
    resultsBox.innerHTML = matchingPets.slice(0, numberOfPetsToShow).map(function (pet) {
      return createPetCardHtml(pet);
    }).join("");
    connectHeartButtons(resultsBox);
  }
  document.getElementById("load-more-button").classList.toggle("hidden", matchingPets.length <= numberOfPetsToShow);
}

/* When anything changes, show the list again */
document.querySelectorAll('input[name="species"], input[name="good-with"], #ready-only, #sort-choice').forEach(function (element) {
  element.addEventListener("change", function () { numberOfPetsToShow = petsShownAtFirst; showPets(); });
});
[sizeChips, ageChips, personalityChips].forEach(function (chipBox) {
  chipBox.addEventListener("change", function () { numberOfPetsToShow = petsShownAtFirst; showPets(); });
});

document.getElementById("search-form").addEventListener("submit", function (event) {
  event.preventDefault();
  copyTopSearchIntoFilters();
  numberOfPetsToShow = petsShownAtFirst;
  showPets();
});

document.getElementById("clear-filters-button").addEventListener("click", function () {
  document.querySelectorAll('input[type="checkbox"]').forEach(function (checkbox) { checkbox.checked = false; });
  [sizeChips, ageChips, personalityChips].forEach(function (chipBox) { setSelectedChipValues(chipBox, []); });
  document.getElementById("search-kind").value = "Any";
  document.getElementById("search-age").value = "Any age";
  document.getElementById("search-place").value = "";
  showPets();
});

document.getElementById("load-more-button").addEventListener("click", function () {
  numberOfPetsToShow = numberOfPetsToShow + 6;
  showPets();
});

showPets();
