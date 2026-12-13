/* ==========================================================
   login.js  -  Student login
   Uses helpers from validation.js (load that file first).

   Features:
     - login with roll number OR email + password
     - clear messages (empty fields, wrong details, success)
     - Remember Me (localStorage) - saves ONLY the roll/email
     - session saved in sessionStorage, then redirect to dashboard
     - login attempt counter: 3 wrong tries = button locked for 30 s
   ========================================================== */

const loginBtn = document.getElementById("loginBtn");
const usernameInput = document.getElementById("username");
const passwordInput = document.getElementById("password");
const rememberBox = document.getElementById("rememberMe");

const REMEMBER_KEY = "rememberedLogin";   // localStorage key
const MAX_ATTEMPTS = 3;                   // wrong tries allowed
const LOCK_SECONDS = 30;                  // how long the button stays locked

let failedAttempts = Number(sessionStorage.getItem("failedAttempts")) || 0;


/* ---------- Remember Me: fill the box if something was saved ---------- */
const rememberedLogin = localStorage.getItem(REMEMBER_KEY);
if (rememberedLogin) {
  usernameInput.value = rememberedLogin;
  rememberBox.checked = true;
}


/* ---------- Messages from other pages (logout, timeout...) ---------- */
const reason = new URLSearchParams(window.location.search).get("reason");
if (reason === "logout") {
  showMessage("loginMessage", "✅ You have been logged out successfully.", "success");
} else if (reason === "timeout") {
  showMessage("loginMessage", "⏰ You were logged out because of inactivity. Please log in again.", "info");
} else if (reason === "login-required") {
  showMessage("loginMessage", "🔒 Please log in to open the student portal.", "info");
}


/* ---------- Login attempt counter (lock the button) ---------- */
function startLockTimer() {
  const lockUntil = Number(sessionStorage.getItem("lockUntil")) || 0;
  if (lockUntil <= Date.now()) return;      // not locked

  loginBtn.disabled = true;

  function tick() {
    const secondsLeft = Math.ceil((lockUntil - Date.now()) / 1000);
    if (secondsLeft <= 0) {
      clearInterval(timer);
      sessionStorage.removeItem("lockUntil");
      sessionStorage.removeItem("failedAttempts");
      failedAttempts = 0;
      loginBtn.disabled = false;
      loginBtn.textContent = "Login";
      showMessage("loginMessage", "You can try logging in again now.", "info");
    } else {
      loginBtn.textContent = "Try again in " + secondsLeft + "s";
    }
  }
  const timer = setInterval(tick, 1000);
  tick();
}
startLockTimer();   // in case the page was refreshed while locked


/* ---------- The main login function ---------- */
function handleLogin() {
  if (loginBtn.disabled) return;            // Enter key while locked

  // 1. Read what the user typed
  const username = usernameInput.value.trim();
  const password = passwordInput.value;

  // 2. Empty field checks
  if (username === "" && password === "") {
    showMessage("loginMessage", "⚠️ Please enter your roll number / email and password.", "error");
    return;
  }
  if (username === "") {
    showMessage("loginMessage", "⚠️ Please enter your roll number or email.", "error");
    return;
  }
  if (password === "") {
    showMessage("loginMessage", "⚠️ Please enter your password.", "error");
    return;
  }

  // 3. Find the student in the registered records
  const student = findStudentByLogin(username);

  // 4. Correct details?
  if (student && student.password === password) {
    failedAttempts = 0;
    sessionStorage.removeItem("failedAttempts");

    // Remember Me: save only the roll/email, never the password
    if (rememberBox.checked) localStorage.setItem(REMEMBER_KEY, username);
    else localStorage.removeItem(REMEMBER_KEY);

    saveSession(student);                          // sessionStorage (no password)
    sessionStorage.setItem("showWelcome", "yes");  // dashboard shows a welcome pop-up once

    showMessage("loginMessage", "✅ Login successful! Opening your dashboard...", "success");
    setTimeout(function () {
      window.location.href = "student-portal.html";
    }, 800);
  } else {
    failedAttempts++;
    sessionStorage.setItem("failedAttempts", failedAttempts);

    if (failedAttempts >= MAX_ATTEMPTS) {
      sessionStorage.setItem("lockUntil", Date.now() + LOCK_SECONDS * 1000);
      showMessage("loginMessage", "🚫 Too many failed attempts. Login is locked for " + LOCK_SECONDS + " seconds.", "error");
      startLockTimer();
    } else {
      const left = MAX_ATTEMPTS - failedAttempts;
      showMessage("loginMessage", "❌ Invalid roll number/email or password. " + left + " attempt(s) left.", "error");
    }
  }
}

/* ---------- Events ---------- */
loginBtn.addEventListener("click", handleLogin);

// Pressing Enter inside a box also logs in
[usernameInput, passwordInput].forEach(function (box) {
  box.addEventListener("keydown", function (event) {
    if (event.key === "Enter") handleLogin();
  });
});
