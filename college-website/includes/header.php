<?php
/* includes/header.php - same college header + navbar as the other pages.
   Set $pageTitle before including this file. */
require_once __DIR__ . '/functions.php';
$pageTitle = $pageTitle ?? 'GCET Jammu';
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?= e($pageTitle) ?> - GCET Jammu</title>
    <link rel="stylesheet" href="style.css">
</head>
<body class="form">
    <div class="heading">
        <a href="index.html"> <img class="gcetlogo" src="gcetlogo.jpg" alt=""> </a>
        <h1 class="college-name"> GOVERNMENT COLLEGE OF ENGINEERING &amp; TECHNOLOGY, JAMMU (Autonomous College) </h1>
    </div>
    <header>
        <div class="navbar">
            <button class="menu-btn" id="menuBtn" type="button" aria-label="Toggle menu">☰</button>
            <nav class="nav-links" id="navLinks">
                <a class="bar" href="home.html">Home</a>
                <a class="bar" href="faculty.html">Faculty</a>
                <a class="bar" href="student-portal.html">Students</a>
                <a class="bar" href="gallery.html">photo gallery</a>
                <a class="bar" href="admission.html">Student admission form</a>
            </nav>
            <button class="theme-btn" id="themeToggle" type="button">🌙 Dark</button>
        </div>
    </header>
