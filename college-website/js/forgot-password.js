/* ==========================================================
   forgot-password.js  -  SIMULATED password reset
   (A real website would e-mail a secure reset link.)

   Step 1: ask for the email and check it exists in localStorage
   Step 2: let the user type + confirm a new password and save it
   ========================================================== */

const resetEmailInput = document.getElementById("resetEmail");
const checkEmailBtn = document.getElementById("checkEmailBtn");
const resetBtn = document.getElementById("resetBtn");
const step2Box = document.getElementById("step2");

let emailToReset = "";     // remembers which student we are resetting

// Live validation + strength meter
liveValidate("resetEmail", validateEmail);
liveValidate("newPassword", validatePassword);
setupPasswordStrength("newPassword", "strengthBar", "strengthText");

function checkConfirm() {
  const newPassword = document.getElementById("newPassword").value;
  const confirmValue = document.getElementById("confirmNewPassword").value;
  return showFieldError("confirmNewPassword", validateConfirm(newPassword, confirmValue));
}
document.getElementById("confirmNewPassword").addEventListener("input", checkConfirm);

/* ---------- STEP 1: find the account ---------- */
checkEmailBtn.addEventListener("click", function () {
  showMessage("resetMessage", "", "");
  const email = resetEmailInput.value.trim().toLowerCase();

  if (!showFieldError("resetEmail", validateEmail(email))) return;

  // [Concept: Array method - find] is this email registered?
  const student = getStudents().find(function (s) {
    return s.email.toLowerCase() === email;
  });

  if (!student) {
    showMessage("resetMessage", "❌ No student is registered with this email address.", "error");
    return;
  }

  emailToReset = student.email;
  resetEmailInput.disabled = true;
  checkEmailBtn.classList.add("hidden");
  step2Box.classList.remove("hidden");
  showMessage("resetMessage", "✅ Account found for " + student.name + ". Enter a new password.", "info");
});

/* ---------- STEP 2: save the new password ---------- */
resetBtn.addEventListener("click", function () {
  showMessage("resetMessage", "", "");
  const newPassword = document.getElementById("newPassword").value;

  const passwordOk = showFieldError("newPassword", validatePassword(newPassword));
  const confirmOk = checkConfirm();
  if (!passwordOk || !confirmOk) {
    showMessage("resetMessage", "⚠️ Please fix the errors shown below.", "error");
    return;
  }

  const students = getStudents();
  const index = students.findIndex(function (s) {
    return s.email.toLowerCase() === emailToReset.toLowerCase();
  });
  if (index === -1) {
    showMessage("resetMessage", "❌ Something went wrong. Please try again.", "error");
    return;
  }

  students[index].password = newPassword;   // update the record
  saveStudents(students);                   // save it back to localStorage

  step2Box.classList.add("hidden");
  document.getElementById("loginLink").classList.remove("hidden");
  showMessage("resetMessage", "✅ Password updated successfully! You can now log in.", "success");
});
