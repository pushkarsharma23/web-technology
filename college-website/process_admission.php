<?php
/* ==========================================================
   process_admission.php  -  receives the Student Admission Form
   (admission.html sends its data here with method="post")

   Steps:
     1. Receive the data with $_POST
     2. Validate every field on the SERVER (never trust the browser)
     3. Check for a duplicate admission
     4. INSERT the record into MySQL (prepared statement)  -> CREATE
     5. Show errors, or a success message with the details
   ========================================================== */
require_once __DIR__ . '/includes/functions.php';
require_once __DIR__ . '/includes/db.php';

// Only form submissions (POST) are accepted. If someone opens this
// address directly (GET), send them to the form.
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Location: admission.html');
    exit;
}

// ---------- 1. RECEIVE ($_POST) ----------
// The 6 fields that are saved in the database.
// (left side = database column, right side = name used in admission.html)
$dbInput = [
    'student_name' => $_POST['studentname'] ?? '',
    'roll_number'  => $_POST['enrollment'] ?? '',
    'email'        => $_POST['email'] ?? '',
    'mobile'       => $_POST['mobile'] ?? '',
    'course'       => $_POST['course'] ?? '',
    'gender'       => $_POST['gender'] ?? '',
];

// ---------- 2. VALIDATE ----------
list($errors, $record) = validateRecord($dbInput);      // errors + cleaned values

// The remaining form fields are validated here
$fatherName = clean($_POST['fathername'] ?? '');
$motherName = clean($_POST['mothername'] ?? '');
$dob        = clean($_POST['dob'] ?? '');
$category   = clean($_POST['category'] ?? '');
$branch     = clean($_POST['branch'] ?? '');
$semester   = clean($_POST['semester'] ?? '');
$address    = clean($_POST['address'] ?? '');
$city       = clean($_POST['city'] ?? '');
$state      = clean($_POST['state'] ?? '');
$pincode    = clean($_POST['pincode'] ?? '');

if ($fatherName === '') {
    $errors[] = "Father's name is required.";
} elseif (!preg_match(NAME_PATTERN, $fatherName)) {
    $errors[] = "Father's name may contain only letters, spaces, dots, hyphens.";
}

if ($motherName === '') {
    $errors[] = "Mother's name is required.";
} elseif (!preg_match(NAME_PATTERN, $motherName)) {
    $errors[] = "Mother's name may contain only letters, spaces, dots, hyphens.";
}

// Date of birth: must be a real date in the past
$dobDate = DateTime::createFromFormat('Y-m-d', $dob);
if ($dob === '') {
    $errors[] = 'Date of birth is required.';
} elseif (!$dobDate || $dobDate->format('Y-m-d') !== $dob) {
    $errors[] = 'Date of birth is not a valid date.';
} elseif ($dobDate >= new DateTime('today')) {
    $errors[] = 'Date of birth must be in the past.';
}

if ($category === '') {
    $errors[] = 'Please select a category.';
} elseif (!in_array($category, CATEGORIES, true)) {
    $errors[] = 'The selected category is not valid.';
}

if ($branch === '') {
    $errors[] = 'Please select a branch.';
} elseif (!in_array($branch, BRANCHES, true)) {
    $errors[] = 'The selected branch is not valid.';
}

if ($semester === '') {
    $errors[] = 'Please select a semester.';
} elseif (!in_array($semester, SEMESTERS, true)) {
    $errors[] = 'The selected semester is not valid.';
}

if ($address === '') {
    $errors[] = 'Address is required.';
} elseif (strlen($address) < 5 || strlen($address) > 255) {
    $errors[] = 'Address must be between 5 and 255 characters.';
}

if ($city === '') {
    $errors[] = 'City is required.';
} elseif (!preg_match(PLACE_PATTERN, $city)) {
    $errors[] = 'City may contain only letters, spaces, dots, hyphens.';
}

if ($state === '') {
    $errors[] = 'State is required.';
} elseif (!preg_match(PLACE_PATTERN, $state)) {
    $errors[] = 'State may contain only letters, spaces, dots, hyphens.';
}

if ($pincode === '') {
    $errors[] = 'PIN code is required.';
} elseif (!preg_match(PIN_PATTERN, $pincode)) {
    $errors[] = 'PIN code must be exactly 6 digits.';
}

