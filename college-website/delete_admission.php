<?php
/* ==========================================================
   delete_admission.php  -  DELETE one admission record
   Only accepts POST (from the Delete button) with a valid CSRF token.
   The "Are you sure?" question is asked by js/admin.js before sending.
   ========================================================== */
require_once __DIR__ . '/includes/functions.php';
require_once __DIR__ . '/includes/db.php';

requireAdmin();

if ($_SERVER['REQUEST_METHOD'] !== 'POST' || !verifyCsrf()) {
    setFlash('error', 'Invalid request. Nothing was deleted.');
    header('Location: admin_admissions.php');
    exit;
}

$id = (int)($_POST['id'] ?? 0);

try {
    $pdo = getPDO();
    $stmt = $pdo->prepare('DELETE FROM admissions WHERE id = :id');
    $stmt->execute([':id' => $id]);

    if ($stmt->rowCount() > 0) {
        setFlash('success', 'Record #' . $id . ' was deleted.');
    } else {
        setFlash('error', 'Record #' . $id . ' was not found.');
    }
} catch (PDOException $ex) {
    error_log('Admission delete failed: ' . $ex->getMessage());
    setFlash('error', 'Sorry, the record could not be deleted.');
}

header('Location: admin_admissions.php');
exit;
