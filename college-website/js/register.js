/* ==========================================================
   register.js  -  Student registration
   Uses the helpers from validation.js (load that file first).

   Steps when "Register" is clicked:
     1. Check every field        (validation functions)
     2. Check for duplicates     (filter)
     3. Save the new student     (array + JSON.stringify + localStorage)
     4. Show a success message and a link to the login page
   ========================================================== */

const registerForm = document.getElementById("registerForm");

// [Concept: Arrays, objects, arrow functions]
// Each object says: "this field is checked by this function".
const registerChecks = [
  { id: "name",     check: (value) => validateName(value) },
  { id: "roll",     check: (value) => validateRoll(value) },
  { id: "email",    check: (value) => validateEmail(value) },
  { id: "mobile",   check: (value) => validateMobile(value) },
  { id: "branch",   check: (value) => (value === "" ? "Please select your branch." : "") },
  { id: "semester", check: (value) => (value === "" ? "Please select your semester." : "") },
  { id: "password", check: (value) => validatePassword(value) }
];

// Which gender radio button is selected? ("" if none)
function getSelectedGender() {
  const selected = document.querySelector('input[name="gender"]:checked');
  return selected ? selected.value : "";
}

// Check "confirm password" against "password"
function checkConfirmPassword() {
  const password = document.getElementById("password").value;
  const confirmValue = document.getElementById("confirmPassword").value;
  return showFieldError("confirmPassword", validateConfirm(password, confirmValue));
}

// Check the whole form. Returns true only if everything is valid.
function validateRegistrationForm() {
  let allGood = true;

  registerChecks.forEach(function (item) {
    const value = document.getElementById(item.id).value;
    const isOk = showFieldError(item.id, item.check(value));
    if (!isOk) allGood = false;
  });

  if (!checkConfirmPassword()) allGood = false;

  if (getSelectedGender() === "") {
    showFieldError("gender", "Please select your gender.");
    allGood = false;
  }
  return allGood;
}


/* ---------- LIVE VALIDATION (errors appear while typing) ---------- */
registerChecks.forEach(function (item) {
  liveValidate(item.id, item.check);
});

// When the password changes, the "confirm" box may become wrong/right
document.getElementById("password").addEventListener("input", function () {
  if (document.getElementById("confirmPassword").value !== "") checkConfirmPassword();
});
document.getElementById("confirmPassword").addEventListener("input", checkConfirmPassword);

// Choosing a gender removes its error
document.querySelectorAll('input[name="gender"]').forEach(function (radio) {
  radio.addEventListener("change", function () {
    showFieldError("gender", "");
  });
});

// Character counter for the name + password strength meter
setupCharCounter("name", "nameCount");
setupPasswordStrength("password", "strengthBar", "strengthText");


/* ---------- SUBMIT: runs when the Register button is clicked ---------- */
registerForm.addEventListener("submit", function (event) {
  event.preventDefault();                       // do not reload the page
  showMessage("registerMessage", "", "");
  document.getElementById("loginLink").classList.add("hidden");

  // 1. Validate
  if (!validateRegistrationForm()) {
    showMessage("registerMessage", "⚠️ Please fix the errors shown below.", "error");
    return;
  }

  // 2. Read the values
  const name = document.getElementById("name").value.trim();
  const roll = document.getElementById("roll").value.trim();
  const email = document.getElementById("email").value.trim().toLowerCase();
  const mobile = document.getElementById("mobile").value.trim();
  const branch = document.getElementById("branch").value;
  const semester = document.getElementById("semester").value;
  const gender = getSelectedGender();
  const password = document.getElementById("password").value;

  // 3. Stop duplicates (same email or same roll number)
  const duplicates = findDuplicates(email, roll);
  if (duplicates.length > 0) {
    const rollTaken = duplicates.some(function (s) { return s.roll === roll; });
    const emailTaken = duplicates.some(function (s) { return s.email.toLowerCase() === email; });
    if (rollTaken) showFieldError("roll", "This roll number is already registered.");
    if (emailTaken) showFieldError("email", "This email address is already registered.");
    showMessage("registerMessage", "❌ Registration failed: this student is already registered.", "error");
    return;
  }

  // 4. Add the new student to the array and save it
  const students = getStudents();
  students.push({
    roll: roll, name: name, email: email, mobile: mobile,
    branch: branch, semester: semester, gender: gender, password: password
  });
  saveStudents(students);

  // 5. Clear the form and show success
  registerForm.reset();
  updateCharCounter("name", "nameCount");
  resetPasswordStrength("strengthBar", "strengthText");
  showMessage("registerMessage", "✅ Registration successful! Welcome, " + name + ". You can now log in.", "success");
  document.getElementById("loginLink").classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
});
