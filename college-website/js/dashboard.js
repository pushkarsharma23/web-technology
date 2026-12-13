/* ==========================================================
   dashboard.js  -  runs on EVERY protected (logged-in) page
   (load validation.js BEFORE this file)

   1. Session check: no valid login = redirect to login page
   2. Shows the logged-in student's details everywhere
   3. Welcome pop-up (once after login), logout with confirmation
   4. Auto logout after inactivity, small storage demo, settings
   ========================================================== */

// ---------- 1. SESSION CHECK ----------
const loggedInStudent = getSession();

// Must have a session AND still be a registered student
const isRegistered = loggedInStudent !== null && getStudents().some(function (s) {
  return s.roll === loggedInStudent.roll;
});

if (!isRegistered) {
  sessionStorage.removeItem(SESSION_KEY);
  window.location.replace("login.html?reason=login-required");
} else {
  startPortal();
}


// ---------- 2. SHOW THE STUDENT'S DETAILS ----------
// Global function: profile.js calls it again after the profile is edited,
// so the page updates WITHOUT a manual reload.
function fillStudentDetails() {
  const student = getSession();
  if (!student) return;

  const initials = student.name
    .split(" ")
    .map(function (word) { return word[0]; })
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const displayValues = {
    name: student.name,
    firstName: student.name.split(" ")[0],
    roll: student.roll,
    email: student.email,
    mobile: "+91 " + student.mobile,
    branch: student.branch,
    semester: student.semester,
    gender: student.gender,
    initials: initials
  };

  // <span data-student="name"></span> becomes the student's name
  document.querySelectorAll("[data-student]").forEach(function (element) {
    const key = element.dataset.student;
    if (displayValues[key]) element.textContent = displayValues[key];
  });

  // <input data-student-input="email"> gets the raw saved value
  document.querySelectorAll("[data-student-input]").forEach(function (input) {
    input.value = student[input.dataset.studentInput] || "";
  });
}

function startPortal() {
  fillStudentDetails();

  // ---------- 3a. Welcome notification (only right after login) ----------
  const welcomeToast = document.getElementById("welcomeToast");
  if (welcomeToast && sessionStorage.getItem("showWelcome") === "yes") {
    sessionStorage.removeItem("showWelcome");
    const firstName = loggedInStudent.name.split(" ")[0];
    welcomeToast.textContent = "👋 Welcome, " + firstName + "! You are logged in.";
    welcomeToast.classList.add("show");
    setTimeout(function () { welcomeToast.classList.remove("show"); }, 4000);
  }

  // ---------- 3b. Logout with confirmation ----------
  document.querySelectorAll(".logout-link").forEach(function (link) {
    link.addEventListener("click", function (event) {
      event.preventDefault();
      if (confirm("Are you sure you want to log out?")) {
        sessionStorage.removeItem(SESSION_KEY);       // remove the session
        window.location.href = "login.html?reason=logout";
      }
    });
  });

  // ---------- 4a. Auto logout after inactivity ----------
  // TIP for your demo: change 5 to 0.2 to be logged out after 12 seconds.
  const AUTO_LOGOUT_MINUTES = 5;
  let inactivityTimer;

  function resetInactivityTimer() {
    clearTimeout(inactivityTimer);
    inactivityTimer = setTimeout(function () {
      sessionStorage.removeItem(SESSION_KEY);
      window.location.href = "login.html?reason=timeout";
    }, AUTO_LOGOUT_MINUTES * 60 * 1000);
  }
  ["click", "mousemove", "keydown", "scroll"].forEach(function (eventName) {
    document.addEventListener(eventName, resetInactivityTimer);
  });
  resetInactivityTimer();

  // ---------- 4b. Storage demo (dashboard page) ----------
  const sessionOutput = document.getElementById("sessionOutput");
  const localOutput = document.getElementById("localOutput");
  const refreshStorageBtn = document.getElementById("refreshStorageBtn");

  function showStorage() {
    if (!sessionOutput || !localOutput) return;
    sessionOutput.textContent = JSON.stringify(getSession(), null, 2);
    localOutput.textContent =
      "theme = " + (localStorage.getItem("theme") || "(not set yet)") + "\n" +
      "registered students = " + getStudents().length;
  }
  showStorage();
  if (refreshStorageBtn) refreshStorageBtn.addEventListener("click", showStorage);

  const themeToggleBtn = document.getElementById("themeToggle");
  if (themeToggleBtn) themeToggleBtn.addEventListener("click", showStorage);

  // ---------- 4c. Settings page: remember notification choice ----------
  const saveSettingsBtn = document.getElementById("saveSettingsBtn");
  const notifySelect = document.getElementById("notifySelect");
  if (saveSettingsBtn && notifySelect) {
    notifySelect.value = localStorage.getItem("notificationPref") || "All Notifications";
    saveSettingsBtn.addEventListener("click", function () {
      localStorage.setItem("notificationPref", notifySelect.value);
      showMessage("settingsMessage", "✅ Settings saved.", "success");
    });
  }
}
