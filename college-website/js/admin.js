/* ==========================================================
   admin.js  -  asks for confirmation before deleting a record
   Every <form class="delete-form" data-name="..."> is checked.
   ========================================================== */
document.querySelectorAll(".delete-form").forEach(function (form) {
  form.addEventListener("submit", function (event) {
    const name = form.dataset.name;
    const sure = confirm('Are you sure you want to delete the admission record of "' + name + '"?\n\nThis cannot be undone.');
    if (!sure) {
      event.preventDefault();   // cancel: the form is NOT sent
    }
  });
});
