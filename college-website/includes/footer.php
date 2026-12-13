<?php
/* includes/footer.php - closes the page. Optional: set $extraScripts = ['js/admin.js']; */
$extraScripts = $extraScripts ?? [];
?>
    <button id="topBtn" type="button" title="Back to top">↑</button>
    <script src="js/script.js"></script>
<?php foreach ($extraScripts as $scriptFile): ?>
    <script src="<?= e($scriptFile) ?>"></script>
<?php endforeach; ?>
</body>
</html>
