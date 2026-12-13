<?php
/* ==========================================================
   admin_login.php  -  only the administrator may manage admissions
   (credentials live in config.php, which is NOT uploaded to GitHub)
   ========================================================== */
require_once __DIR__ . '/includes/functions.php';

if (isAdmin()) {                         // already logged in
    header('Location: admin_admissions.php');
    exit;
}

$error = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $username = clean($_POST['username'] ?? '');
    $password = is_string($_POST['password'] ?? null) ? $_POST['password'] : '';

    $userOk = hash_equals(ADMIN_USER, $username);
    $passOk = password_verify($password, ADMIN_PASSWORD_HASH);   // compares with the HASH

    if ($userOk && $passOk) {
        session_regenerate_id(true);     // new session id after login (security)
        $_SESSION['is_admin'] = true;
        header('Location: admin_admissions.php');
        exit;
    }
    usleep(500000);                      // small delay slows down password guessing
    $error = 'Invalid username or password.';
}

$pageTitle = 'Admin Login';
require __DIR__ . '/includes/header.php';
?>

<div class="form-box" style="width:420px;">
    <h1 class="heading1">Admin Login</h1>
    <br>
    <?php if ($error !== ''): ?>
        <div class="msg msg-error"><?= e($error) ?></div>
    <?php endif; ?>

    <form method="post" action="admin_login.php">
        <label for="username">Username:</label>
        <input type="text" id="username" name="username" autocomplete="username" required><br>

        <label for="password">Password:</label>
        <input type="password" id="password" name="password" autocomplete="current-password" required><br>

        <div class="buttons">
            <button type="submit" class="btn">Login</button>
        </div>
    </form>
</div>

<?php require __DIR__ . '/includes/footer.php'; ?>
