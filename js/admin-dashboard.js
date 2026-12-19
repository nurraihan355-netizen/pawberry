/* ADMIN OVERVIEW (dashboard) */

const signedInUser = showAdminLayout("dashboard");
if (signedInUser) {
  showOverview();
}

function showOverview() {
  const database = loadDatabase();
  document.getElementById("greeting").textContent = getGreeting() + ", " + signedInUser.firstName;
  document.getElementById("date-pill").innerHTML = createDatePillHtml();

  /* Numbers */
  const adopters = database.users.filter(function (user) { return user.role === "adopter"; });
  const staff = database.users.filter(function (user) { return user.role === "staff"; });
  const activeShelters = database.shelters.filter(function (shelter) { return shelter.status === "Active"; });
  const availablePets = database.pets.filter(function (pet) { return pet.status !== "Adopted"; });
  const adoptedPets = database.pets.filter(function (pet) { return pet.status === "Adopted"; });
  const pendingApplications = database.applications.filter(function (application) { return application.status === "Pending" || application.status === "Under review"; });
  const activeBoarding = database.boardings.filter(function (boarding) { return boarding.status === "Currently Boarding"; });
  const boardingShelters = new Set(activeBoarding.map(function (boarding) { return boarding.shelterId; })).size;
  const placementRate = database.pets.length ? Math.round((adoptedPets.length / database.pets.length) * 100) : 0;
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const newUsers = database.users.filter(function (user) { return user.joinedDate >= writeDate(thirtyDaysAgo); }).length;

  const cards = [
    ["Total Users", database.users.length, "+" + newUsers + " in the last 30 days", "background-pink", "users", "admin-users.html"],
    ["Total Adopters", adopters.length, Math.round((adopters.length / database.users.length) * 100) + "% of all users", "background-blue", "paw", "admin-users.html"],
    ["Shelter Staff", staff.length, "Across " + database.shelters.length + " shelters", "background-yellow", "userPlus", "admin-staff.html"],
    ["Total Shelters", database.shelters.length, activeShelters.length + " active", "background-lavender", "building", "admin-shelters.html"],
    ["Total Pets", database.pets.length, "All registered pets", "background-blue", "paw", "admin-statistics.html"],
    ["Available Pets", availablePets.length, "Ready for adoption", "background-green", "check", "admin-statistics.html"],
    ["Adopted Pets", adoptedPets.length, placementRate + "% placement rate", "background-pink", "activity", "admin-statistics.html"],
    ["Pending Applications", pendingApplications.length, pendingApplications.filter(function (application) { return application.status === "Pending"; }).length + " need review", "background-yellow", "clipboard", "admin-reports.html"],
    ["Active Boarding", activeBoarding.length, "Across " + boardingShelters + " shelters", "background-lavender", "calendar", "admin-boarding.html"]
  ];
  document.getElementById("stat-cards").innerHTML = cards.map(function (card) {
    return '<a class="stat-card ' + card[3] + '" href="' + card[5] + '" style="color: inherit; text-decoration: none; border: 1px solid rgba(0,0,0,0.04);">' +
      '<div class="row-between"><span class="small-text bold-text">' + card[0] + '</span><span class="avatar" style="width: 32px; height: 32px; background: white;">' + getIcon(card[4], "icon-small") + "</span></div>" +
      '<div class="stat-number">' + card[1].toLocaleString() + '</div><div class="stat-label small-text">' + card[2] + "</div></a>";
  }).join("");

  /* Charts */
  const statistics = database.platformStatistics;
  document.getElementById("monthly-chart").innerHTML = createLineChartHtml(statistics.monthNames, statistics.monthlyAdoptions);
  const dogs = database.pets.filter(function (pet) { return pet.species === "Dog"; }).length;
  const cats = database.pets.filter(function (pet) { return pet.species === "Cat"; }).length;
  document.getElementById("species-chart").innerHTML = createDonutHtml(
    [{ label: "Dogs", value: dogs }, { label: "Cats", value: cats }, { label: "Other", value: database.pets.length - dogs - cats }],
    database.pets.length, "pets");

  /* Application status bars */
  const totalApplications = database.applications.length || 1;
  function percentWith(statusList) {
    return Math.round((database.applications.filter(function (application) { return statusList.indexOf(application.status) !== -1; }).length / totalApplications) * 100);
  }
  const approved = percentWith(["Approved", "Adopted"]);
  const pending = percentWith(["Pending", "Under review"]);
  const rejected = percentWith(["Rejected"]);
  document.getElementById("status-bars").innerHTML = createBarListHtml(
    [["Approved", approved, approved + "%"], ["Pending", pending, pending + "%"], ["Rejected", rejected, rejected + "%"]],
    ["#9cc3a4", "#e9c27a", "#e8a8b8"]);

  /* Top shelters */
  document.getElementById("top-shelters").innerHTML = statistics.shelterAdoptions.slice(0, 4).map(function (row, index) {
    const successRate = 92 - index * 4;
    return '<div class="detail-row" style="align-items: center;"><span class="row" style="color: var(--text-main);"><span class="number-circle pink">' + (index + 1) + "</span>" +
      '<span><strong class="small-text">' + safeText(row[0]) + '</strong><br><span class="small-text light-text" style="font-weight: 400;">' + Math.round(row[1] / 9) + " successful adoptions</span></span></span><span>" + successRate + "%</span></div>";
  }).join("");

  /* Activities */
  document.getElementById("activity-list").innerHTML = database.activities.slice(0, 5).map(function (activity) {
    return '<div class="detail-row" style="flex-direction: column; gap: 2px;"><strong style="color: var(--text-main); text-align: left;">' + safeText(activity.title) + '</strong><span class="small-text" style="text-align: left; font-weight: 400;">' + safeText(activity.message) + '</span><span class="small-text light-text" style="text-align: left; font-weight: 400;">' + safeText(activity.time) + "</span></div>";
  }).join("");

  /* Boarding requests */
  document.getElementById("boarding-rows").innerHTML = database.boardings.slice(0, 5).map(function (boarding) {
    const shelter = findShelterById(database, boarding.shelterId);
    return "<tr><td>" + boarding.id + "</td><td><strong>" + safeText(boarding.petName) + "</strong></td><td>" + safeText(boarding.ownerName) + "</td><td>" + safeText(shelter ? shelter.name : "") + "</td>" +
      "<td>" + formatShortDate(boarding.dropOff) + " – " + formatShortDate(boarding.pickUp) + "</td><td>" + createBadge(boarding.status) + "</td></tr>";
  }).join("");
}
