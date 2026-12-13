/* ==========================================================
   calculator.js  -  Student Marks Calculator
   Reads 5 subject marks, checks they are 0-100, then shows
   total, percentage and grade WITHOUT reloading the page.
   ========================================================== */

const subjectIds = ["sub1", "sub2", "sub3", "sub4", "sub5"];
const calcBtn = document.getElementById("calcBtn");
const calcResetBtn = document.getElementById("calcResetBtn");
const calcResult = document.getElementById("calcResult");

// Decide the grade using if / else-if conditions
function getGrade(percentage) {
  if (percentage >= 90) return "O (Outstanding)";
  else if (percentage >= 80) return "A+ (Excellent)";
  else if (percentage >= 70) return "A (Very Good)";
  else if (percentage >= 60) return "B (Good)";
  else if (percentage >= 50) return "C (Average)";
  else if (percentage >= 40) return "D (Pass)";
  else return "F (Fail)";
}

// Check ONE input box. Returns an error text, or "" if it is fine.
function checkMarks(input) {
  const raw = input.value.trim();
  const label = input.dataset.label;
  input.classList.remove("invalid");

  if (raw === "") {
    input.classList.add("invalid");
    return "Enter marks for " + label + ".";
  }
  const marks = Number(raw);
  if (isNaN(marks) || marks < 0 || marks > 100) {
    input.classList.add("invalid");
    return label + " marks must be between 0 and 100.";
  }
  return "";
}

function calculateResult() {
  let total = 0;
  const errors = [];

  // Loop through all five subjects
  subjectIds.forEach(function (id) {
    const input = document.getElementById(id);
    const error = checkMarks(input);
    if (error !== "") {
      errors.push(error);
    } else {
      total += Number(input.value);
    }
  });

  // If anything is wrong, show the errors and stop
  if (errors.length > 0) {
    calcResult.className = "result-box fail";
    calcResult.innerHTML = "<strong>Please fix the following:</strong><br>" + errors.join("<br>");
    return;
  }

  const maxTotal = subjectIds.length * 100;
  const percentage = (total / maxTotal) * 100;
  const grade = getGrade(percentage);
  const passed = percentage >= 40;

  calcResult.className = passed ? "result-box pass" : "result-box fail";
  calcResult.innerHTML =
    "<strong>Total Marks:</strong> " + total + " / " + maxTotal + "<br>" +
    "<strong>Percentage:</strong> " + percentage.toFixed(2) + "%<br>" +
    "<strong>Grade:</strong> " + grade + "<br>" +
    "<strong>Result:</strong> " + (passed ? "PASS ✅" : "FAIL ❌");
}

function resetCalculator() {
  subjectIds.forEach(function (id) {
    const input = document.getElementById(id);
    input.value = "";
    input.classList.remove("invalid");
  });
  calcResult.className = "result-box hidden";
  calcResult.innerHTML = "";
}

if (calcBtn) {
  calcBtn.addEventListener("click", calculateResult);
  calcResetBtn.addEventListener("click", resetCalculator);

  // "change" event: check each box as soon as the user leaves it
  subjectIds.forEach(function (id) {
    document.getElementById(id).addEventListener("change", function () {
      checkMarks(this);
    });
  });
}
