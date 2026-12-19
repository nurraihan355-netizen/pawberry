/* HOME PAGE */

showPublicHeader("", true);

document.getElementById("arrow-one").innerHTML = getIcon("arrowRight", "icon-small");
document.getElementById("arrow-two").innerHTML = getIcon("arrowRight", "icon-small");

// Show three pets that have photos
const database = loadDatabase();
const petsWithPhotos = getAdoptablePets(database).filter(function (pet) {
  return pet.photo !== "" && pet.id !== "biscuit-and-pip" && pet.id !== "oliver";
});
const featuredPetsBox = document.getElementById("featured-pets");
featuredPetsBox.innerHTML = petsWithPhotos.slice(0, 3).map(function (pet) {
  return createPetCardHtml(pet);
}).join("");
connectHeartButtons(featuredPetsBox);

// Search form: go to the find a pet page with the choices in the address
document.getElementById("search-form").addEventListener("submit", function (event) {
  event.preventDefault();
  const kind = document.getElementById("search-kind").value;
  const place = document.getElementById("search-place").value.trim();
  const age = document.getElementById("search-age").value;
  window.location.href = "find-a-pet.html?kind=" + encodeURIComponent(kind) + "&place=" + encodeURIComponent(place) + "&age=" + encodeURIComponent(age);
});

document.getElementById("faq-link").addEventListener("click", function (event) {
  event.preventDefault();
  showAdoptionQuestions();
});

document.getElementById("about-link").addEventListener("click", function (event) {
  event.preventDefault();
  openModal("<h3>About Pawberry</h3><p class=\"light-text\">Pawberry connects adopters with trusted shelters and rescues. Shelters list their pets, adopters take a short match quiz, and our team keeps every step kind, clear and safe.</p><div class=\"modal-buttons\"><button class=\"button\" data-close-modal>Close</button></div>");
});
