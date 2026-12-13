/* ==========================================================
   profile.js  -  view and edit the logged-in student's profile
   (validation.js and dashboard.js are loaded before this file)
   ========================================================== */

// dashboard.js redirects visitors without a session; only run when logged in
if (getSession() !== null) startProfile();

function startProfile() {
  const editPanel = document.getElementById("editPanel");
  const editBtn = document.getElementById("editProfileBtn");
  const saveBtn = document.getElementById("saveProfileBtn");
  const cancelBtn = document.getElementById("cancelEditBtn");

  liveValidate("editName", validateName);
  liveValidate("editEmail", validateEmail);
  liveValidate("editMobile", validateMobile);
  setupCharCounter("editName", "editNameCount");

  // "Edit Profile" button: copy current values into the form and show it
  editBtn.addEventListener("click", function () {
    const student = getSession();
    document.getElementById("editName").value = student.name;
    document.getElementById("editEmail").value = student.email;
    document.getElementById("editMobile").value = student.mobile;
    ["editName", "editEmail", "editMobile"].forEach(function (id) { showFieldError(id, ""); });
    updateCharCounter("editName", "editNameCount");
    showMessage("profileMessage", "", "");
    editPanel.classList.remove("hidden");
    editPanel.scrollIntoView({ behavior: "smooth", block: "center" });
  });

  cancelBtn.addEventListener("click", function () {
    editPanel.classList.add("hidden");
  });

  // "Save Changes" button
  saveBtn.addEventListener("click", function () {
    const name = document.getElementById("editName").value.trim();
    const email = document.getElementById("editEmail").value.trim().toLowerCase();
    const mobile = document.getElementById("editMobile").value.trim();

    // 1. Validate all three fields
    const nameOk = showFieldError("editName", validateName(name));
    const emailOk = showFieldError("editEmail", validateEmail(email));
    const mobileOk = showFieldError("editMobile", validateMobile(mobile));
    if (!nameOk || !emailOk || !mobileOk) return;

    // 2. The email must not belong to ANOTHER student
    const session = getSession();
    if (findDuplicates(email, null, session.roll).length > 0) {
      showFieldError("editEmail", "This email address is used by another student.");
      return;
    }

    // 3. Update the stored record (localStorage)
    const students = getStudents();
    const index = students.findIndex(function (s) { return s.roll === session.roll; });
    students[index].name = name;
    students[index].email = email;
    students[index].mobile = mobile;
    saveStudents(students);

    // 4. Update the session and refresh the page text - no reload needed
    saveSession(students[index]);
    fillStudentDetails();

    editPanel.classList.add("hidden");
    showMessage("profileMessage", "✅ Profile updated successfully.", "success");
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}
