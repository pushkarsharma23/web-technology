/* ==========================================================
   script.js  -  code shared by EVERY page
   Features: dark mode, mobile menu, back-to-top button,
             date & time, show/hide info, photo gallery
   NOTE: Each feature first checks "does this element exist
   on this page?" so the same file works everywhere.
   ========================================================== */

/* ---------- 1. LIGHT / DARK MODE (uses localStorage) ----------
   localStorage keeps data even after the browser is closed,
   so the theme choice is remembered next time.               */
const themeBtn = document.getElementById("themeToggle");

function applyTheme(theme) {
  if (theme === "dark") {
    document.body.classList.add("dark-mode");     // add a CSS class
  } else {
    document.body.classList.remove("dark-mode");  // remove it again
  }
  if (themeBtn) {
    themeBtn.textContent = theme === "dark" ? "☀️ Light" : "🌙 Dark";
  }
}

// When the page loads, read the saved theme (default = "light")
applyTheme(localStorage.getItem("theme") || "light");

if (themeBtn) {
  themeBtn.addEventListener("click", function () {
    const newTheme = document.body.classList.contains("dark-mode") ? "light" : "dark";
    localStorage.setItem("theme", newTheme);   // save the choice
    applyTheme(newTheme);
  });
}

/* ---------- 2. MOBILE NAVIGATION MENU ---------- */
const menuBtn = document.getElementById("menuBtn");
const navLinks = document.getElementById("navLinks");

if (menuBtn && navLinks) {
  menuBtn.addEventListener("click", function () {
    navLinks.classList.toggle("open");   // open <-> closed
    menuBtn.textContent = navLinks.classList.contains("open") ? "✕" : "☰";
  });
}

/* ---------- 3. BACK TO TOP BUTTON ---------- */
const topBtn = document.getElementById("topBtn");

if (topBtn) {
  window.addEventListener("scroll", function () {
    // show the button only after scrolling down 200px
    topBtn.style.display = window.scrollY > 200 ? "block" : "none";
  });
  topBtn.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

/* ---------- 4. CURRENT DATE AND TIME (homepage) ---------- */
const dateTimeBox = document.getElementById("dateTime");

function updateDateTime() {
  const now = new Date();
  const dateText = now.toLocaleDateString("en-IN", {
    weekday: "long", day: "numeric", month: "long", year: "numeric"
  });
  const timeText = now.toLocaleTimeString("en-IN");
  dateTimeBox.textContent = "📅 " + dateText + "   ⏰ " + timeText;
}

if (dateTimeBox) {
  updateDateTime();
  setInterval(updateDateTime, 1000);   // refresh every 1 second
}

/* ---------- 5. SHOW / HIDE MORE COLLEGE INFORMATION ---------- */
const infoBtn = document.getElementById("toggleInfoBtn");
const moreInfo = document.getElementById("moreInfo");

if (infoBtn && moreInfo) {
  infoBtn.addEventListener("click", function () {
    const isHidden = moreInfo.classList.toggle("hidden");
    infoBtn.textContent = isHidden ? "Show More Information" : "Hide Information";
  });
}

/* ---------- 6. PHOTO GALLERY (click to enlarge) ---------- */
const galleryImages = document.querySelectorAll("#img .img");
const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightboxImg");
const lightboxCaption = document.getElementById("lightboxCaption");
const hoverText = document.getElementById("hoverText");

if (lightbox) {
  galleryImages.forEach(function (photo) {
    // click -> open the big picture
    photo.addEventListener("click", function () {
      lightboxImg.src = photo.src;
      lightboxCaption.textContent = photo.alt;
      lightbox.classList.add("show");
    });
    // mouseover / mouseout -> show a hint text
    photo.addEventListener("mouseover", function () {
      hoverText.textContent = "👆 Click to enlarge: " + photo.alt;
    });
    photo.addEventListener("mouseout", function () {
      hoverText.textContent = "Hover over a photo and click to enlarge it.";
    });
  });

  function closeLightbox() {
    lightbox.classList.remove("show");
  }
  lightbox.addEventListener("click", closeLightbox);
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closeLightbox();
  });
}
