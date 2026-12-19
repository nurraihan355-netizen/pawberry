/* STAFF PETS PAGE - all pets at the staff member's shelter */

const signedInUser = showStaffLayout("pets");
if (signedInUser) {
  document.getElementById("search-box").addEventListener("input", showPets);
  document.getElementById("status-filter").addEventListener("change", showPets);
  showPets();
}

function showPets() {
  const database = loadDatabase();
  const shelterPets = database.pets.filter(function (pet) { return pet.shelterId === signedInUser.shelterId; });
  const searchText = document.getElementById("search-box").value.trim().toLowerCase();
  const statusChoice = document.getElementById("status-filter").value;

  const shownPets = shelterPets.filter(function (pet) {
    const matchesSearch = searchText === "" || pet.name.toLowerCase().indexOf(searchText) !== -1 || pet.breed.toLowerCase().indexOf(searchText) !== -1;
    const matchesStatus = statusChoice === "All" ? pet.status !== "Adopted" : pet.status === statusChoice;
    return matchesSearch && matchesStatus;
  });

  const activeCount = shelterPets.filter(function (pet) { return pet.status !== "Adopted"; }).length;
  document.getElementById("pet-count").textContent = activeCount + " family members";

  document.getElementById("pet-list").innerHTML = shownPets.length === 0
    ? '<div class="empty-message" style="grid-column: 1 / -1;">No pets found.</div>'
    : shownPets.map(function (pet) {
      const healthBadge = pet.vaccinations.some(function (vaccine) { return getVaccinationStatus(vaccine.nextDue) !== "Up to date"; })
        ? "Vaccination due" : pet.healthStatus;
      return '<div class="pet-card">' +
        '<div class="pet-card-picture" style="height: 170px;">' + createPetPictureHtml(pet) + createBadge(healthBadge) + "</div>" +
        '<div class="pet-card-body"><h3>' + safeText(pet.name) + "</h3>" +
        '<div class="meta">' + safeText(pet.breed) + " · " + safeText(pet.ageText) + " · " + safeText(pet.sex === "Boy" ? "Male" : "Female") + "</div>" +
        '<span class="badge badge-blue">' + safeText(pet.tagline) + "</span>" +
        '<div class="location">' + getIcon("paw", "icon-small") + "Joined the family " + safeText(pet.joinedFamily) + "</div>" +
        '<a class="button button-white button-full" style="margin-top: 14px;" href="staff-pet-details.html?pet=' + pet.id + '">View profile ' + getIcon("arrowRight", "icon-small") + "</a>" +
        "</div></div>";
    }).join("");
}
