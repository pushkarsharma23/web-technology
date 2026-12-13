<?php
/* admin_logout.php - ends the admin session (POST + CSRF token) */
require_once __DIR__ . '/includes/functions.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST' && verifyCsrf()) {
    $_SESSION = [];                      // forget everything
    session_destroy();
}
header('Location: admin_login.php');
exit;
