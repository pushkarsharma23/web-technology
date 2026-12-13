<?php
/* ==========================================================
   includes/functions.php  -  helpers used by every PHP page
     1. Session start + allowed values (arrays / constants)
     2. Safe output (XSS protection) and input cleaning
     3. Server-side validation
     4. Duplicate check (prepared statement)
     5. CSRF token, flash messages, admin check
   ========================================================== */

// ---------- 1. SESSION + ALLOWED VALUES ----------
if (session_status() === PHP_SESSION_NONE) {
    session_set_cookie_params(['httponly' => true, 'samesite' => 'Lax']);
    session_start();
}

// [Concept: Arrays] the same choices as the dropdowns on admission.html
const COURSES    = ['B.Tech', 'BCA', 'BBA', 'B.Sc', 'B.Com'];
const BRANCHES   = ['Computer Science', 'Information Technology', 'Electronics and Communication',
                    'Mechanical Engineering', 'Civil Engineering'];
const CATEGORIES = ['General', 'OBC', 'SC', 'ST', 'Other'];
const SEMESTERS  = ['1st Semester', '2nd Semester', '3rd Semester', '4th Semester',
                    '5th Semester', '6th Semester', '7th Semester', '8th Semester'];
const GENDERS    = ['male' => 'Male', 'female' => 'Female', 'other' => 'Other'];   // key => label
const HOBBIES    = ['sports', 'music', 'reading'];

// Patterns (regular expressions) used by the validators
const NAME_PATTERN   = '~^[A-Za-z][A-Za-z .\'-]{2,59}$~';
const PLACE_PATTERN  = '~^[A-Za-z][A-Za-z .\'-]{1,49}$~';
const ROLL_PATTERN   = '~^[A-Za-z0-9/-]{5,20}$~';
const MOBILE_PATTERN = '~^[0-9]{10}$~';
const PIN_PATTERN    = '~^[0-9]{6}$~';


// ---------- 2. SAFE OUTPUT + CLEANING ----------

// e() = "escape". Use it on EVERYTHING you print that came from a user.
// It turns  <script>  into  &lt;script&gt;  so the browser shows it as text
// instead of running it. This is the main protection against XSS.
function e($value): string
{
    return htmlspecialchars((string)$value, ENT_QUOTES, 'UTF-8');
}

// clean() = remove spaces around the text. If someone sends an array
// (e.g. name[]=x) instead of text, we treat it as empty.
function clean($value): string
{
    return is_string($value) ? trim($value) : '';
}


// ---------- 3. SERVER-SIDE VALIDATION ----------

// Checks the 6 fields stored in the database.
// Returns:  [ list of error messages, array of cleaned values ]
function validateRecord(array $input): array
{
    $errors = [];
    $data = [
        'student_name' => clean($input['student_name'] ?? ''),
        'roll_number'  => clean($input['roll_number'] ?? ''),
        'email'        => strtolower(clean($input['email'] ?? '')),
        'mobile'       => clean($input['mobile'] ?? ''),
        'course'       => clean($input['course'] ?? ''),
        'gender'       => strtolower(clean($input['gender'] ?? '')),
    ];

    // Name
    if ($data['student_name'] === '') {
        $errors[] = 'Student name is required.';
    } elseif (!preg_match(NAME_PATTERN, $data['student_name'])) {
        $errors[] = 'Student name may contain only letters, spaces, dots, hyphens (3 to 60 characters).';
    }

    // Roll / enrollment number
    if ($data['roll_number'] === '') {
        $errors[] = 'Roll / enrollment number is required.';
    } elseif (!preg_match(ROLL_PATTERN, $data['roll_number'])) {
        $errors[] = 'Roll number must be 5 to 20 characters (letters, digits, / or -).';
    }

    // Email
    if ($data['email'] === '') {
        $errors[] = 'Email address is required.';
    } elseif (strlen($data['email']) > 100 || !filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
        $errors[] = 'Please enter a valid email address (like name@example.com).';
    }

    // Mobile
    if ($data['mobile'] === '') {
        $errors[] = 'Mobile number is required.';
    } elseif (!preg_match(MOBILE_PATTERN, $data['mobile'])) {
        $errors[] = 'Mobile number must be exactly 10 digits.';
    }

    // Course must be one of the allowed values
    if ($data['course'] === '') {
        $errors[] = 'Please select a course.';
    } elseif (!in_array($data['course'], COURSES, true)) {
        $errors[] = 'The selected course is not valid.';
    }

    // Gender: convert "male" -> "Male"
    if ($data['gender'] === '') {
        $errors[] = 'Please select a gender.';
    } elseif (!isset(GENDERS[$data['gender']])) {
        $errors[] = 'The selected gender is not valid.';
    } else {
        $data['gender'] = GENDERS[$data['gender']];
    }

    return [$errors, $data];
}


// ---------- 4. DUPLICATE CHECK ----------

// Is this roll number or email already used by ANOTHER admission?
// $ignoreId lets a record keep its own values while being edited.
function findDuplicateErrors(PDO $pdo, string $roll, string $email, int $ignoreId = 0): array
{
    // Prepared statement: the values are sent separately from the SQL,
    // so they can never change the meaning of the query (no SQL injection).
    $stmt = $pdo->prepare(
        'SELECT roll_number, email FROM admissions
         WHERE (roll_number = :roll OR email = :email) AND id <> :id'
    );
    $stmt->execute([':roll' => $roll, ':email' => $email, ':id' => $ignoreId]);

    $errors = [];
    foreach ($stmt->fetchAll() as $row) {                       // [Concept: loops]
        if (strcasecmp($row['roll_number'], $roll) === 0) {
            $errors['roll'] = 'An admission with this roll number already exists.';
        }
        if (strcasecmp($row['email'], $email) === 0) {
            $errors['email'] = 'An admission with this email address already exists.';
        }
    }
    return array_values($errors);
}


// ---------- 5. CSRF TOKEN, FLASH MESSAGES, ADMIN CHECK ----------

// CSRF token: a secret code placed in every form that changes data.
// A fake form on another website cannot know it, so it cannot delete/edit for you.
function csrfToken(): string
{
    if (empty($_SESSION['csrf'])) {
        $_SESSION['csrf'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf'];
}

function csrfField(): string
{
    return '<input type="hidden" name="csrf_token" value="' . e(csrfToken()) . '">';
}

function verifyCsrf(): bool
{
    $sent = $_POST['csrf_token'] ?? '';
    return is_string($sent) && hash_equals($_SESSION['csrf'] ?? '', $sent);
}

// Flash message: shown once on the NEXT page, then forgotten.
function setFlash(string $type, string $text): void
{
    $_SESSION['flash'] = ['type' => $type, 'text' => $text];   // type: success | error
}

function showFlash(): void
{
    if (!empty($_SESSION['flash'])) {
        $flash = $_SESSION['flash'];
        unset($_SESSION['flash']);
        echo '<div class="msg msg-' . e($flash['type']) . '">' . e($flash['text']) . '</div>';
    }
}

function isAdmin(): bool
{
    return !empty($_SESSION['is_admin']);
}

// Put this at the top of every admin page
function requireAdmin(): void
{
    if (!isAdmin()) {
        header('Location: admin_login.php');
        exit;
    }
}
