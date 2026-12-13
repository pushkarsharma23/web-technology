<?php
/* ==========================================================
   config.example.php  -  TEMPLATE (safe to upload to GitHub)

   1. Copy this file and name the copy  config.php
   2. Put your own values in config.php
   config.php is listed in .gitignore, so it is NOT uploaded.
   ========================================================== */

// ----- MySQL (XAMPP default: user "root" with an EMPTY password) -----
define('DB_HOST', 'localhost');
define('DB_NAME', 'college_db');
define('DB_USER', 'root');
define('DB_PASS', '');

// ----- Admin login for admin_admissions.php -----
define('ADMIN_USER', 'admin');
// A password HASH, not the password itself. Make your own in a terminal:
//   php -r "echo password_hash('YourNewPassword', PASSWORD_DEFAULT);"
define('ADMIN_PASSWORD_HASH', 'PASTE_YOUR_HASH_HERE');
