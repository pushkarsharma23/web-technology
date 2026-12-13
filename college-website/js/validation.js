/* ==========================================================
   validation.js  -  SHARED helpers for the student system
   Load this file BEFORE register.js, login.js, dashboard.js...

   What is inside:
     1. Regular expressions (patterns)
     2. Student records + login session (localStorage / sessionStorage)
     3. Validation functions   -> return "" if OK, or an error text
     4. Password strength meter, show/hide password, character counter
     5. Small helpers that show messages on the page

   WARNING: Storing passwords in JavaScript / localStorage is ONLY
   for a classroom demo. Never type a real password on this site.
   Real websites check passwords on a server (with hashing).
   ========================================================== */


/* ---------- 1. REGULAR EXPRESSIONS  [Concept: Regular expressions] ---------- */
const patterns = {
  name:   /^[A-Za-z][A-Za-z .]{2,39}$/,   // letters, spaces, dots; 3-40 characters
  roll:   /^[0-9]{5,10}$/,                // 5 to 10 digits
  email:  /^[^\s@]+@[^\s@]+\.[^\s@]+$/,   // something@something.something
  mobile: /^[0-9]{10}$/                   // exactly 10 digits
};


/* ---------- 2. STORAGE: students (localStorage) + session (sessionStorage) ---------- */
const STUDENTS_KEY = "students";          // key used in localStorage
const SESSION_KEY = "loggedInStudent";    // key used in sessionStorage

// [Concept: Arrays and objects] - the demo "database" is an array of objects.
// These 3 students are added the first time the site is opened,
// so the old demo logins (2512051 / 12345 ...) keep working.
const demoStudents = [
  { roll: "2512051", name: "Pushkar Sharma", email: "pushkar@gcetjammu.ac.in",
    mobile: "9876500051", branch: "Computer Science & Engineering",
    semester: "3rd", gender: "Male", password: "12345" },
  { roll: "2512052", name: "Riya Gupta", email: "riya@gcetjammu.ac.in",
    mobile: "9876500052", branch: "Computer Science & Engineering",
    semester: "3rd", gender: "Female", password: "23456" },
  { roll: "2512053", name: "Kabir Singh", email: "kabir@gcetjammu.ac.in",
    mobile: "9876500053", branch: "Information Technology",
    semester: "3rd", gender: "Male", password: "34567" }
];

// Read all students. [Concept: JSON.parse] text -> array
function getStudents() {
  const savedText = localStorage.getItem(STUDENTS_KEY);

  if (savedText === null) {            // first visit: store the demo students
    saveStudents(demoStudents);
    return demoStudents;
  }
  try {
    const list = JSON.parse(savedText);
    return Array.isArray(list) ? list : [];
  } catch (error) {
    return [];                         // saved text was damaged
  }
}

// Save all students. [Concept: JSON.stringify] array -> text
function saveStudents(list) {
  localStorage.setItem(STUDENTS_KEY, JSON.stringify(list));
}

// Read the logged-in student from sessionStorage (or null if nobody is logged in)
function getSession() {
  const savedText = sessionStorage.getItem(SESSION_KEY);
  if (savedText === null) return null;
  try {
    return JSON.parse(savedText);
  } catch (error) {
    return null;
  }
}

// Save the session. The password is NOT copied into the session.
function saveSession(student) {
  const sessionData = {
    roll: student.roll,
    name: student.name,
    email: student.email,
    mobile: student.mobile,
    branch: student.branch,
    semester: student.semester,
    gender: student.gender
  };
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(sessionData));
}

// [Concept: Array methods - find] login with email OR roll number
function findStudentByLogin(text) {
  const wanted = text.trim().toLowerCase();
  return getStudents().find(function (s) {
    return s.roll === wanted || s.email.toLowerCase() === wanted;
  });
}

// [Concept: Array methods - filter] returns every student that already uses
// this email or roll number (ignoreRoll lets a student keep their own details)
function findDuplicates(email, roll, ignoreRoll) {
  return getStudents().filter(function (s) {
    const sameEmail = s.email.toLowerCase() === email.toLowerCase();
    const sameRoll = s.roll === roll;
    return s.roll !== ignoreRoll && (sameEmail || sameRoll);
  });
}


/* ---------- 3. VALIDATION FUNCTIONS (return "" when the value is fine) ---------- */
function validateName(value) {
  value = value.trim();
  if (value === "") return "Full name is required.";
  if (!patterns.name.test(value)) return "Use letters only (3 to 40 characters).";
  return "";
}

