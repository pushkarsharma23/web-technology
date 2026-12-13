/* ==========================================================
   change-password.js  -  for a LOGGED-IN student
   1. Verify the current password against the stored record
   2. Check the new password + confirmation
   3. Update the record in localStorage
   (dashboard.js already protects this page - no session = login page)
   ========================================================== */

const changePasswordBtn = document.getElementById("changePasswordBtn");

// Live validation + strength meter
liveValidate("newPassword", validatePassword);
setupPasswordStrength("newPassword", "strengthBar", "strengthText");

function checkNewConfirm() {
  const newPassword = document.getElementById("newPassword").value;
  const confirmValue = document.getElementById("confirmNewPassword").value;
  return showFieldError("confirmNewPassword", validateConfirm(newPassword, confirmValue));
}
document.getElementById("confirmNewPassword").addEventListener("input", checkNewConfirm);
document.getElementById("newPassword").addEventListener("input", function () {
  if (document.getElementById("confirmNewPassword").value !== "") checkNewConfirm();
});

changePasswordBtn.addEventListener("click", function () {
  showMessage("changeMessage", "", "");

  const currentPassword = document.getElementById("currentPassword").value;
  const newPassword = document.getElementById("newPassword").value;

  // 1. Basic checks on all three boxes
  const currentOk = showFieldError("currentPassword",
    currentPassword === "" ? "Enter your current password." : "");
  const newOk = showFieldError("newPassword", validatePassword(newPassword));
  const confirmOk = checkNewConfirm();

  if (!currentOk || !newOk || !confirmOk) {
    showMessage("changeMessage", "⚠️ Please fix the errors shown below.", "error");
    return;
  }

  // 2. Find the logged-in student's stored record
  const session = getSession();
  const students = getStudents();
  const index = students.findIndex(function (s) { return s.roll === session.roll; });
  if (index === -1) {
    showMessage("changeMessage", "❌ Student record not found. Please log in again.", "error");
    return;
  }

  // 3. Verify the CURRENT password first
  if (students[index].password !== currentPassword) {
    showFieldError("currentPassword", "Current password is incorrect.");
    showMessage("changeMessage", "❌ Password not changed.", "error");
    return;
  }
  if (newPassword === currentPassword) {
    showFieldError("newPassword", "New password must be different from the current password.");
    return;
  }

  // 4. Save the new password
  students[index].password = newPassword;
  saveStudents(students);

  ["currentPassword", "newPassword", "confirmNewPassword"].forEach(function (id) {
    document.getElementById(id).value = "";
  });
  resetPasswordStrength("strengthBar", "strengthText");
  showMessage("changeMessage", "✅ Password changed successfully!", "success");
});
