/* STAFF APPLICATIONS PAGE - list with filters */

const signedInUser = showStaffLayout("applications");
let chosenStatus = getPageParameter("status") || "All";

if (signedInUser) {
  const statusTabs = document.getElementById("status-tabs");
  makeChipsSelectable(statusTabs, true);
  setSelectedChipValues(statusTabs, [chosenStatus]);
  statusTabs.addEventListener("change", function () {
    chosenStatus = getSelectedChipValues(statusTabs)[0];
    showApplications();
  });
  document.getElementById("search-box").addEventListener("input", showApplications);
  showApplications();
}

function showApplications() {
  const database = loadDatabase();
  const applications = getApplicationsForShelter(database, signedInUser.shelterId);
  const thisMonth = getTodayText().slice(0, 7);

  document.getElementById("pending-count").textContent = applications.filter(function (application) {
    return application.status === "Pending" || application.status === "Under review";
  }).length;
  document.getElementById("approved-count").textContent = applications.filter(function (application) {
    return (application.status === "Approved" || application.status === "Adopted") && (application.decisionDate || application.submittedDate).slice(0, 7) === thisMonth;
  }).length;
  document.getElementById("rejected-count").textContent = applications.filter(function (application) {
    return application.status === "Rejected" && (application.decisionDate || application.submittedDate).slice(0, 7) === thisMonth;
  }).length;

  const searchText = document.getElementById("search-box").value.trim().toLowerCase();
  const shownApplications = applications.filter(function (application) {
    const pet = findPetById(database, application.petId);
    const matchesStatus = chosenStatus === "All" || application.status === chosenStatus;
    const matchesSearch = searchText === "" || application.applicantName.toLowerCase().indexOf(searchText) !== -1 || (pet && pet.name.toLowerCase().indexOf(searchText) !== -1);
    return matchesStatus && matchesSearch;
  });

  document.getElementById("application-rows").innerHTML = shownApplications.length === 0
    ? '<tr><td colspan="7" class="light-text">No applications found.</td></tr>'
    : shownApplications.map(function (application) { return createApplicationRowHtml(database, application, true); }).join("");
}
