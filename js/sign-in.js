/* SIGN IN, CREATE ACCOUNT and FORGOT PASSWORD pages (they share this file) */

document.getElementById("logo-holder").innerHTML = logoHtml;
document.getElementById("arrow-icon").innerHTML = getIcon("arrowRight", "icon-small");

function showError(messageText) {
  const errorBox = document.getElementById("error-message");
  errorBox.textContent = messageText;
  errorBox.classList.remove("hidden");
}

// If a visitor took the match quiz before signing in, keep their answers on the account.
function copyVisitorQuizAnswers(database, user) {
  const visitorAnswersText = localStorage.getItem(visitorAnswersStorageName);
  if (visitorAnswersText && user.role === "adopter") {
    user.matchAnswers = JSON.parse(visitorAnswersText);
    localStorage.removeItem(visitorAnswersStorageName);
  }
}

// After signing in, go back to the page the user wanted, or to their home page.
function goToNextPage(user) {
  const nextPage = getPageParameter("next");
  if (nextPage && user.role === "adopter" && nextPage.indexOf("staff-") !== 0 && nextPage.indexOf("admin-") !== 0) {
    window.location.href = nextPage;
  } else if (nextPage && nextPage.indexOf(user.role + "-") === 0) {
    window.location.href = nextPage;
  } else {
    window.location.href = getHomePageForRole(user.role);
  }
}

/* ----- Sign in ----- */
const signInForm = document.getElementById("sign-in-form");
if (signInForm) {
  let chosenRole = getPageParameter("role") || "adopter";
  const roleButtons = document.querySelectorAll("#role-choice button");
  const demoEmails = { adopter: "maya.rivera@email.com", staff: "sara@austinpaws.org", admin: "olivia@pawberry.com" };

  function showChosenRole() {
    roleButtons.forEach(function (button) {
      button.classList.toggle("selected", button.dataset.role === chosenRole);
    });
    document.getElementById("email").value = demoEmails[chosenRole];
    document.getElementById("password").value = "password123";
  }
  roleButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      chosenRole = button.dataset.role;
      showChosenRole();
    });
  });
  showChosenRole();

  signInForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const database = loadDatabase();
    const email = document.getElementById("email").value.trim().toLowerCase();
    const password = document.getElementById("password").value;
    const user = database.users.find(function (person) { return person.email.toLowerCase() === email; });

    if (!user || user.password !== password) {
      showError("That email and password don’t match. Please try again.");
      return;
    }
    if (user.role !== chosenRole) {
      showError("This account is not a " + (chosenRole === "staff" ? "shelter staff" : chosenRole) + " account. Please choose the right option above.");
      return;
    }
    if (user.status !== "Active") {
      showError("This account is " + user.status.toLowerCase() + ". Please contact support@pawberry.com.");
      return;
    }
    user.lastActive = "Today";
    copyVisitorQuizAnswers(database, user);
    saveDatabase(database);
    signInUser(user.id);
    goToNextPage(user);
  });
}

/* ----- Create account ----- */
const createAccountForm = document.getElementById("create-account-form");
if (createAccountForm) {
  createAccountForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const database = loadDatabase();
    const firstName = document.getElementById("first-name").value.trim();
    const lastName = document.getElementById("last-name").value.trim();
    const email = document.getElementById("email").value.trim().toLowerCase();
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirm-password").value;

    if (password.length < 8) { showError("Your password needs at least 8 characters."); return; }
    if (password !== confirmPassword) { showError("The two passwords are not the same."); return; }
    if (!document.getElementById("agree-checkbox").checked) { showError("Please agree to the terms and privacy policy."); return; }
    const emailAlreadyUsed = database.users.some(function (person) { return person.email.toLowerCase() === email; });
    if (emailAlreadyUsed) { showError("An account with this email already exists. Try signing in."); return; }

    const newUser = {
      id: createIdFromName(firstName + " " + lastName),
      firstName: firstName, lastName: lastName, email: email, password: password,
      role: "adopter", phone: "", address: "", joinedDate: getTodayText(), status: "Active",
      savedPetIds: [], matchAnswers: null, lastActive: "Today"
    };
    copyVisitorQuizAnswers(database, newUser);
    database.users.push(newUser);
    database.activities.unshift({ title: "New adopter joined", message: firstName + " " + lastName + " created an account.", time: "Just now" });
    saveDatabase(database);
    signInUser(newUser.id);
    window.location.href = getPageParameter("next") || (newUser.matchAnswers ? "your-matches.html" : "match-quiz.html");
  });
}

/* ----- Forgot password ----- */
const forgotPasswordForm = document.getElementById("forgot-password-form");
if (forgotPasswordForm) {
  forgotPasswordForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const database = loadDatabase();
    const email = document.getElementById("email").value.trim().toLowerCase();
    const newPassword = document.getElementById("password").value;
    const user = database.users.find(function (person) { return person.email.toLowerCase() === email; });

    document.getElementById("error-message").classList.add("hidden");
    if (!user) { showError("We couldn’t find an account with that email."); return; }
    if (newPassword.length < 8) { showError("Your new password needs at least 8 characters."); return; }

    user.password = newPassword;
    saveDatabase(database);
    const successBox = document.getElementById("success-message");
    successBox.textContent = "Done! Your password has been changed. You can sign in now.";
    successBox.classList.remove("hidden");
    setTimeout(function () { window.location.href = "sign-in.html?role=" + user.role; }, 1800);
  });
}
