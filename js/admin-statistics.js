/* ADMIN ADOPTION STATISTICS PAGE */

const signedInUser = showAdminLayout("statistics");
if (signedInUser) {
  document.getElementById("date-pill").innerHTML = createDatePillHtml();
  const database = loadDatabase();
  document.getElementById("shelter-filter").innerHTML = '<option value="All">All shelters</option>' + database.platformStatistics.shelterAdoptions.map(function (row, index) {
    return '<option value="' + index + '">' + safeText(row[0]) + "</option>";
  }).join("");
  document.getElementById("period-filter").addEventListener("change", showStatistics);
  document.getElementById("shelter-filter").addEventListener("change", showStatistics);
  showStatistics();
}

function showStatistics() {
  const database = loadDatabase();
  const statistics = database.platformStatistics;
  const months = Number(document.getElementById("period-filter").value);
  const shelterChoice = document.getElementById("shelter-filter").value;

  // When one shelter is chosen, scale the platform numbers by that shelter's share.
  const allShelterTotal = statistics.shelterAdoptions.reduce(function (sum, row) { return sum + row[1]; }, 0);
  const share = shelterChoice === "All" ? 1 : statistics.shelterAdoptions[Number(shelterChoice)][1] / allShelterTotal;
  const monthNames = statistics.monthNames.slice(-months);
  const monthValues = statistics.monthlyAdoptions.slice(-months).map(function (value) { return Math.round(value * share); });

  // Real applications from the website are added to the platform totals.
  const decided = database.applications.filter(function (application) { return application.status !== "Pending" && application.status !== "Under review"; });
  const approvedNow = database.applications.filter(function (application) { return application.status === "Approved" || application.status === "Adopted"; }).length;
  const totalAdoptions = Math.round((statistics.speciesAdoptions.Dogs + statistics.speciesAdoptions.Cats + statistics.speciesAdoptions.Other) * share * (months / 12)) + approvedNow;
  const successRate = decided.length ? Math.round((approvedNow / decided.length) * 100) : 82;

  document.getElementById("summary-cards").innerHTML = [
    ["Total Adoptions", totalAdoptions.toLocaleString(), "↑ 12.4% vs previous period", "background-blue"],
    ["Success Rate", successRate + "%", "Approved out of decided applications", "background-green"],
    ["Avg. Approval Time", "8.2 days", "1.4 days faster", "background-yellow"]
  ].map(function (card) {
    return '<div class="stat-card ' + card[3] + '"><div class="small-text bold-text">' + card[0] + '</div><div class="stat-number">' + card[1] + '</div><div class="stat-label small-text">' + card[2] + "</div></div>";
  }).join("");

  const shelterName = shelterChoice === "All" ? "All shelters" : statistics.shelterAdoptions[Number(shelterChoice)][0];
  document.getElementById("chart-eyebrow").textContent = document.getElementById("period-filter").selectedOptions[0].textContent + " · " + shelterName;
  document.getElementById("trend-chart").innerHTML = createLineChartHtml(monthNames, monthValues);

  const species = statistics.speciesAdoptions;
  document.getElementById("species-chart").innerHTML = createDonutHtml([
    { label: "Dogs", value: species.Dogs }, { label: "Cats", value: species.Cats }, { label: "Other", value: species.Other }
  ], Math.round((species.Dogs + species.Cats + species.Other) * share).toLocaleString(), "adoptions");

  document.getElementById("shelter-bars").innerHTML = createBarListHtml(statistics.shelterAdoptions.map(function (row) { return [row[0], row[1]]; }));

  const total = database.applications.length || 1;
  function countWith(statusList) { return database.applications.filter(function (application) { return statusList.indexOf(application.status) !== -1; }).length; }
  document.getElementById("decision-chart").innerHTML = createDonutHtml([
    { label: "Approved", value: countWith(["Approved", "Adopted"]) }, { label: "Pending", value: countWith(["Pending", "Under review"]) }, { label: "Rejected", value: countWith(["Rejected"]) }
  ], total, "reviewed");

  document.getElementById("updated-text").textContent = "Updated " + new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}
