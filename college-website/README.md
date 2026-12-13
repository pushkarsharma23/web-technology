# GCET Jammu – College Website + Student Registration & Login System

Web Technology lab project (HTML + CSS + JavaScript, no server).
All data lives in the browser: **localStorage** (student records, theme) and **sessionStorage** (login session).

> ⚠️ Classroom demo only. Never type a real password. A real system needs a server, password hashing and secure sessions.
> Forgot Password is simulated – no email is sent.

## Pages
| Page | Purpose |
|---|---|
| `register.html` | Registration (validation, strength meter, duplicate check) |
| `login.html` | Login by roll number or email, Remember Me, attempt counter |
| `forgot-password.html` | Simulated password reset |
| `student-portal.html` | Dashboard (protected) |
| `profile.html` | View / edit profile (protected) |
| `change-password.html` | Change password (protected) |
| `courses / results / notices / settings .html` | Other protected portal pages |

## JavaScript files (`js/`)
| File | What it does |
|---|---|
| `validation.js` | Shared helpers: regex patterns, student storage, validators, strength meter, show/hide, char counter |
| `register.js` | Registration logic |
| `login.js` | Login, Remember Me, failed-attempt lock |
| `forgot-password.js` | Reset password in 2 steps |
| `change-password.js` | Change password |
| `dashboard.js` | Session guard, fills student details, welcome pop-up, logout, auto logout |
| `profile.js` | Edit profile |
| `script.js` | (existing) dark mode, menu, gallery… |
| `admission.js` | (old `validation.js`, renamed) admission form validation |

Script order matters: `script.js` → `validation.js` → `dashboard.js` → page script.

## Where each required concept is used
| Concept | Where |
|---|---|
| Variables, data types, operators | all files (e.g. `MAX_ATTEMPTS`, `failedAttempts`) |
| Arrays & objects | `demoStudents` in `validation.js`; `registerChecks` in `register.js` |
| Functions & arrow functions | `validateName()…`; arrow functions in `register.js` |
| Conditionals | `login.js` `handleLogin()`, all validators |
| DOM manipulation | `showMessage()`, `showFieldError()`, `fillStudentDetails()` |
| Events | click / input / change / submit / keydown listeners everywhere |
| Regular expressions | `patterns` in `validation.js`, `getPasswordStrength()` |
| `find` / `filter` | `findStudentByLogin()` (find), `findDuplicates()` (filter) |
| localStorage / sessionStorage | `getStudents()/saveStudents()`, `saveSession()/getSession()` |
| JSON.stringify / JSON.parse | `saveStudents()`, `getStudents()`, `getSession()` |

## Demo accounts
`2512051 / 12345`, `2512052 / 23456`, `2512053 / 34567` (or log in with their email).

## Test checklist (use at least 2 accounts)
1. Register two new students; try a duplicate roll/email.
2. Log in by roll number and by email; try wrong passwords 3 times (30 s lock).
3. Tick Remember Me → log out → the roll/email is pre-filled.
4. Forgot password → reset → log in with the new password.
5. Profile → Edit → change name/email/mobile (page updates without reload).
6. Change password (wrong current password must fail).
7. Open `profile.html` in a new tab without logging in → redirected to login.
8. Logout (confirm dialog). Toggle dark mode and refresh.
9. Optional: in `dashboard.js` set `AUTO_LOGOUT_MINUTES = 0.2` to see auto logout.

## Reset all demo data
Browser DevTools → Application → Local Storage → delete `students`.

---

# PART 2 – PHP & MySQL (Admission form, CRUD, Admin page)

## Setup on XAMPP (one time)
1. Copy this whole folder to `C:\xampp\htdocs\college-website` (Mac/Linux: `htdocs` of your XAMPP).
2. Open the **XAMPP Control Panel** and **Start Apache** and **Start MySQL**.
3. Open **http://localhost/phpmyadmin** → **Import** → choose `database.sql` → **Go**.
   This creates the database `college_db` and the table `admissions` (with 2 sample rows).
