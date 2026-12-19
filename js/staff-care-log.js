/* STAFF CARE LOG PAGE - today's feeding, medication and exercise tasks */

const signedInUser = showStaffLayout("care-log");
const myInitials = signedInUser ? getInitials(getFullName(signedInUser)) : "";

if (signedInUser) {
  fillPetChoices();
  document.getElementById("pet-filter").addEventListener("change", showTasks);
  document.getElementById("quick-entry-form").addEventListener("submit", addQuickEntry);
  document.getElementById("new-day-button").addEventListener("click", function () {
    askToConfirm("Start a new day?", "Every task will be marked as not done, ready for tomorrow. Quick entries you added stay on the list.", "Start new day", function () {
      const freshDatabase = loadDatabase();
      freshDatabase.careTasks.forEach(function (task) { task.doneBy = ""; });
      saveDatabase(freshDatabase);
      showTasks();
    });
  });
  const now = new Date();
  document.getElementById("entry-time").value = String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0");
  showTasks();
}

// Pets for the drop-down lists: shelter pets and pets boarding at the shelter.
function getPetNames(database) {
  const names = getPetsForShelter(database, signedInUser.shelterId).map(function (pet) { return pet.name; });
  database.boardings.forEach(function (boarding) {
    if (boarding.shelterId === signedInUser.shelterId && ["Approved", "Currently Boarding"].indexOf(boarding.status) !== -1 && names.indexOf(boarding.petName) === -1) {
      names.push(boarding.petName);
    }
  });
  return names;
}

function fillPetChoices() {
  const names = getPetNames(loadDatabase());
  document.getElementById("pet-filter").innerHTML = '<option value="All">All pets</option>' + names.map(function (name) { return "<option>" + safeText(name) + "</option>"; }).join("");
  document.getElementById("entry-pet").innerHTML = names.map(function (name) { return "<option>" + safeText(name) + "</option>"; }).join("");
}

// If the pet is boarding, also add the entry to the owner's care log so they can see it.
function copyToBoardingCareLog(database, task) {
  const boarding = database.boardings.find(function (item) {
    return item.petName === task.petName && item.shelterId === signedInUser.shelterId && ["Approved", "Currently Boarding"].indexOf(item.status) !== -1;
  });
  if (!boarding) { return; }
  const hour = Number(task.time.split(":")[0]);
  const minutes = task.time.split(":")[1] || "00";
  const timeText = ((hour + 11) % 12 + 1) + ":" + minutes + (hour < 12 ? " AM" : " PM");
  boarding.careLog.unshift({ date: getTodayText(), time: timeText, title: task.description, type: task.category, description: task.description, by: signedInUser.firstName + " " + signedInUser.lastName[0] + "." });
}

function showTasks() {
  const database = loadDatabase();
  const chosenPet = document.getElementById("pet-filter").value;
  const tasks = database.careTasks;
  const doneCount = tasks.filter(function (task) { return task.doneBy !== ""; }).length;
  const today = new Date();
  document.getElementById("date-line").textContent = longDayNames[today.getDay()] + " " + today.getDate() + " " + longMonthNames[today.getMonth()] + " · " + doneCount + " of " + tasks.length + " tasks done";

  const categories = ["Feeding", "Medication", "Exercise"];
  document.getElementById("task-groups").innerHTML = categories.map(function (category, categoryIndex) {
    const categoryTasks = tasks.filter(function (task) {
      return task.category === category && (chosenPet === "All" || task.petName === chosenPet);
    }).sort(function (first, second) { return Number(first.time.replace(":", ".")) - Number(second.time.replace(":", ".")); });
    return '<div class="card"><div class="card-title"><span class="number-circle' + (categoryIndex === 1 ? " pink" : "") + '">0' + (categoryIndex + 1) + "</span><h3>" + category + "</h3></div>" +
      (categoryTasks.length === 0 ? '<p class="small-text light-text">No tasks.</p>' :
        categoryTasks.map(function (task) {
          return '<label class="detail-row" style="align-items: center; cursor: pointer;">' +
            '<span class="row" style="color: var(--text-main);"><input type="checkbox" data-task-id="' + task.id + '"' + (task.doneBy ? " checked" : "") + ' style="width: 18px; height: 18px; accent-color: var(--navy);">' +
            "<strong>" + safeText(task.petName) + '</strong><span class="light-text">· ' + safeText(task.description) + "</span></span>" +
            '<span class="row"><span class="small-text">' + safeText(task.time) + '</span><span class="avatar" style="width: 28px; height: 28px; font-size: 10px; background: ' + (task.doneBy ? "var(--blue)" : "transparent") + ';">' + (task.doneBy || "–") + "</span></span></label>";
        }).join("")) + "</div>";
  }).join("");

  document.querySelectorAll("[data-task-id]").forEach(function (checkbox) {
    checkbox.addEventListener("change", function () {
      const freshDatabase = loadDatabase();
      const task = freshDatabase.careTasks.find(function (item) { return item.id === checkbox.dataset.taskId; });
      task.doneBy = checkbox.checked ? myInitials : "";
      if (checkbox.checked) { copyToBoardingCareLog(freshDatabase, task); }
      saveDatabase(freshDatabase);
      showTasks();
    });
  });

  /* Needs attention: medication that should have been given already */
  const nowNumber = today.getHours() + today.getMinutes() / 100;
  const lateMedication = tasks.filter(function (task) {
    return task.category === "Medication" && !task.doneBy && Number(task.time.replace(":", ".")) < nowNumber;
  });
  const attentionCard = document.getElementById("attention-card");
  if (lateMedication.length === 0) {
    attentionCard.innerHTML = "<h4>All on track</h4><p class=\"small-text light-text\">No late medication right now.</p>";
  } else {
    const firstLate = lateMedication[0];
    const pet = database.pets.find(function (item) { return item.name === firstLate.petName; });
    attentionCard.innerHTML = "<h4>Needs attention</h4><p class=\"small-text\">" + safeText(firstLate.petName) + "'s " + safeText(firstLate.time) + " " + safeText(firstLate.description.toLowerCase()) + " has not been marked as given yet.</p>" +
      (pet ? '<a class="small-text bold-text" href="staff-pet-details.html?pet=' + pet.id + '">Open ' + safeText(pet.name) + "'s profile</a>" : "") +
      (lateMedication.length > 1 ? '<p class="small-text light-text" style="margin-top: 8px;">+ ' + (lateMedication.length - 1) + " more late</p>" : "");
  }
}

function addQuickEntry(event) {
  event.preventDefault();
  const freshDatabase = loadDatabase();
  const task = {
    id: "task-" + Date.now(),
    category: document.getElementById("entry-type").value,
    petName: document.getElementById("entry-pet").value,
    description: document.getElementById("entry-notes").value.trim(),
    time: document.getElementById("entry-time").value.replace(/^0/, ""),
    doneBy: document.getElementById("entry-done").checked ? myInitials : ""
  };
  freshDatabase.careTasks.push(task);
  if (task.doneBy) { copyToBoardingCareLog(freshDatabase, task); }
  saveDatabase(freshDatabase);
  document.getElementById("entry-notes").value = "";
  showToast("Entry logged for " + task.petName + ".");
  showTasks();
}
