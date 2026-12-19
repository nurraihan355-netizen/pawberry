/* ADMIN GENERATE REPORTS PAGE */

const signedInUser = showAdminLayout("reports");
let lastReport = null;

if (signedInUser) {
  document.getElementById("date-pill").innerHTML = createDatePillHtml();
  const database = loadDatabase();
  document.getElementById("shelter-choice").innerHTML = '<option value="All">All shelters</option>' + database.shelters.map(function (shelter) {
    return '<option value="' + shelter.id + '">' + safeText(shelter.name) + "</option>";
  }).join("");
  document.getElementById("start-date").value = "2026-01-01";
  document.getElementById("end-date").value = getTodayText();
  document.getElementById("report-form").addEventListener("submit", function (event) {
    event.preventDefault();
    generateReport();
  });
}

// Build the report rows from the database using the chosen filters.
function generateReport() {
  const database = loadDatabase();
  const startDate = document.getElementById("start-date").value || "2000-01-01";
  const endDate = document.getElementById("end-date").value || "2100-01-01";
  const shelterChoice = document.getElementById("shelter-choice").value;
  const speciesChoice = document.getElementById("species-choice").value;
  const reportType = document.getElementById("report-type").value;
  const statusChoice = document.getElementById("status-choice").value;
  if (endDate < startDate) { showToast("The end date must be after the start date."); return; }

  function shelterName(shelterId) {
    const shelter = findShelterById(database, shelterId);
    return shelter ? shelter.name : "—";
  }

  let header;
  let rows;
  if (reportType === "Adoption Summary") {
    header = ["ID", "Adopter", "Pet", "Species", "Shelter", "Status", "Date"];
    rows = database.applications.filter(function (application) {
      const pet = findPetById(database, application.petId);
      return pet && application.submittedDate >= startDate && application.submittedDate <= endDate &&
        (shelterChoice === "All" || pet.shelterId === shelterChoice) &&
        (speciesChoice === "All species" || pet.species === speciesChoice) &&
        (statusChoice === "All statuses" || application.status === statusChoice);
    }).map(function (application) {
      const pet = findPetById(database, application.petId);
      return [application.id, application.applicantName, pet.name, pet.species, shelterName(pet.shelterId), application.status, formatDate(application.submittedDate)];
    });
  } else if (reportType === "Boarding Summary") {
    header = ["ID", "Pet", "Owner", "Shelter", "Drop-off", "Pick-up", "Status"];
    rows = database.boardings.filter(function (boarding) {
      return boarding.dropOff <= endDate && boarding.pickUp >= startDate && (shelterChoice === "All" || boarding.shelterId === shelterChoice);
    }).map(function (boarding) {
      return [boarding.id, boarding.petName, boarding.ownerName, shelterName(boarding.shelterId), formatDate(boarding.dropOff), formatDate(boarding.pickUp), boarding.status];
    });
  } else {
    header = ["Pet", "Species", "Breed", "Age", "Shelter", "Status", "Fee"];
    rows = database.pets.filter(function (pet) {
      return (shelterChoice === "All" || pet.shelterId === shelterChoice) && (speciesChoice === "All species" || pet.species === speciesChoice);
    }).map(function (pet) {
      return [pet.name, pet.species, pet.breed, pet.ageText, shelterName(pet.shelterId), pet.status, "$" + pet.fee];
    });
  }

  lastReport = {
    type: reportType, header: header, rows: rows,
    period: formatDate(startDate) + " – " + formatDate(endDate),
    filters: (shelterChoice === "All" ? "All shelters" : shelterName(shelterChoice)) + " · " + speciesChoice + " · " + statusChoice,
    generatedAt: new Date().toLocaleString()
  };

  document.getElementById("report-ready").innerHTML =
    '<div class="card card-blue row-between wrap"><div class="row"><span class="avatar avatar-dark">' + getIcon("report") + "</span>" +
    '<div><div class="badge badge-green">Report is ready</div><h3 style="margin: 6px 0 0;">' + safeText(reportType) + '</h3><div class="small-text light-text">' + rows.length + " records · " + safeText(lastReport.period) + " · Generated just now</div></div></div>" +
    '<div class="row"><button class="button button-white" id="preview-button">Preview report</button><button class="button button-white" id="download-button">' + getIcon("download", "icon-small") + ' Download CSV</button><button class="button" id="print-button">' + getIcon("printer", "icon-small") + " Print / save PDF</button></div></div>";
  document.getElementById("preview-button").addEventListener("click", showPreview);
  document.getElementById("download-button").addEventListener("click", function () {
    downloadCsvFile("pawberry-" + reportType.toLowerCase().replace(/ /g, "-") + ".csv", [header].concat(rows));
  });
  document.getElementById("print-button").addEventListener("click", printReport);
}

function createReportHtml() {
  const approvedCount = lastReport.rows.filter(function (row) { return row.indexOf("Approved") !== -1 || row.indexOf("Adopted") !== -1; }).length;
  return '<div style="font-family: DM Sans, Arial, sans-serif; color: #263d50;">' +
    '<div class="row-between"><strong style="font-size: 22px;">pawberry</strong><span class="small-text light-text">Generated ' + safeText(lastReport.generatedAt) + " · " + safeText(getFullName(signedInUser)) + ", Admin</span></div>" +
    '<div class="eyebrow" style="margin-top: 16px;">' + safeText(lastReport.type) + "</div>" +
    '<h2>Platform ' + safeText(lastReport.type) + " Report</h2>" +
    '<p class="small-text light-text">' + safeText(lastReport.period) + " · " + safeText(lastReport.filters) + "</p>" +
    '<div class="grid-two" style="margin: 14px 0;"><div class="stat-card background-blue"><div class="stat-label">Total records</div><div class="stat-number">' + lastReport.rows.length + "</div></div>" +
    (lastReport.type === "Adoption Summary" ? '<div class="stat-card background-green"><div class="stat-label">Approved or adopted</div><div class="stat-number">' + approvedCount + "</div></div>" : "") + "</div>" +
    "<table><thead><tr>" + lastReport.header.map(function (title) { return "<th>" + safeText(title) + "</th>"; }).join("") + "</tr></thead><tbody>" +
    (lastReport.rows.length === 0 ? '<tr><td colspan="7">No records match these filters.</td></tr>' :
      lastReport.rows.map(function (row) { return "<tr>" + row.map(function (cell) { return "<td>" + safeText(cell) + "</td>"; }).join("") + "</tr>"; }).join("")) +
    "</tbody></table>" +
    '<p class="small-text light-text" style="margin-top: 14px;">Source: Pawberry platform data</p></div>';
}

function showPreview() {
  const modal = openModal(createReportHtml() +
    '<div class="modal-buttons"><button class="button button-white" data-close-modal>Close</button><button class="button" id="modal-print-button">Print</button></div>');
  modal.querySelector(".modal-box").style.width = "900px";
  modal.querySelector("#modal-print-button").addEventListener("click", printReport);
}

// Open the report in a new window and print it (the browser can "Save as PDF").
function printReport() {
  const printWindow = window.open("", "_blank");
  if (!printWindow) { showToast("Please allow pop-ups to print the report."); return; }
  printWindow.document.write('<!DOCTYPE html><html><head><title>Pawberry report</title><link rel="stylesheet" href="css/style.css"></head><body style="padding: 30px; background: white;">' + createReportHtml() + "</body></html>");
  printWindow.document.close();
  printWindow.onload = function () { printWindow.print(); };
}
