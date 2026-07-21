/**
 * ANTIPHASE TECHNOLOGIES — Navigation JavaScript
 * Handles:
 *  - Scroll-based nav state (transparent → frosted glass)
 *  - Logo menu toggle
 *  - Body scroll lock when mobile menu is open
 *  - Keyboard accessibility (Escape key to close)
 */

(function () {
  'use strict';

  const nav = document.getElementById('main-nav');
  const logo = document.querySelector('.nav__logo');
  const mobileMenu = document.getElementById('mobile-menu');

  if (!nav) return;

  // ─── Scroll State ────────────────────────────────
  let ticking = false;

  function updateNavState() {
    const scrolled = window.scrollY > 20;
    nav.classList.toggle('is-scrolled', scrolled);
    ticking = false;
  }

  window.addEventListener('scroll', function () {
    if (!ticking) {
      requestAnimationFrame(updateNavState);
      ticking = true;
    }
  }, { passive: true });

  // Run once on load to set correct initial state
  updateNavState();

  // ─── Mobile Menu ────────────────────────────────
  let menuOpen = false;

  function openMenu() {
    menuOpen = true;
    mobileMenu.classList.add('is-open');
    mobileMenu.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    // Move focus into menu for accessibility
    const firstLink = mobileMenu.querySelector('.nav__mobile-link, .nav__mobile-cta');
    if (firstLink) firstLink.focus();
  }

  function closeMenu() {
    menuOpen = false;
    mobileMenu.classList.remove('is-open');
    mobileMenu.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (logo) logo.focus();
  }

  function toggleMenu(e) {
    if (e) e.preventDefault();
    if (menuOpen) {
      closeMenu();
    } else {
      openMenu();
    }
  }

  if (mobileMenu) {
    if (logo) {
      logo.addEventListener('click', toggleMenu);
    }

    // Close on Escape key
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menuOpen) {
        closeMenu();
      }
    });

    // Close when a mobile link is clicked
    const mobileLinks = mobileMenu.querySelectorAll('.nav__mobile-link, .nav__mobile-cta');
    mobileLinks.forEach(function (link) {
      link.addEventListener('click', closeMenu);
    });

    // Close when clicking outside
    document.addEventListener('click', function(e) {
      if (menuOpen && !mobileMenu.contains(e.target) && !logo.contains(e.target)) {
        closeMenu();
      }
    });
  }

})();
