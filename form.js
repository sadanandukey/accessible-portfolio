/**
 * form.js — Accessible contact form validation
 *
 * WCAG compliance:
 * · 1.3.1 Info and Relationships — errors linked via aria-describedby
 * · 3.3.1 Error Identification   — error messages describe the issue plainly
 * · 3.3.3 Error Suggestion       — tells the user how to fix it
 * · 4.1.3 Status Messages        — success/error announced via aria-live
 */

'use strict';

(function () {
  const form    = document.getElementById('contact-form');
  const status  = document.getElementById('form-status');
  if (!form) return;

  // Field → validation rules map
  const fields = [
    {
      id:      'full-name',
      errorId: 'full-name-error',
      test:    (v) => v.trim().length >= 2,
      message: 'Please enter your full name (at least 2 characters).',
    },
    {
      id:      'email',
      errorId: 'email-error',
      test:    (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),
      message: 'Please enter a valid email address, e.g. you@example.com.',
    },
    {
      id:      'message',
      errorId: 'message-error',
      test:    (v) => v.trim().length >= 10,
      message: 'Please write a message (at least 10 characters).',
    },
  ];

  // ── VALIDATE A SINGLE FIELD ────────────────────────────────────────
  function validateField(rule) {
    const input = document.getElementById(rule.id);
    const error = document.getElementById(rule.errorId);
    if (!input || !error) return true;

    const valid = rule.test(input.value);

    if (!valid) {
      input.setAttribute('aria-invalid', 'true');
      input.classList.add('is-invalid');
      error.textContent = rule.message;
      error.hidden = false;
    } else {
      input.setAttribute('aria-invalid', 'false');
      input.classList.remove('is-invalid');
      error.hidden = true;
    }
    return valid;
  }

  // Validate on blur (immediate feedback)
  fields.forEach((rule) => {
    const input = document.getElementById(rule.id);
    if (!input) return;
    input.addEventListener('blur', () => validateField(rule));
    // Re-validate on input once a field has been touched
    input.addEventListener('input', () => {
      if (input.getAttribute('aria-invalid') === 'true') validateField(rule);
    });
  });

  // ── SUBMIT HANDLER ─────────────────────────────────────────────────
  form.addEventListener('submit', (e) => {
    e.preventDefault();

    // Check honeypot
    const hp = document.getElementById('hp-field');
    if (hp && hp.value) return; // Bot detected, silently ignore

    // Validate all fields
    const results = fields.map(validateField);
    const allValid = results.every(Boolean);

    // Also check a radio is selected
    const radioGroup = form.querySelectorAll('[name="enquiry-type"]');
    const radioSelected = [...radioGroup].some((r) => r.checked);
    if (!radioSelected) {
      // Announce to screen readers
      announceStatus('Please select an enquiry type.', 'error');
    }

    if (!allValid || !radioSelected) {
      // Move focus to first invalid field
      const firstInvalid = form.querySelector('[aria-invalid="true"]');
      if (firstInvalid) firstInvalid.focus();
      announceStatus('Please correct the errors above and try again.', 'error');
      return;
    }

    // ── Simulate successful submission ────────────────────────────────
    const submitBtn = form.querySelector('[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending…';

    setTimeout(() => {
      // Replace form with success message
      form.innerHTML = `
        <div class="form-success" role="region" aria-labelledby="success-heading" tabindex="-1">
          <h3 id="success-heading">Message sent ✓</h3>
          <p>Thank you — I'll get back to you within 48 hours.</p>
        </div>
      `;
      // Move focus to success message (WCAG 3.3.4)
      const successEl = form.querySelector('[tabindex="-1"]');
      if (successEl) successEl.focus();

      announceStatus('Your message has been sent successfully.', 'success');
    }, 1000);
  });

  // ── ARIA-LIVE STATUS ───────────────────────────────────────────────
  function announceStatus(message, type) {
    if (!status) return;
    status.textContent = '';
    status.className = type === 'error' ? 'sr-only error' : 'sr-only';
    requestAnimationFrame(() => { status.textContent = message; });
  }
}());
