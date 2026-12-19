/* STAFF DASHBOARD */

const signedInUser = showStaffLayout("dashboard");
if (signedInUser) {
  document.querySelector(".dashboard-main").classList.add("pink-page");
  showDashboard();
}

function showDashboard() {
  const database = loadDatabase();
  const shelterId = signedInUser.shelterId;
  document.getElementById("greeting").textContent = getGreeting() + ", " + signedInUser.firstName;

  /* The three numbers at the top */
  const applications = getApplicationsForShelter(database, shelterId);
  const waitingApplications = applications.filter(function (application) {
    return application.status === "Pending" || application.status === "Under review";
  });
  const boardingNow = database.boardings.filter(function (boarding) {
    return boarding.shelterId === shelterId && boarding.status === "Currently Boarding";
  });
  const dueThisWeek = getVaccinationsForShelter(database, shelterId).filter(function (item) {
    return countDaysBetween(getTodayText(), item.vaccine.nextDue) <= 7;
  });
  document.getElementById("to-review-count").textContent = waitingApplications.length;
  document.getElementById("boarding-count").textContent = boardingNow.length;
  document.getElementById("vaccination-count").textContent = dueThisWeek.length;

  /* Applications table (latest 6) */
  document.getElementById("application-rows").innerHTML = applications.length === 0
    ? '<tr><td colspan="6" class="light-text">No applications yet.</td></tr>'
    : applications.slice(0, 6).map(function (application) { return createApplicationRowHtml(database, application, false); }).join("");

  /* Boarding requests waiting for a decision */
  const pendingBoardings = database.boardings.filter(function (boarding) {
    return boarding.shelterId === shelterId && boarding.status === "Pending";
  });
  document.getElementById("boarding-requests").innerHTML = pendingBoardings.length === 0
    ? '<p class="small-text light-text">No boarding requests waiting.</p>'
    : pendingBoardings.map(function (boarding) {
      return '<div class="detail-row" style="align-items: center;"><span><strong style="color: var(--text-main);">' + safeText(boarding.petName) + "</strong> · " + safeText(boarding.ownerName) + "<br>" +
        formatShortDate(boarding.dropOff) + " – " + formatShortDate(boarding.pickUp) + "</span>" +
        '<span class="row"><button class="button button-small button-white" data-decline="' + boarding.id + '">Decline</button><button class="button button-small" data-approve="' + boarding.id + '">Approve</button></span></div>';
    }).join("");
  document.querySelectorAll("[data-approve], [data-decline]").forEach(function (button) {
    button.addEventListener("click", function () {
      const freshDatabase = loadDatabase();
      const boarding = findBoardingById(freshDatabase, button.dataset.approve || button.dataset.decline);
      boarding.status = button.dataset.approve ? "Approved" : "Rejected";
      saveDatabase(freshDatabase);
      showToast(boarding.petName + "’s boarding request was " + (button.dataset.approve ? "approved." : "declined."));
      showDashboard();
    });
  });

  /* Care tasks done today */
  const tasks = database.careTasks;
  const doneTasks = tasks.filter(function (task) { return task.doneBy !== ""; }).length;
  document.getElementById("care-progress").innerHTML =
    '<p class="light-text small-text">' + doneTasks + " of " + tasks.length + " tasks done</p>" +
    '<div class="progress-bar"><div style="width: ' + (tasks.length ? (doneTasks / tasks.length) * 100 : 0) + '%"></div></div>';
}
