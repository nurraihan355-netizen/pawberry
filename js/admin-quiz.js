/* ADMIN QUIZ QUESTION MANAGEMENT PAGE
   Admins add, edit and delete the eligibility quiz questions.
   The eligibility quiz page reads these same questions. */

const signedInUser = showAdminLayout("quiz");

// Sample questions used by the "demo generator".
const sampleQuestions = {
  "Responsible pet care": [
    { question: "How would you plan for your pet's care during a long work trip?", options: ["Book a trusted sitter or boarding early", "Ask a neighbour on the day", "Leave extra food out", "Not sure yet"] },
    { question: "What would you do if your pet stopped eating for a day?", options: ["Call the vet for advice", "Watch closely and try again later", "Offer human food instead", "Wait a week"] },
    { question: "How often would you groom and check your pet's coat?", options: ["Every week", "Every month", "Only when it looks messy", "Never"] }
  ],
  "Home safety": [
    { question: "Where would you keep cleaning products and medicines?", options: ["Locked or high cupboards", "On a low shelf", "Wherever is handy", "I haven't thought about it"] },
    { question: "How would you stop your pet escaping through open doors?", options: ["Gates and a family routine", "Keep an eye out", "Hope it doesn't happen", "Not a concern"] },
    { question: "Which houseplants would you check before bringing a pet home?", options: ["All of them, for toxicity", "Only the big ones", "None", "I'd ask the shelter"] }
  ],
  "Daily routine": [
    { question: "How much daily exercise can you give an energetic dog?", options: ["More than an hour", "30 to 60 minutes", "Under 30 minutes", "None"] },
    { question: "Who will feed the pet at regular times each day?", options: ["Me, on a set schedule", "Whoever remembers", "Free feeding all day", "Not decided"] },
    { question: "How would you keep a pet busy while you are at work?", options: ["Puzzle toys and a midday visit", "Leave the TV on", "Nothing special", "Not sure"] }
  ],
  "Health and vet care": [
    { question: "Do you already have a local vet in mind?", options: ["Yes, registered already", "I have one in mind", "I'll look when needed", "No"] },
    { question: "How would you keep vaccinations up to date?", options: ["Calendar reminders from the vet", "When I remember", "Only if the pet is ill", "I don't think they're needed"] },
    { question: "What would you do about fleas and worms?", options: ["Regular treatment on a schedule", "Treat when I notice them", "Home remedies only", "Nothing"] }
  ]
};
const samplePoints = [7, 4, 1, 0];

if (signedInUser) {
  document.getElementById("date-pill").innerHTML = createDatePillHtml();
  document.getElementById("add-question-button").addEventListener("click", function () { openQuestionForm(null); });
  document.getElementById("generator-form").addEventListener("submit", generateQuestions);
  showQuestions();
}

// Add up the highest score a person could get from all the questions.
function getTotalPoints(questions) {
  let total = 0;
  questions.forEach(function (question) {
    let highest = 0;
    question.options.forEach(function (option) { if (Number(option.points) > highest) { highest = Number(option.points); } });
    total = total + highest;
  });
  return total;
}

function showQuestions() {
  const database = loadDatabase();
  const questions = database.quizQuestions;
  const totalPoints = getTotalPoints(questions);
  document.getElementById("question-count").textContent = questions.length + " eligibility questions";
  document.getElementById("points-text").textContent = "Questions are scored out of " + totalPoints + " total points. Adopters need 70% to pass.";

  if (questions.length === 0) {
    document.getElementById("question-list").innerHTML = '<div class="card light-text">No questions yet. Add one or use the demo generator.</div>';
    return;
  }

  let listHtml = "";
  questions.forEach(function (question, index) {
    let highest = 0;
    question.options.forEach(function (option) { if (Number(option.points) > highest) { highest = Number(option.points); } });
    const optionsHtml = question.options.map(function (option) {
      return '<span class="chip" style="cursor: default;">' + safeText(option.text) + " · " + option.points + " pts</span>";
    }).join(" ");
    listHtml +=
      '<div class="card" style="margin-bottom: 12px;"><div class="row-between">' +
      '<div><div class="small-text light-text">Question ' + (index + 1) + " · " + safeText(question.category) + " · up to " + highest + " points</div>" +
      '<h4 style="margin: 4px 0 10px;">' + safeText(question.question) + "</h4></div>" +
      '<div class="row"><button class="button button-small button-white" data-edit="' + question.id + '">Edit</button>' +
      '<button class="button button-small button-red" data-delete="' + question.id + '">Delete</button></div></div>' +
      '<div class="row wrap">' + optionsHtml + "</div></div>";
  });
  document.getElementById("question-list").innerHTML = listHtml;

  document.querySelectorAll("[data-edit]").forEach(function (button) {
    button.addEventListener("click", function () { openQuestionForm(button.dataset.edit); });
  });
  document.querySelectorAll("[data-delete]").forEach(function (button) {
    button.addEventListener("click", function () {
      askToConfirm("Delete this question?", "Adopters will no longer see it in the eligibility quiz.", "Delete", function () {
        const freshDatabase = loadDatabase();
        freshDatabase.quizQuestions = freshDatabase.quizQuestions.filter(function (question) { return question.id !== button.dataset.delete; });
        saveDatabase(freshDatabase);
        showQuestions();
        showToast("Question deleted.");
      });
    });
  });
}

