<?php
/* ==========================================================
   edit_admission.php  -  UPDATE one admission record
     GET  edit_admission.php?id=5  -> shows the form filled with record 5
     POST                          -> validates and saves the changes
   ========================================================== */
require_once __DIR__ . '/includes/functions.php';
require_once __DIR__ . '/includes/db.php';

requireAdmin();

$pdo = getPDO();

// The id comes from the address bar (GET) or from the hidden field (POST).
// (int) forces it to be a number.
$id = (int)($_POST['id'] ?? $_GET['id'] ?? 0);

// ---------- Load the existing record ----------
$stmt = $pdo->prepare('SELECT * FROM admissions WHERE id = :id');
$stmt->execute([':id' => $id]);
$existing = $stmt->fetch();

if (!$existing) {
    setFlash('error', 'That admission record was not found.');
    header('Location: admin_admissions.php');
    exit;
}

$errors = [];
$form = $existing;                       // values shown in the form

// ---------- Save the changes (form submitted) ----------
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!verifyCsrf()) {
        $errors[] = 'Security check failed. Please reload the page and try again.';
    } else {
        list($errors, $clean) = validateRecord($_POST);
        $form = array_merge($existing, $clean);          // keep what the admin typed

        if (count($errors) === 0) {
            $errors = findDuplicateErrors($pdo, $clean['roll_number'], $clean['email'], $id);
        }

        if (count($errors) === 0) {
            try {
                $update = $pdo->prepare(
                    'UPDATE admissions
                     SET student_name = :student_name, roll_number = :roll_number, email = :email,
                         mobile = :mobile, course = :course, gender = :gender
                     WHERE id = :id'
                );
                $update->execute([
                    ':student_name' => $clean['student_name'],
                    ':roll_number'  => $clean['roll_number'],
                    ':email'        => $clean['email'],
                    ':mobile'       => $clean['mobile'],
                    ':course'       => $clean['course'],
                    ':gender'       => $clean['gender'],
                    ':id'           => $id,
                ]);

                setFlash('success', 'Record #' . $id . ' (' . $clean['student_name'] . ') was updated successfully.');
                $_SESSION['highlight'] = $id;
                header('Location: admin_admissions.php');   // show the updated table
                exit;
            } catch (PDOException $ex) {
                error_log('Admission update failed: ' . $ex->getMessage());
                $errors[] = ($ex->getCode() === '23000')
                    ? 'Another admission already uses this roll number or email.'
                    : 'Sorry, the record could not be updated. Please try again.';
            }
        }
    }
}

$pageTitle = 'Edit Admission';
require __DIR__ . '/includes/header.php';
?>

<div class="form-box">
    <h1 class="heading1">Edit Admission #<?= (int)$id ?></h1>
    <br>

    <?php if (count($errors) > 0): ?>
        <div class="msg msg-error">
            <strong>Please correct the following:</strong>
            <ul>
                <?php foreach ($errors as $error): ?>
                    <li><?= e($error) ?></li>
                <?php endforeach; ?>
            </ul>
        </div>
    <?php endif; ?>

    <form method="post" action="edit_admission.php?id=<?= (int)$id ?>">
        <?= csrfField() ?>
        <input type="hidden" name="id" value="<?= (int)$id ?>">

        <label for="student_name">Student Name:</label>
        <input type="text" id="student_name" name="student_name" maxlength="60"
               value="<?= e($form['student_name']) ?>" required><br>

        <label for="roll_number">Roll Number:</label>
        <input type="text" id="roll_number" name="roll_number" maxlength="20"
               value="<?= e($form['roll_number']) ?>" required><br>

        <label for="email">Email:</label>
        <input type="email" id="email" name="email" maxlength="100"
               value="<?= e($form['email']) ?>" required><br>

        <label for="mobile">Mobile Number:</label>
        <input type="tel" id="mobile" name="mobile" maxlength="10"
               value="<?= e($form['mobile']) ?>" required><br>

        <label for="course">Course:</label>
        <select id="course" name="course" required>
            <?php foreach (COURSES as $course): ?>
                <option value="<?= e($course) ?>" <?= ($form['course'] === $course) ? 'selected' : '' ?>>
                    <?= e($course) ?>
                </option>
            <?php endforeach; ?>
        </select><br>

        <label for="gender">Gender:</label>
        <select id="gender" name="gender" required>
            <?php foreach (GENDERS as $key => $label): ?>
                <option value="<?= e($key) ?>" <?= (strtolower($form['gender']) === $key) ? 'selected' : '' ?>>
                    <?= e($label) ?>
                </option>
            <?php endforeach; ?>
        </select><br>

        <div class="buttons">
            <button type="submit" class="btn">Save Changes</button>
            <a class="btn btn-gray" href="admin_admissions.php">Cancel</a>
        </div>
    </form>
</div>

<?php require __DIR__ . '/includes/footer.php'; ?>
