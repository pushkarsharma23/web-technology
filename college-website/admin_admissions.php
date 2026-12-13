<?php
/* ==========================================================
   admin_admissions.php  -  Admin Admission Management Page
     READ   : shows every admission in an HTML table
     UPDATE : each row has an Edit link  (edit_admission.php)
     DELETE : each row has a Delete button (asks for confirmation)
   Search uses $_GET:  admin_admissions.php?q=riya
   ========================================================== */
require_once __DIR__ . '/includes/functions.php';
require_once __DIR__ . '/includes/db.php';

requireAdmin();                          // not logged in? -> login page

$pdo = getPDO();

// ---------- READ: get the records ----------
$search = clean($_GET['q'] ?? '');       // [Concept: $_GET]

if ($search !== '') {
    // Escape % and _ so they are searched as normal characters
    $safe = str_replace(['\\', '%', '_'], ['\\\\', '\\%', '\\_'], $search);
    $like = '%' . $safe . '%';

    $stmt = $pdo->prepare(
        'SELECT * FROM admissions
         WHERE student_name LIKE :s1 OR roll_number LIKE :s2 OR email LIKE :s3 OR course LIKE :s4
         ORDER BY id DESC'
    );
    $stmt->execute([':s1' => $like, ':s2' => $like, ':s3' => $like, ':s4' => $like]);
} else {
    $stmt = $pdo->query('SELECT * FROM admissions ORDER BY id DESC');
}
$admissions = $stmt->fetchAll();

// Row to highlight after an edit ("display updated information")
$highlightId = (int)($_SESSION['highlight'] ?? 0);
unset($_SESSION['highlight']);

$pageTitle = 'Manage Admissions';
$extraScripts = ['js/admin.js'];
require __DIR__ . '/includes/header.php';
?>

<div class="php-box">
    <div class="admin-bar">
        <h1>Admission Records</h1>
        <form method="post" action="admin_logout.php">
            <?= csrfField() ?>
            <button type="submit" class="btn btn-gray">Logout</button>
        </form>
    </div>

    <?php showFlash(); ?>

    <form method="get" action="admin_admissions.php" class="search-form">
        <input type="text" name="q" value="<?= e($search) ?>" placeholder="Search name, roll no, email or course">
        <button type="submit" class="btn">Search</button>
        <?php if ($search !== ''): ?>
            <a class="btn btn-gray" href="admin_admissions.php">Clear</a>
        <?php endif; ?>
        <a class="btn" href="admission.html">➕ New Admission</a>
    </form>

    <p class="count-text">
        Showing <strong><?= count($admissions) ?></strong> record(s)
        <?php if ($search !== ''): ?>for "<?= e($search) ?>"<?php endif; ?>
    </p>

    <?php if (count($admissions) === 0): ?>
        <div class="msg msg-info">No admission records found.</div>
    <?php else: ?>
        <div class="table-scroll">
        <table class="admin-table">
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Student Name</th>
                    <th>Roll Number</th>
                    <th>Email</th>
                    <th>Mobile</th>
                    <th>Course</th>
                    <th>Gender</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
            <?php foreach ($admissions as $row): ?>
                <tr<?= ((int)$row['id'] === $highlightId) ? ' class="row-highlight"' : '' ?>>
                    <td><?= (int)$row['id'] ?></td>
                    <td><?= e($row['student_name']) ?></td>
                    <td><?= e($row['roll_number']) ?></td>
                    <td><?= e($row['email']) ?></td>
                    <td><?= e($row['mobile']) ?></td>
                    <td><?= e($row['course']) ?></td>
                    <td><?= e($row['gender']) ?></td>
                    <td class="actions">
                        <a class="btn" href="edit_admission.php?id=<?= (int)$row['id'] ?>">Edit</a>

                        <!-- admin.js asks "Are you sure?" before this form is sent -->
                        <form method="post" action="delete_admission.php" class="delete-form"
                              data-name="<?= e($row['student_name']) ?>">
                            <?= csrfField() ?>
                            <input type="hidden" name="id" value="<?= (int)$row['id'] ?>">
                            <button type="submit" class="btn btn-danger">Delete</button>
                        </form>
                    </td>
                </tr>
            <?php endforeach; ?>
            </tbody>
        </table>
        </div>
    <?php endif; ?>
</div>

<?php require __DIR__ . '/includes/footer.php'; ?>
