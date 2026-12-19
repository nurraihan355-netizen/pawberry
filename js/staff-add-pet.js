/* STAFF ADD PET PAGE - add a new pet, or edit one (staff-add-pet.html?pet=milo) */

const signedInUser = showStaffLayout("pets");
let uploadedPhotos = [];

if (signedInUser) {
  startPetForm();
}

function startPetForm() {
  const database = loadDatabase();
  const petBeingEdited = findPetById(database, getPageParameter("pet"));
  const sexOptions = document.getElementById("sex-options");
  const temperamentOptions = document.getElementById("temperament-options");
  const goodWithOptions = document.getElementById("good-with-options");
  makeChipsSelectable(sexOptions, true);
  makeChipsSelectable(temperamentOptions, false);
  makeChipsSelectable(goodWithOptions, false);

  /* Editing: fill the form with the pet's details */
  if (petBeingEdited) {
    document.getElementById("page-title").textContent = "Edit " + petBeingEdited.name;
    document.getElementById("page-subtitle").textContent = "Changes appear on the public website straight away.";
    document.getElementById("save-button").textContent = "Save changes";
    document.getElementById("pet-name").value = petBeingEdited.name;
    document.getElementById("species").value = petBeingEdited.species;
    document.getElementById("breed").value = petBeingEdited.breed;
    document.getElementById("age-text").value = petBeingEdited.ageText;
    document.getElementById("age-group").value = petBeingEdited.ageGroup;
    document.getElementById("size").value = petBeingEdited.size;
    document.getElementById("weight").value = petBeingEdited.weight;
    document.getElementById("fee").value = petBeingEdited.fee;
    if (petBeingEdited.status !== "Adopted") { document.getElementById("status").value = petBeingEdited.status; }
    document.getElementById("tagline").value = petBeingEdited.tagline;
    document.getElementById("about").value = petBeingEdited.about;
    document.getElementById("energy").value = petBeingEdited.traits.Energy;
    document.getElementById("affection").value = petBeingEdited.traits.Affection;
    document.getElementById("independence").value = petBeingEdited.traits.Independence;
    document.getElementById("trainability").value = petBeingEdited.traits.Trainability;
    document.getElementById("neutered").checked = petBeingEdited.spayedOrNeutered === "Yes";
    document.getElementById("microchipped").checked = petBeingEdited.healthTags.indexOf("Microchipped") !== -1;
    document.getElementById("vet-checked").checked = petBeingEdited.healthTags.indexOf("Vet checked") !== -1;
    document.getElementById("kennel").value = petBeingEdited.kennel;
    document.getElementById("allergies").value = petBeingEdited.allergies;
    document.getElementById("staff-notes").value = petBeingEdited.staffNotes;
    setSelectedChipValues(sexOptions, [petBeingEdited.sex]);
    setSelectedChipValues(temperamentOptions, petBeingEdited.personality);
    setSelectedChipValues(goodWithOptions, petBeingEdited.goodWith);
    uploadedPhotos = [petBeingEdited.photo].concat(petBeingEdited.extraPhotos || []).filter(function (photo) { return photo; });
  }
  showPhotoPreviews();

  /* Photos */
  document.getElementById("photo-input").addEventListener("change", function (event) {
    const chosenFile = event.target.files[0];
    if (!chosenFile) { return; }
    readPictureFile(chosenFile, function (pictureText) {
      uploadedPhotos.push(pictureText);
      showPhotoPreviews();
    });
    event.target.value = "";
  });

  /* Save */
  document.getElementById("pet-form").addEventListener("submit", function (event) {
    event.preventDefault();
    const freshDatabase = loadDatabase();
    const shelter = findShelterById(freshDatabase, signedInUser.shelterId);
    const name = document.getElementById("pet-name").value.trim();
    const healthTags = [];
    if (document.getElementById("neutered").checked) { healthTags.push(document.getElementById("sex-options").querySelector(".selected").dataset.value === "Girl" ? "Spayed" : "Neutered"); }
    if (document.getElementById("microchipped").checked) { healthTags.push("Microchipped"); }
    if (document.getElementById("vet-checked").checked) { healthTags.push("Vet checked"); }
    const personality = getSelectedChipValues(temperamentOptions);
    const goodWith = getSelectedChipValues(goodWithOptions);

    // The values typed in the form
    const formValues = {
      name: name,
      species: document.getElementById("species").value,
      breed: document.getElementById("breed").value.trim(),
      ageText: document.getElementById("age-text").value.trim(),
      ageGroup: document.getElementById("age-group").value,
      sex: getSelectedChipValues(sexOptions)[0] || "Boy",
      size: document.getElementById("size").value,
      weight: document.getElementById("weight").value.trim() || "—",
      fee: Number(document.getElementById("fee").value) || 0,
      tagline: document.getElementById("tagline").value.trim(),
      about: document.getElementById("about").value.trim(),
      personality: personality,
      personalityTags: personality.length ? personality : ["Sweet"],
      goodWith: goodWith,
      goodWithText: goodWith.length ? goodWith.join(", ") : "Ask the shelter",
      traits: {
        Energy: Number(document.getElementById("energy").value),
        Affection: Number(document.getElementById("affection").value),
        Independence: Number(document.getElementById("independence").value),
        Trainability: Number(document.getElementById("trainability").value)
      },
      healthTags: healthTags,
      spayedOrNeutered: document.getElementById("neutered").checked ? "Yes" : "Not yet",
      microchip: document.getElementById("microchipped").checked ? "On file" : "Not chipped",
      kennel: document.getElementById("kennel").value.trim() || "—",
      allergies: document.getElementById("allergies").value.trim() || "None known",
      staffNotes: document.getElementById("staff-notes").value.trim(),
      photo: uploadedPhotos[0] || "",
      extraPhotos: uploadedPhotos.slice(1)
    };

    let savedPetId;
    if (petBeingEdited) {
      const savedPet = findPetById(freshDatabase, petBeingEdited.id);
      Object.assign(savedPet, formValues);
      if (savedPet.status !== "Adopted") { savedPet.status = document.getElementById("status").value; }
      savedPetId = savedPet.id;
    } else {
      const today = new Date();
      const newPet = Object.assign({
        id: createIdFromName(name),
        shelterId: signedInUser.shelterId,
        location: shelter.city,
        distance: 3,
        status: document.getElementById("status").value,
        vaccinations: [], medications: [], foodPlan: [], exercise: [],
        waterAndTreats: "Fresh water always",
        arrived: getTodayText(),
        assignedTo: signedInUser.firstName + " " + signedInUser.lastName[0] + ".",
        healthStatus: "Healthy & happy",
        joinedFamily: shortMonthNames[today.getMonth()] + " " + today.getFullYear()
      }, formValues);
      freshDatabase.pets.push(newPet);
      freshDatabase.activities.unshift({ title: "Pet profile added", message: shelter.name + " added " + name + ".", time: "Just now" });
      savedPetId = newPet.id;
    }

    try {
      saveDatabase(freshDatabase);
    } catch (error) {
      showToast("The photos are too big to save. Please use fewer or smaller photos.");
      return;
    }
    window.location.href = "staff-pet-details.html?pet=" + savedPetId;
  });
}

function showPhotoPreviews() {
  const previewRow = document.getElementById("photo-preview");
  previewRow.innerHTML = uploadedPhotos.map(function (photo, index) {
    return '<div style="position: relative;"><img src="' + photo + '" alt="">' +
      '<button type="button" class="heart-button" style="width: 24px; height: 24px; top: 4px; right: 4px;" data-remove-photo="' + index + '" title="Remove" aria-label="Remove">' + getIcon("close", "icon-small") + "</button>" +
      (index === 0 ? '<span class="badge" style="position: absolute; left: 4px; bottom: 4px;">Cover</span>' : "") + "</div>";
  }).join("");
  previewRow.querySelectorAll("[data-remove-photo]").forEach(function (button) {
    button.addEventListener("click", function () {
      uploadedPhotos.splice(Number(button.dataset.removePhoto), 1);
      showPhotoPreviews();
    });
  });
}