// One form is used for both adding and editing a question.
function openQuestionForm(questionId) {
  const database = loadDatabase();
  let question = { category: "Pet care", question: "", options: [{ text: "", points: 7 }, { text: "", points: 4 }, { text: "", points: 1 }, { text: "", points: 0 }] };
  if (questionId) {
    question = database.quizQuestions.find(function (oneQuestion) { return oneQuestion.id === questionId; });
  }

  let optionsHtml = "";
  for (let number = 0; number < 4; number++) {
    const option = question.options[number] || { text: "", points: 0 };
    optionsHtml +=
      '<div class="row" style="margin-bottom: 8px;">' +
      '<input type="text" id="option-text-' + number + '" placeholder="Answer ' + (number + 1) + '" value="' + safeText(option.text) + '" required style="flex: 1;">' +
      '<input type="number" id="option-points-' + number + '" min="0" max="20" value="' + option.points + '" style="width: 80px;" required> <span class="small-text light-text">pts</span></div>';
  }

  const categoryNames = ["Pet care", "Lifestyle", "Home environment"];
  const modal = openModal(
    "<h3>" + (questionId ? "Edit question" : "Add question") + "</h3>" +
    '<form id="question-form">' +
    '<div class="field"><label for="question-text">Question</label><textarea id="question-text" required>' + safeText(question.question) + "</textarea></div>" +
    '<div class="field"><label for="question-category">Category</label><select id="question-category">' +
    categoryNames.map(function (name) { return "<option" + (name === question.category ? " selected" : "") + ">" + name + "</option>"; }).join("") + "</select></div>" +
    '<div class="field"><label>Answers and points</label>' + optionsHtml + "</div>" +
    '<div class="modal-buttons"><button type="button" class="button button-white" data-close-modal>Cancel</button><button type="submit" class="button">Save question</button></div></form>'
  );

  modal.querySelector("#question-form").addEventListener("submit", function (event) {
    event.preventDefault();
    const newOptions = [];
    for (let number = 0; number < 4; number++) {
      newOptions.push({ text: document.getElementById("option-text-" + number).value.trim(), points: Number(document.getElementById("option-points-" + number).value) });
    }
    const freshDatabase = loadDatabase();
    if (questionId) {
      const savedQuestion = freshDatabase.quizQuestions.find(function (oneQuestion) { return oneQuestion.id === questionId; });
      savedQuestion.question = document.getElementById("question-text").value.trim();
      savedQuestion.category = document.getElementById("question-category").value;
      savedQuestion.options = newOptions;
    } else {
      freshDatabase.quizQuestions.push({
        id: "question-" + Date.now(),
        category: document.getElementById("question-category").value,
        question: document.getElementById("question-text").value.trim(),
        options: newOptions
      });
    }
    saveDatabase(freshDatabase);
    closeModal();
    showQuestions();
    showToast(questionId ? "Question updated." : "Question added.");
  });
}

// Add ready-made sample questions so admins can try the quiz quickly.
function generateQuestions(event) {
  event.preventDefault();
  const topic = document.getElementById("generator-topic").value;
  const category = document.getElementById("generator-category").value;
  const howMany = Number(document.getElementById("generator-count").value);
  const database = loadDatabase();
  const existingTexts = database.quizQuestions.map(function (question) { return question.question; });

  let added = 0;
  sampleQuestions[topic].forEach(function (sample, index) {
    if (added >= howMany || existingTexts.indexOf(sample.question) !== -1) { return; }
    database.quizQuestions.push({
      id: "question-" + Date.now() + "-" + index,
      category: category,
      question: sample.question,
      options: sample.options.map(function (text, optionIndex) { return { text: text, points: samplePoints[optionIndex] }; })
    });
    added = added + 1;
  });
  saveDatabase(database);
  showQuestions();
  showToast(added === 0 ? "All sample questions for this topic are already in the quiz." : added + " question" + (added === 1 ? "" : "s") + " added. Edit them below.");
}
