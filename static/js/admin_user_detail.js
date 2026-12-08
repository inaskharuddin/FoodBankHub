// Keep older admin account forms compatible with the shared confirmation modal.
document.querySelectorAll("form[data-admin-action-confirm]").forEach((form) => {
  form.dataset.confirmModal = "";
  form.dataset.confirmTitle ||= "Confirm account action";
  form.dataset.confirmMessage ||= form.dataset.adminActionConfirm;
  form.dataset.confirmLabel ||= "Continue";
  form.dataset.confirmVariant ||= "danger";
});

document.querySelectorAll("form[data-admin-save-confirm]").forEach((form) => {
  form.dataset.confirmModal = "";
  form.dataset.confirmTitle ||= "Save account changes?";
  form.dataset.confirmMessage ||= "Please review the details before updating this user account.";
  form.dataset.confirmLabel ||= "Save changes";
  form.dataset.confirmVariant ||= "primary";
});
