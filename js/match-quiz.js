/* MATCH QUIZ PAGE - asks about the adopter's life, then shows matching pets */

showSmallFooter();

const optionGroups = {
  age: document.getElementById("age-options"),
  size: document.getElementById("size-options"),
  personality: document.getElementById("personality-options"),
  petParent: document.getElementById("pet-parent-options"),
  activity: document.getElementById("activity-options"),
  vetCover: document.getElementById("vet-cover-options"),
  commitment: document.getElementById("commitment-options")
};

// Personality allows many choices; the others allow only one.
Object.keys(optionGroups).forEach(function (groupName) {
  makeChipsSelectable(optionGroups[groupName], groupName !== "personality");
});

// Only show "Tell us about your current pets" when the answer is Yes.
optionGroups.petParent.addEventListener("change", function () {
  const isPetParent = getSelectedChipValues(optionGroups.petParent)[0] === "Yes";
  document.getElementById("current-pets-field").classList.toggle("hidden", !isPetParent);
});

// If the user already took the quiz, fill in their old answers.
const oldAnswers = getMatchAnswers();
if (oldAnswers) {
  document.getElementById("pet-type").value = oldAnswers.petType;
  document.getElementById("breeds").value = oldAnswers.breeds;
  document.getElementById("location").value = oldAnswers.location;
  document.getElementById("home-type").value = oldAnswers.homeType;
  document.getElementById("pets-allowed").value = oldAnswers.petsAllowed;
  document.getElementById("outdoor-space").value = oldAnswers.outdoorSpace;
  document.getElementById("children").value = oldAnswers.children;
  document.getElementById("current-pets").value = oldAnswers.currentPets;
  document.getElementById("daily-time").value = oldAnswers.dailyTime;
  document.getElementById("alone-time").value = oldAnswers.aloneTime;
  document.getElementById("grooming").value = oldAnswers.grooming;
  document.getElementById("budget").value = oldAnswers.budget;
  document.getElementById("experience").value = oldAnswers.experience;
  setSelectedChipValues(optionGroups.age, [oldAnswers.age]);
  setSelectedChipValues(optionGroups.size, [oldAnswers.size]);
  setSelectedChipValues(optionGroups.personality, oldAnswers.personality);
  setSelectedChipValues(optionGroups.petParent, [oldAnswers.petParent]);
  setSelectedChipValues(optionGroups.activity, [oldAnswers.activity]);
  setSelectedChipValues(optionGroups.vetCover, [oldAnswers.vetCover]);
  setSelectedChipValues(optionGroups.commitment, [oldAnswers.commitment]);
  optionGroups.petParent.dispatchEvent(new Event("change"));
}

document.getElementById("match-quiz-form").addEventListener("submit", function (event) {
  event.preventDefault();

  // Every one-choice group must have an answer.
  const requiredGroups = ["age", "size", "petParent", "activity", "vetCover", "commitment"];
  for (let index = 0; index < requiredGroups.length; index++) {
    if (getSelectedChipValues(optionGroups[requiredGroups[index]]).length === 0) {
      showToast("Please answer every question before finding your matches.");
      optionGroups[requiredGroups[index]].scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
  }

  const answers = {
    petType: document.getElementById("pet-type").value,
    breeds: document.getElementById("breeds").value.trim(),
    age: getSelectedChipValues(optionGroups.age)[0],
    size: getSelectedChipValues(optionGroups.size)[0],
    personality: getSelectedChipValues(optionGroups.personality),
    location: document.getElementById("location").value.trim(),
    homeType: document.getElementById("home-type").value,
    petsAllowed: document.getElementById("pets-allowed").value,
    outdoorSpace: document.getElementById("outdoor-space").value,
    children: document.getElementById("children").value,
    petParent: getSelectedChipValues(optionGroups.petParent)[0],
    currentPets: document.getElementById("current-pets").value.trim(),
    dailyTime: document.getElementById("daily-time").value,
    aloneTime: document.getElementById("alone-time").value,
    activity: getSelectedChipValues(optionGroups.activity)[0],
    grooming: document.getElementById("grooming").value,
    budget: document.getElementById("budget").value,
    experience: document.getElementById("experience").value,
    vetCover: getSelectedChipValues(optionGroups.vetCover)[0],
    commitment: getSelectedChipValues(optionGroups.commitment)[0]
  };

  saveMatchAnswers(answers);
  window.location.href = "your-matches.html";
});