4. Open the website at **http://localhost/college-website/index.html**
   (do NOT double-click the files: PHP only works through `http://localhost/...`).

| What | Address |
|---|---|
| Admission form | `http://localhost/college-website/admission.html` |
| Admin panel | `http://localhost/college-website/admin_admissions.php` |
| Admin login (demo) | `admin` / `admin123`  (change it – see Security) |

## New PHP files
| File | Purpose |
|---|---|
| `process_admission.php` | Receives the form with `$_POST`, validates, saves to MySQL (**CREATE**), shows errors or the success page |
| `admin_admissions.php` | Shows all records in a table (**READ**), search with `$_GET`, Edit + Delete buttons |
| `edit_admission.php` | Edit form + save changes (**UPDATE**) |
| `delete_admission.php` | Removes a record (**DELETE**) |
| `admin_login.php` / `admin_logout.php` | Only the admin can manage records |
| `database.sql` | Creates `college_db` and `admissions` |
| `config.php` | DB + admin settings (**not uploaded to GitHub**) |
| `config.example.php` | Safe template that IS uploaded |
| `includes/db.php` | PDO connection |
| `includes/functions.php` | Validation, `e()` output escaping, CSRF token, flash messages |
| `includes/header.php`, `footer.php` | Same college header/navbar on the PHP pages |
| `js/admin.js` | "Are you sure?" confirmation before deleting |

`admission.html` is unchanged except that its form now has `action="process_admission.php" method="post"`.
`js/admission.js` still checks the form in the browser first, then submits it. The server validates again.

## Where the PHP concepts are used
| Concept | Where |
|---|---|
| Syntax, variables, data types | every PHP file |
| `echo` / `print` | `<?= ?>` (short echo) everywhere; `print` in `process_admission.php` |
| Conditionals | `if / elseif` in `validateRecord()`, `process_admission.php` |
| Loops | `foreach` on the details table, `admin_admissions.php`, dropdowns in `edit_admission.php` |
| Arrays | `COURSES`, `GENDERS`… in `functions.php`; `$details` in `process_admission.php` |
| Functions | `validateRecord()`, `e()`, `clean()`, `findDuplicateErrors()`, `csrfToken()` |
| GET and POST | POST: admission form, edit, delete, login. GET: `?q=` search and `?id=` in `edit_admission.php` |
| `$_GET`, `$_POST` | `process_admission.php`, `admin_admissions.php`, `edit_admission.php` |
| Server-side validation | `validateRecord()` + extra checks in `process_admission.php` |

## Security features (good to explain in the viva)
- **Prepared statements (PDO)** for every query → protects against SQL injection.
- **XSS protection:** inputs are validated against allowed patterns/lists, and every value printed goes through `e()` (`htmlspecialchars`).
- **Admin login** (password stored as a **hash**, checked with `password_verify`).
- **CSRF token** on edit/delete/logout forms; delete only works with POST.
- **No passwords on GitHub:** `config.php` is in `.gitignore`; upload `config.example.php` instead.
  To set your own admin password, run `php -r "echo password_hash('YourPassword', PASSWORD_DEFAULT);"` and paste the result in `config.php`.

## Test checklist for the demonstration
1. Submit the admission form with valid data → success page with details, new row in phpMyAdmin.
2. Submit with a bad email / 9-digit mobile / empty fields → error list (also try switching off JavaScript to show the *server* check).
3. Submit the same roll number or email twice → "already exists" error.
4. Try typing `<script>alert(1)</script>` in the address field → it is shown as plain text.
5. Open `admin_admissions.php` while logged out → redirected to the login page.
6. Log in → search, Edit a record (updated row is highlighted), Delete (confirmation box appears).

## Troubleshooting
- *"Could not connect to the database"* → MySQL is not started in XAMPP, or `database.sql` was not imported, or `config.php` has a different user/password.
- *The page shows PHP code or downloads a file* → you opened it with `file://`; use `http://localhost/...`.
- *Apache will not start* → another program uses port 80 (Skype, IIS); stop it or change Apache's port.