function validateRoll(value) {
  value = value.trim();
  if (value === "") return "Roll number is required.";
  if (!patterns.roll.test(value)) return "Roll number must be 5 to 10 digits (numbers only).";
  return "";
}

function validateEmail(value) {
  value = value.trim();
  if (value === "") return "Email address is required.";
  if (!patterns.email.test(value)) return "Enter a valid email like name@example.com.";
  return "";
}

function validateMobile(value) {
  value = value.trim();
  if (value === "") return "Mobile number is required.";
  if (!patterns.mobile.test(value)) return "Mobile number must be exactly 10 digits.";
  return "";
}

function validatePassword(value) {
  if (value === "") return "Password is required.";
  if (value.length < 6) return "Password must be at least 6 characters.";
  if (!/[A-Za-z]/.test(value)) return "Password must contain at least one letter.";
  if (!/[0-9]/.test(value)) return "Password must contain at least one number.";
  return "";
}

function validateConfirm(password, confirmValue) {
  if (confirmValue === "") return "Please confirm your password.";
  if (password !== confirmValue) return "Passwords do not match.";
  return "";
}


/* ---------- 4. PASSWORD STRENGTH, SHOW/HIDE, CHARACTER COUNTER ---------- */

// Give one point for each good habit, then convert points to a label
function getPasswordStrength(password) {
  if (password.length === 0) return { label: "", level: "" };

  let points = 0;
  if (password.length >= 8) points++;                                // long enough
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) points++;    // small + CAPITAL letters
  if (/[0-9]/.test(password)) points++;                              // a number
  if (/[^A-Za-z0-9]/.test(password)) points++;                       // a symbol like @ # !

  if (password.length < 6 || points <= 1) return { label: "Weak", level: "weak" };
  if (points <= 3) return { label: "Medium", level: "medium" };
  return { label: "Strong", level: "strong" };
}

// Live strength bar: updates while the user types
function setupPasswordStrength(inputId, barId, textId) {
  const input = document.getElementById(inputId);
  const bar = document.getElementById(barId);
  const text = document.getElementById(textId);
  if (!input || !bar || !text) return;

  input.addEventListener("input", function () {
    const result = getPasswordStrength(input.value);
    bar.className = "strength-bar " + result.level;
    text.textContent = result.label ? "Password strength: " + result.label : "";
  });
}

function resetPasswordStrength(barId, textId) {
  document.getElementById(barId).className = "strength-bar";
  document.getElementById(textId).textContent = "";
}

// Every <button class="toggle-pass" data-target="inputId"> shows/hides that password
function setupPasswordToggles() {
  document.querySelectorAll(".toggle-pass").forEach(function (button) {
    button.addEventListener("click", function () {
      const input = document.getElementById(button.dataset.target);
      const isHidden = input.type === "password";
      input.type = isHidden ? "text" : "password";
      button.textContent = isHidden ? "Hide" : "Show";
    });
  });
}

// Character counter: shows "12 / 40" while typing
function updateCharCounter(inputId, counterId) {
  const input = document.getElementById(inputId);
  const counter = document.getElementById(counterId);
  if (!input || !counter) return;
  counter.textContent = input.value.length + " / " + input.maxLength;
}

function setupCharCounter(inputId, counterId) {
  const input = document.getElementById(inputId);
  if (!input) return;
  input.addEventListener("input", function () {
    updateCharCounter(inputId, counterId);
  });
  updateCharCounter(inputId, counterId);
}


/* ---------- 5. SHOWING MESSAGES ON THE PAGE ---------- */

// Shows (or clears) the red error under a field. Returns true when there is NO error.
// The error <span> must have the id  fieldId + "Error"   e.g. nameError
function showFieldError(fieldId, message) {
  const errorBox = document.getElementById(fieldId + "Error");
  const field = document.getElementById(fieldId);
  if (errorBox) errorBox.textContent = message;
  if (field) {
    if (message === "") field.classList.remove("invalid");
    else field.classList.add("invalid");
  }
  return message === "";
}

// Live validation: check a field every time the user types in it
function liveValidate(fieldId, checkFunction) {
  const field = document.getElementById(fieldId);
  if (!field) return;
  field.addEventListener("input", function () {
    showFieldError(fieldId, checkFunction(field.value));
  });
  field.addEventListener("change", function () {
    showFieldError(fieldId, checkFunction(field.value));
  });
}

// Big message box at the top of a form. type = "success" | "error" | "info"
function showMessage(boxId, text, type) {
  const box = document.getElementById(boxId);
  if (!box) return;
  box.textContent = text;
  box.className = text === "" ? "form-message" : "form-message " + type;
}

// Turn on the show/hide buttons on every page that loads this file
setupPasswordToggles();
