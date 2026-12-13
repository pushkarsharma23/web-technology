/* ==========================================================
   admission.js  -  Admission form validation (browser side)
   Runs when the form is submitted. If something is wrong we
   show a message under that field instead of accepting it.
   ========================================================== */

const admissionForm = document.getElementById("admissionForm");
const successMsg = document.getElementById("successMsg");
const resetFormBtn = document.getElementById("resetBtn");

// Show an error message under a field (id + "Error" is the <span>)
function setError(fieldId, message) {
  document.getElementById(fieldId + "Error").textContent = message;
  const field = document.getElementById(fieldId);
  if (field) field.classList.add("invalid");
}

function clearAllErrors() {
  document.querySelectorAll(".error").forEach(function (span) { span.textContent = ""; });
  document.querySelectorAll(".invalid").forEach(function (box) { box.classList.remove("invalid"); });
}

// Returns true only if EVERYTHING is valid
function validateAdmissionForm() {
  clearAllErrors();
  let isValid = true;

  function fail(fieldId, message) {
    setError(fieldId, message);
    isValid = false;
  }

  // Patterns (regular expressions) used for checking
  const namePattern = /^[A-Za-z][A-Za-z .]{2,}$/;
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const mobilePattern = /^[0-9]{10}$/;
  const pinPattern = /^[0-9]{6}$/;

  // Read values (.trim() removes extra spaces)
  const studentName = document.getElementById("studentname").value.trim();
  const fatherName = document.getElementById("fathername").value.trim();
  const motherName = document.getElementById("mothername").value.trim();
  const dob = document.getElementById("dob").value;
  const enrollment = document.getElementById("enrollment").value.trim();
  const mobile = document.getElementById("mobile").value.trim();
  const email = document.getElementById("email").value.trim();
  const address = document.getElementById("address").value.trim();
  const city = document.getElementById("city").value.trim();
  const state = document.getElementById("state").value.trim();
  const pincode = document.getElementById("pincode").value.trim();

  // --- Personal information ---
  if (studentName === "") fail("studentname", "Student name is required.");
  else if (!namePattern.test(studentName)) fail("studentname", "Use letters only (at least 3 characters).");

  if (fatherName === "") fail("fathername", "Father's name is required.");
  else if (!namePattern.test(fatherName)) fail("fathername", "Use letters only (at least 3 characters).");

  if (motherName === "") fail("mothername", "Mother's name is required.");
  else if (!namePattern.test(motherName)) fail("mothername", "Use letters only (at least 3 characters).");

  if (dob === "") fail("dob", "Please select your date of birth.");
  else if (new Date(dob) >= new Date()) fail("dob", "Date of birth must be in the past.");

  // Radio buttons: is any gender selected?
  if (!document.querySelector('input[name="gender"]:checked')) {
    fail("gender", "Please select a gender.");
  }

  if (document.getElementById("category").value === "") fail("category", "Please select a category.");

  // --- Course information ---
  if (document.getElementById("course").value === "") fail("course", "Please select a course.");
  if (document.getElementById("branch").value === "") fail("branch", "Please select a branch.");
  if (document.getElementById("semester").value === "") fail("semester", "Please select a semester.");

  if (enrollment === "") fail("enrollment", "Enrollment number is required.");
  else if (enrollment.length < 5) fail("enrollment", "Enrollment number looks too short.");

  // --- Contact information ---
  if (mobile === "") fail("mobile", "Mobile number is required.");
  else if (!mobilePattern.test(mobile)) fail("mobile", "Mobile number must be exactly 10 digits (numbers only).");

  if (email === "") fail("email", "Email is required.");
  else if (!emailPattern.test(email)) fail("email", "Enter a valid email like name@example.com.");

  if (address === "") fail("address", "Address is required.");
  if (city === "") fail("city", "City is required.");
  if (state === "") fail("state", "State is required.");

  if (pincode === "") fail("pincode", "PIN code is required.");
  else if (!pinPattern.test(pincode)) fail("pincode", "PIN code must be exactly 6 digits.");

  // --- Photo (optional, but if chosen it must be an image) ---
  const photo = document.getElementById("photo");
  if (photo.files.length > 0 && !photo.files[0].type.startsWith("image/")) {
    fail("photo", "Please choose an image file (jpg, png, ...).");
  }

  // --- Declaration checkbox ---
  if (!document.getElementById("declaration").checked) {
    fail("declaration", "You must accept the declaration.");
  }

  return isValid;
}

// SUBMIT event: stop the normal submit, then validate
admissionForm.addEventListener("submit", function (event) {
  event.preventDefault();
  successMsg.classList.add("hidden");

  if (validateAdmissionForm()) {
    // Everything looks fine in the browser, so send the data to the server.
    // (form.submit() does NOT trigger this event again.)
    // process_admission.php validates again and saves it in MySQL.
    admissionForm.submit();
  } else {
    // Jump to the first field that has a problem
    const firstError = document.querySelector(".error:not(:empty)");
    if (firstError) firstError.scrollIntoView({ behavior: "smooth", block: "center" });
  }
});

// Remove the red error as soon as the user fixes the field
admissionForm.addEventListener("input", function (event) {
  const field = event.target;
  const key = field.name === "gender" ? "gender" : field.id;
  const errorSpan = document.getElementById(key + "Error");
  if (errorSpan) errorSpan.textContent = "";
  field.classList.remove("invalid");
});

// RESET button: clear every value, error and the success message
resetFormBtn.addEventListener("click", function () {
  admissionForm.reset();
  clearAllErrors();
  successMsg.classList.add("hidden");
});
