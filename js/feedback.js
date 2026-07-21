/**
 * ANTIPHASE TECHNOLOGIES — Feedback Form Handler
 * Handles:
 *  - Client-side validation with clear error messaging
 *  - Formspree async submission (no page reload)
 *  - Loading state on submit button
 *  - Success / error state display
 *  - Rating field validation
 */

(function () {
  'use strict';

  const form = document.getElementById('feedback-form');
  const submitBtn = document.getElementById('feedback-submit-btn');
  const successEl = document.getElementById('feedback-success');

  if (!form) return;

  // ─── Field References ────────────────────────────
  const nameField    = document.getElementById('feedback-name');
  const serviceField = document.getElementById('feedback-service');
  const messageField = document.getElementById('feedback-message');
  const ratingInputs = document.querySelectorAll('input[name="rating"]');

  // ─── Helpers ────────────────────────────────────
  function showError(fieldId, message) {
    const el = document.getElementById(fieldId + '-error');
    if (el) {
      el.textContent = message;
    }
  }

  function clearError(fieldId) {
    const el = document.getElementById(fieldId + '-error');
    if (el) {
      el.textContent = '';
    }
  }

  function clearAllErrors() {
    ['name', 'service', 'rating', 'message'].forEach(clearError);
  }

  function getRatingValue() {
    for (const input of ratingInputs) {
      if (input.checked) return input.value;
    }
    return null;
  }

  // ─── Validation ────────────────────────────────
  function validate() {
    let valid = true;
    clearAllErrors();

    // Name
    if (!nameField.value.trim()) {
      showError('name', 'Please enter your name.');
      valid = false;
    }

    // Service
    if (!serviceField.value) {
      showError('service', 'Please select the service you used.');
      valid = false;
    }

    // Rating
    if (!getRatingValue()) {
      showError('rating', 'Please select a rating.');
      valid = false;
    }

    // Message
    if (!messageField.value.trim()) {
      showError('message', 'Please share your experience.');
      valid = false;
    } else if (messageField.value.trim().length < 20) {
      showError('message', 'Please write at least 20 characters.');
      valid = false;
    }

    return valid;
  }

  // ─── Live validation on blur ────────────────────
  nameField.addEventListener('blur', function () {
    if (!nameField.value.trim()) {
      showError('name', 'Please enter your name.');
    } else {
      clearError('name');
    }
  });

  serviceField.addEventListener('change', function () {
    if (serviceField.value) clearError('service');
  });

  messageField.addEventListener('blur', function () {
    const val = messageField.value.trim();
    if (!val) {
      showError('message', 'Please share your experience.');
    } else if (val.length < 20) {
      showError('message', 'Please write at least 20 characters.');
    } else {
      clearError('message');
    }
  });

  ratingInputs.forEach(function (input) {
    input.addEventListener('change', function () {
      clearError('rating');
    });
  });

  // ─── Submit ────────────────────────────────────
  form.addEventListener('submit', async function (e) {
    e.preventDefault();

    if (!validate()) return;

    // Loading state
    submitBtn.classList.add('is-loading');
    submitBtn.disabled = true;

    // Input Sanitization (Basic XSS Mitigation for receiver)
    const companyField = document.getElementById('feedback-company');
    const inputsToSanitize = [nameField, messageField, companyField];
    inputsToSanitize.forEach(field => {
      if (field && field.value) {
        field.value = field.value.replace(/</g, "&lt;").replace(/>/g, "&gt;");
      }
    });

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
        // Success
        form.style.display = 'none';
        successEl.classList.add('is-visible');
        successEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else {
        // Server error
        const data = await response.json().catch(() => ({}));
        const message = data?.errors?.[0]?.message || 'Something went wrong. Please try again.';
        showError('message', message);
        submitBtn.classList.remove('is-loading');
        submitBtn.disabled = false;
      }
    } catch (err) {
      // Network error
      showError('message', 'Unable to submit. Please check your connection and try again.');
      submitBtn.classList.remove('is-loading');
      submitBtn.disabled = false;
    }
  });

})();
