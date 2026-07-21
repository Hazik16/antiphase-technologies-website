/**
 * ANTIPHASE TECHNOLOGIES — Contact Form Handler
 * Handles:
 *  - Client-side validation for contact form fields (name, email, message)
 *  - Asynchronous submission via Formspree
 *  - Custom state handling (loading animation, success view)
 *  - Secure email routing without revealing the target address
 */

(function () {
  'use strict';

  const form = document.getElementById('contact-form');
  const submitBtn = document.getElementById('contact-submit-btn');
  const successEl = document.getElementById('contact-success');

  if (!form) return;

  const nameField    = document.getElementById('contact-name');
  const emailField   = document.getElementById('contact-email');
  const messageField = document.getElementById('contact-message');

  // ─── Validation Helpers ──────────────────────────
  function showError(fieldId, message) {
    const errorEl = document.getElementById('contact-' + fieldId + '-error');
    if (errorEl) {
      errorEl.textContent = message;
    }
  }

  function clearError(fieldId) {
    const errorEl = document.getElementById('contact-' + fieldId + '-error');
    if (errorEl) {
      errorEl.textContent = '';
    }
  }

  function clearAllErrors() {
    ['name', 'email', 'message'].forEach(clearError);
  }

  function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email.toLowerCase());
  }

  function validate() {
    let valid = true;
    clearAllErrors();

    // Name Validation
    if (!nameField.value.trim()) {
      showError('name', 'Please enter your name.');
      valid = false;
    }

    // Email Validation
    const emailVal = emailField.value.trim();
    if (!emailVal) {
      showError('email', 'Please enter your email address.');
      valid = false;
    } else if (!validateEmail(emailVal)) {
      showError('email', 'Please enter a valid email address.');
      valid = false;
    }

    // Message Validation
    const messageVal = messageField.value.trim();
    if (!messageVal) {
      showError('message', 'Please enter your message.');
      valid = false;
    } else if (messageVal.length < 10) {
      showError('message', 'Your message should be at least 10 characters.');
      valid = false;
    }

    return valid;
  }

  // ─── Live Validation ─────────────────────────────
  nameField.addEventListener('blur', function () {
    if (!nameField.value.trim()) {
      showError('name', 'Please enter your name.');
    } else {
      clearError('name');
    }
  });

  emailField.addEventListener('blur', function () {
    const val = emailField.value.trim();
    if (!val) {
      showError('email', 'Please enter your email address.');
    } else if (!validateEmail(val)) {
      showError('email', 'Please enter a valid email address.');
    } else {
      clearError('email');
    }
  });

  messageField.addEventListener('blur', function () {
    const val = messageField.value.trim();
    if (!val) {
      showError('message', 'Please enter your message.');
    } else if (val.length < 10) {
      showError('message', 'Your message should be at least 10 characters.');
    } else {
      clearError('message');
    }
  });

  // ─── Async Form Submission ───────────────────────
  form.addEventListener('submit', async function (e) {
    e.preventDefault();

    if (!validate()) return;

    // Loading State
    submitBtn.classList.add('is-loading');
    submitBtn.disabled = true;

    // Input Sanitization (Basic XSS Mitigation for receiver)
    nameField.value = nameField.value.replace(/</g, "&lt;").replace(/>/g, "&gt;");
    emailField.value = emailField.value.replace(/</g, "&lt;").replace(/>/g, "&gt;");
    messageField.value = messageField.value.replace(/</g, "&lt;").replace(/>/g, "&gt;");

    const formData = new FormData(form);

    try {
      const response = await fetch(form.action, {
        method: 'POST',
        body: formData,
        headers: {
          'Accept': 'application/json',
        },
      });

      if (response.ok) {
        // Success Action
        form.style.display = 'none';
        successEl.classList.add('is-visible');
        successEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else {
        const data = await response.json().catch(() => ({}));
        const message = data?.errors?.[0]?.message || 'Failed to send message. Please try again later.';
        showError('message', message);
        submitBtn.classList.remove('is-loading');
        submitBtn.disabled = false;
      }
    } catch (err) {
      showError('message', 'Unable to submit. Please check your network connection.');
      submitBtn.classList.remove('is-loading');
      submitBtn.disabled = false;
    }
  });

})();
