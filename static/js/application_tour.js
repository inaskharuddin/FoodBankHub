(() => {
  const config = document.querySelector('#application-tour-config');
  const tooltip = document.querySelector('[data-tour-tooltip]');
  if (!config || !tooltip) return;

  const role = config.dataset.role;
  const c = config.dataset;
  const guides = {
    donor: {
      label: 'DONOR APPLICATION TOUR',
      steps: [
        { title: 'Your donor dashboard', text: 'See your giving summary, recent donations, receipts, and shopping carts from this page.', url: c.dashboardUrl, selector: '[data-tour="donor-dashboard-intro"]' },
        { title: 'Choose a food bank', text: 'Browse approved food banks and open a profile to see their current needs and food prices.', url: c.providersUrl, selector: '[data-tour="donor-nav-providers"]' },
        { title: 'Support urgent needs', text: 'Choose the food and quantity you want to fund. Your donation adds to the selected need’s progress.', url: c.needsUrl, selector: '[data-tour="donor-nav-needs"]' },
        { title: 'Review and pay', text: 'Check your cart before checkout. Each FPX payment covers items from one food bank.', url: c.cartUrl, selector: '[data-tour="donor-nav-cart"]' },
        { title: 'Receipts and history', text: 'Review payment status and download receipts for successful donations.', url: c.historyUrl, selector: '[data-tour="donor-nav-history"]' }
      ]
    },
    needy: {
      label: 'NEEDY APPLICATION TOUR',
      steps: [
        { title: 'Your weekly allowance', text: 'This page shows your registered address and any food limits set by the food banks you use.', url: c.dashboardUrl, selector: '[data-tour="needy-dashboard-intro"]' },
        { title: 'Find a food bank', text: 'Search for a food bank that serves your postcode, and check its location and opening hours.', url: c.findUrl, selector: '[data-tour="needy-nav-find"]' },
        { title: 'Scan the food bank QR', text: 'At the food bank, scan its unique QR code after collecting food. The system checks your address and allowance before recording the collection.', url: c.scanUrl, selector: '[data-tour="needy-nav-scan"]' },
        { title: 'Review your history', text: 'See previously recorded collections and any reports that could not be accepted.', url: c.historyUrl, selector: '[data-tour="needy-nav-history"]' }
      ]
    },
    admin: {
      label: 'ADMIN APPLICATION TOUR',
      steps: [
        { title: 'Platform overview', text: 'Review donation totals, supplier order value, forecast accuracy, and platform activity here.', url: c.dashboardUrl, selector: '[data-tour="admin-dashboard-intro"]' },
        { title: 'Review registrations', text: 'Check provider and supplier documents before approving their accounts.', url: c.approvalsUrl, selector: '[data-tour="admin-nav-approvals"]' },
        { title: 'Manage user accounts', text: 'Find user profiles and review account details from the user directory.', url: c.usersUrl, selector: '[data-tour="admin-nav-users"]' },
        { title: 'Monitor donations', text: 'Review donor transactions and investigate payment exceptions.', url: c.transactionsUrl, selector: '[data-tour="admin-nav-transactions"]' },
        { title: 'Record supplier payouts', text: 'After a provider confirms delivery, record the supplier payout here. Donors pay the platform first; providers receive food, not cash.', url: c.payoutsUrl, selector: '[data-tour="admin-nav-payouts"]' }
      ]
    }
  };
  const guide = guides[role];
  if (!guide) return;

  const backdrop = document.querySelector('[data-tour-backdrop]');
  const spotlight = document.querySelector('[data-tour-spotlight]');
  const count = tooltip.querySelector('[data-tour-count]');
  const title = tooltip.querySelector('[data-tour-title]');
  const copy = tooltip.querySelector('[data-tour-copy]');
  const back = tooltip.querySelector('[data-tour-back]');
  const next = tooltip.querySelector('[data-tour-next]');
  const kicker = tooltip.querySelector('[data-tour-kicker]');
  const csrf = document.querySelector('#application-tour-csrf [name="csrfmiddlewaretoken"]')?.value || '';
  const stepKey = `${role}ApplicationTourStep`;
  let index = 0;
  let active = false;
  let activeTarget = null;
  let previousFocus = null;
  const routeFor = (url) => new URL(url || c.dashboardUrl, location.origin);
  const saveComplete = () => fetch(c.completeUrl, {
    method: 'POST',
    headers: { 'X-CSRFToken': csrf, 'X-Requested-With': 'XMLHttpRequest' },
    credentials: 'same-origin'
  }).catch(() => {});
  const hide = (completed) => {
    active = false;
    sessionStorage.removeItem(stepKey);
    backdrop.hidden = true;
    spotlight.hidden = true;
    tooltip.hidden = true;
    document.body.classList.remove('application-tour-active');
    if (completed) saveComplete();
    if (previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus({ preventScroll: true });
  };

  const place = (target) => {
    const pad = 8;
    const rect = target.getBoundingClientRect();
    const left = Math.max(6, rect.left - pad);
    const top = Math.max(6, rect.top - pad);
    spotlight.hidden = false;
    Object.assign(spotlight.style, {
      top: `${top}px`, left: `${left}px`,
      width: `${Math.max(24, Math.min(innerWidth - left - 6, rect.width + pad * 2))}px`,
      height: `${Math.max(24, Math.min(innerHeight - top - 6, rect.height + pad * 2))}px`
    });

    const width = Math.min(410, innerWidth - 28);
    tooltip.style.width = `${width}px`;
    tooltip.style.left = `${Math.max(14, Math.min(innerWidth - width - 14, rect.left + rect.width / 2 - width / 2))}px`;
    tooltip.style.transform = '';
    const tipHeight = tooltip.getBoundingClientRect().height;
    const below = innerHeight - rect.bottom - 18 >= tipHeight;
    const above = rect.top - 18 >= tipHeight;
    let tooltipTop = below ? rect.bottom + 16 : above ? rect.top - tipHeight - 16 : (innerHeight - tipHeight) / 2;
    tooltip.style.top = `${Math.max(12, Math.min(innerHeight - tipHeight - 12, tooltipTop))}px`;
  };

  const show = () => {
    const step = guide.steps[index];
    if (!step) return hide(true);
    active = true;
    document.body.classList.add('application-tour-active');
    if (kicker) kicker.textContent = guide.label;
    count.textContent = `STEP ${index + 1} OF ${guide.steps.length}`;
    title.textContent = step.title;
    copy.textContent = step.text;
    back.disabled = index === 0;
    next.textContent = index === guide.steps.length - 1 ? 'Finish' : 'Next';
    backdrop.hidden = false;
    tooltip.hidden = false;
    const target = document.querySelector(step.selector);
    activeTarget = target;
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
      requestAnimationFrame(() => place(target));
    } else {
      spotlight.hidden = true;
      tooltip.style.width = `${Math.min(410, innerWidth - 28)}px`;
      tooltip.style.left = '50%';
      tooltip.style.top = '50%';
      tooltip.style.transform = 'translate(-50%, -50%)';
    }
    title.focus({ preventScroll: true });
  };

  const go = (nextIndex) => {
    index = Math.max(0, Math.min(guide.steps.length - 1, nextIndex));
    sessionStorage.setItem(stepKey, String(index));
    const targetRoute = routeFor(guide.steps[index].url);
    if (targetRoute.pathname !== location.pathname || targetRoute.hash !== location.hash) {
      location.assign(targetRoute.href);
      return;
    }
    show();
  };

  next.addEventListener('click', () => index === guide.steps.length - 1 ? hide(true) : go(index + 1));
  back.addEventListener('click', () => { if (index > 0) go(index - 1); });
  tooltip.querySelectorAll('[data-tour-skip]').forEach((button) => button.addEventListener('click', () => hide(true)));
  tooltip.addEventListener('keydown', (event) => {
    if (event.key !== 'Tab') return;
    const focusable = [...tooltip.querySelectorAll('button:not(:disabled), [href], [tabindex]:not([tabindex="-1"])')];
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  });
  document.addEventListener('keydown', (event) => {
    if (!active) return;
    if (event.key === 'Escape') { event.preventDefault(); hide(true); }
    if (event.key === 'ArrowRight' && !event.altKey) { event.preventDefault(); next.click(); }
    if (event.key === 'ArrowLeft' && !event.altKey && !back.disabled) { event.preventDefault(); back.click(); }
  });
  window.addEventListener('resize', () => { if (active) show(); });
  window.addEventListener('scroll', () => { if (active && activeTarget?.isConnected) place(activeTarget); }, true);
  document.querySelector('[data-tour-restart-form]')?.addEventListener('submit', () => sessionStorage.removeItem(stepKey));

  const saved = sessionStorage.getItem(stepKey);
  if (saved !== null) {
    index = Number(saved) || 0;
    const targetRoute = routeFor(guide.steps[index]?.url);
    if (targetRoute.pathname === location.pathname) show();
  } else if (c.autoStart === 'true' && c.completed !== 'true') {
    previousFocus = document.activeElement;
    go(0);
  }
})();