if (!isset($_POST['declaration'])) {
    $errors[] = 'You must accept the declaration.';
}

// Hobbies are optional: keep only the allowed values
$hobbies = [];
if (isset($_POST['hobby']) && is_array($_POST['hobby'])) {
    foreach ($_POST['hobby'] as $hobby) {                // [Concept: loops]
        if (is_string($hobby) && in_array($hobby, HOBBIES, true)) {
            $hobbies[] = $hobby;
        }
    }
}

// ---------- 3 + 4. DUPLICATE CHECK, THEN INSERT (CREATE) ----------
$newId = 0;
if (count($errors) === 0) {
    try {
        $pdo = getPDO();

        $errors = findDuplicateErrors($pdo, $record['roll_number'], $record['email']);

        if (count($errors) === 0) {
            $stmt = $pdo->prepare(
                'INSERT INTO admissions (student_name, roll_number, email, mobile, course, gender)
                 VALUES (:student_name, :roll_number, :email, :mobile, :course, :gender)'
            );
            $stmt->execute([
                ':student_name' => $record['student_name'],
                ':roll_number'  => $record['roll_number'],
                ':email'        => $record['email'],
                ':mobile'       => $record['mobile'],
                ':course'       => $record['course'],
                ':gender'       => $record['gender'],
            ]);
            $newId = (int)$pdo->lastInsertId();
        }
    } catch (PDOException $ex) {
        error_log('Admission insert failed: ' . $ex->getMessage());
        // 23000 = "duplicate entry" (two people submitted at the same moment)
        $errors[] = ($ex->getCode() === '23000')
            ? 'An admission with this roll number or email already exists.'
            : 'Sorry, something went wrong while saving. Please try again later.';
    }
}

// ---------- 5. SHOW THE RESULT ----------
$pageTitle = 'Admission Result';
require __DIR__ . '/includes/header.php';
?>

<div class="php-box">
<?php if (count($errors) > 0): ?>

    <h1>Admission Form Not Submitted</h1>
    <div class="msg msg-error">
        <strong>Please correct the following:</strong>
        <ul>
            <?php foreach ($errors as $error): ?>
                <li><?= e($error) ?></li>
            <?php endforeach; ?>
        </ul>
    </div>
    <p>
        <a class="btn" href="javascript:history.back()">← Go back and fix the form</a>
    </p>

<?php else: ?>

    <h1>Admission Submitted Successfully</h1>
    <div class="msg msg-success">
        ✅ Thank you, <?= e($record['student_name']) ?>! Your admission form has been received.
        Your application ID is <strong>#<?= (int)$newId ?></strong>.
    </div>

    <h3>Submitted Details</h3>
    <?php
    // [Concept: arrays + loops] label => value, printed row by row.
    // Every value goes through e() so no HTML/JavaScript can be injected.
    $details = [
        'Student Name'       => $record['student_name'],
        "Father's Name"      => $fatherName,
        "Mother's Name"      => $motherName,
        'Date of Birth'      => $dob,
        'Gender'             => $record['gender'],
        'Category'           => $category,
        'Course'             => $record['course'],
        'Branch'             => $branch,
        'Semester'           => $semester,
        'Enrollment Number'  => $record['roll_number'],
        'Mobile Number'      => $record['mobile'],
        'Email'              => $record['email'],
        'Address'            => $address,
        'City'               => $city,
        'State'              => $state,
        'PIN Code'           => $pincode,
        'Hobbies'            => count($hobbies) > 0 ? implode(', ', array_map('ucfirst', $hobbies)) : 'None selected',
    ];
    ?>
    <div class="table-scroll">
    <table class="admin-table">
        <?php foreach ($details as $label => $value): ?>
            <tr>
                <th><?= e($label) ?></th>
                <td><?= e($value) ?></td>
            </tr>
        <?php endforeach; ?>
    </table>
    </div>

    <p style="margin-top:18px;">
        <?php print '<a class="btn" href="admission.html">Submit another admission</a> '; ?>
        <a class="btn btn-gray" href="index.html">Back to Home</a>
    </p>

<?php endif; ?>
</div>

<?php require __DIR__ . '/includes/footer.php'; ?>
