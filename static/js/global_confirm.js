(() => {
  const backdrop = document.querySelector("[data-global-confirm-backdrop]");
  const modal = backdrop?.querySelector("[data-global-confirm-modal]");
  if (!backdrop || !modal) return;

  const title = modal.querySelector("[data-global-confirm-title]");
  const message = modal.querySelector("[data-global-confirm-message]");
  const itemDetails = modal.querySelector("[data-global-confirm-item]");
  const itemName = modal.querySelector("[data-global-confirm-item-name]");
  const itemId = modal.querySelector("[data-global-confirm-item-id]");
  const cancelButton = modal.querySelector("[data-global-confirm-cancel]");
  const acceptButton = modal.querySelector("[data-global-confirm-accept]");
  let pendingSubmission = null;
  let returnFocus = null;

  const closeModal = (restoreFocus = true) => {
    backdrop.hidden = true;
    document.body.classList.remove("has-global-confirm");
    if (restoreFocus && returnFocus?.isConnected) returnFocus.focus();
    returnFocus = null;
    pendingSubmission = null;
  };

  const getValue = (form, submitter, key) => submitter?.dataset[key] || form.dataset[key] || "";

  const openModal = (form, submitter, overrides = {}) => {
    const name = overrides.itemName || getValue(form, submitter, "confirmItemName");
    const id = overrides.itemId || getValue(form, submitter, "confirmItemId");
    const variant = overrides.variant || getValue(form, submitter, "confirmVariant") || "danger";

    title.textContent = overrides.title || getValue(form, submitter, "confirmTitle") || "Confirm action";
    message.textContent = overrides.message || getValue(form, submitter, "confirmMessage") || "Are you sure you want to delete this item? This action cannot be undone.";
    itemName.textContent = name;
    itemId.textContent = id ? `Item ID: ${id}` : "";
    itemDetails.hidden = !name && !id;
    acceptButton.textContent = overrides.label || getValue(form, submitter, "confirmLabel") || "Yes, Delete";
    acceptButton.classList.toggle("is-danger", variant === "danger");
    acceptButton.classList.toggle("is-primary", variant !== "danger");

    pendingSubmission = { form, submitter };
    returnFocus = submitter?.isConnected ? submitter : form;
    backdrop.hidden = false;
    document.body.classList.add("has-global-confirm");
    cancelButton.focus();
  };

  document.addEventListener("submit", (event) => {
    const form = event.target;
    if (!(form instanceof HTMLFormElement)) return;

    if (form.dataset.globalConfirmPassed === "true") {
      delete form.dataset.globalConfirmPassed;
      return;
    }

    const submitter = event.submitter;
    let overrides = {};
    if (form.hasAttribute("data-confirm-supplier")) {
      const selector = form.querySelector("select[name='supplier_id']");
      if (!selector || selector.value === form.dataset.currentSupplier) return;
      const supplierName = selector.selectedOptions[0]?.textContent.trim() || "the selected supplier";
      overrides = {
        title: `Switch supplier to ${supplierName}?`,
        message: "Your inventory and donor need prices will follow the new supplier’s catalog.",
        label: "Switch supplier",
        variant: "primary",
        itemName: supplierName,
        itemId: selector.value,
      };
    }

    const needsConfirmation = form.hasAttribute("data-confirm-modal") || submitter?.hasAttribute("data-confirm-modal") || Object.keys(overrides).length > 0;
    if (!needsConfirmation) return;

    event.preventDefault();
    openModal(form, submitter, overrides);
  });

  acceptButton.addEventListener("click", () => {
    const submission = pendingSubmission;
    if (!submission) return;
    closeModal(false);
    submission.form.dataset.globalConfirmPassed = "true";
    if (submission.submitter?.isConnected) submission.form.requestSubmit(submission.submitter);
    else submission.form.requestSubmit();
  });

  cancelButton.addEventListener("click", () => closeModal());
  backdrop.addEventListener("click", (event) => {
    if (event.target === backdrop) closeModal();
  });

  document.addEventListener("keydown", (event) => {
    if (backdrop.hidden) return;
    if (event.key === "Escape") {
      event.preventDefault();
      closeModal();
      return;
    }
    if (event.key !== "Tab") return;
    const focusable = Array.from(modal.querySelectorAll("button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])"));
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
})();
