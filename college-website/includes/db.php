<?php
/* ==========================================================
   includes/db.php  -  connects to MySQL using PDO
   Usage in any page:   $pdo = getPDO();
   ========================================================== */
require_once __DIR__ . '/../config.php';

function getPDO(): PDO
{
    static $pdo = null;              // keep ONE connection for the whole request

    if ($pdo === null) {
        $dsn = 'mysql:host=' . DB_HOST . ';dbname=' . DB_NAME . ';charset=utf8mb4';
        try {
            $pdo = new PDO($dsn, DB_USER, DB_PASS, [
                PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,   // show errors as exceptions
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,         // rows come back as arrays
                PDO::ATTR_EMULATE_PREPARES   => false,                    // real prepared statements
            ]);
        } catch (PDOException $ex) {
            error_log('DB connection failed: ' . $ex->getMessage());      // details go to the log only
            http_response_code(500);
            echo '<p style="font-family:Arial;padding:20px;">Could not connect to the database.<br>'
               . 'Check that <b>MySQL is running</b> in the XAMPP Control Panel and that you imported '
               . '<b>database.sql</b> in phpMyAdmin.</p>';
            exit;
        }
    }
    return $pdo;
}
