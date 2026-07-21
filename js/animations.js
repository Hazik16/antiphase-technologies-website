/**
 * ANTIPHASE TECHNOLOGIES — Scroll Reveal Animations
 * Uses IntersectionObserver to add .is-visible to .reveal elements
 * as they enter the viewport.
 *
 * Respects prefers-reduced-motion (handled via CSS).
 * No dependencies. No jQuery. Pure, performant vanilla JS.
 */

(function () {
  'use strict';

  // Select all reveal targets
  const revealElements = document.querySelectorAll('.reveal');

  if (!revealElements.length) return;

  // Check browser support
  if (!('IntersectionObserver' in window)) {
    // Fallback: make all elements visible immediately
    revealElements.forEach(function (el) {
      el.classList.add('is-visible');
    });
    return;
  }

  const observerOptions = {
    root: null,             // viewport
    rootMargin: '0px 0px -60px 0px', // trigger slightly before element fully enters
    threshold: 0.1,         // 10% visible to trigger
  };

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        // Unobserve after animation — don't reverse on scroll out
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  revealElements.forEach(function (el) {
    observer.observe(el);
  });

  // ─── Interactive Mouse Glow ──────────────────────
  const glowCards = document.querySelectorAll('.glow-card');

  glowCards.forEach(function (card) {
    card.addEventListener('mousemove', function (e) {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      card.style.setProperty('--mouse-x', x + 'px');
      card.style.setProperty('--mouse-y', y + 'px');
    });
  });

  // ─── Hover Page Pre-fetching ─────────────────────
  const prefetchLinks = document.querySelectorAll('a[href]');
  const prefetchedUrls = new Set();

  function prefetch(url) {
    if (prefetchedUrls.has(url)) return;
    prefetchedUrls.add(url);

    const link = document.createElement('link');
    link.rel = 'prefetch';
    link.href = url;
    document.head.appendChild(link);
  }

  prefetchLinks.forEach(function (link) {
    const href = link.getAttribute('href');
    // Filter to local pages (index.html, studio.html, feedback.html, ai.html, or root '/')
    const isLocal = href && (href.endsWith('.html') || href === '/' || href === 'index.html') && !href.startsWith('http') && !href.startsWith('#');
    if (isLocal) {
      link.addEventListener('mouseenter', function () {
        prefetch(href);
      }, { once: true, passive: true });
      link.addEventListener('touchstart', function () {
        prefetch(href);
      }, { once: true, passive: true });
    }
  });

  // ─── Custom Smooth Cursor (Dot + Circle, Zero Lag) ───
  const supportsHover = window.matchMedia('(hover: hover)').matches;
  const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

  if (supportsHover && !isTouch) {
    const cursor = document.createElement('div');
    const dot = document.createElement('div');
    const ring = document.createElement('div');

    cursor.className = 'custom-cursor';
    dot.className = 'custom-cursor__dot';
    ring.className = 'custom-cursor__ring';

    cursor.appendChild(dot);
    cursor.appendChild(ring);
    document.body.appendChild(cursor);

    let mouseX = -100;
    let mouseY = -100;
    let currentScale = 1;
    let targetScale = 1;

    window.addEventListener('mousemove', function (e) {
      mouseX = e.clientX;
      mouseY = e.clientY;

      // Translate the entire cursor container instantly on mousemove for 0ms lag
      cursor.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) scale(${currentScale})`;
    }, { passive: true });

    // Tick loop only handles scale transitions
    function updateCursorScale() {
      if (Math.abs(targetScale - currentScale) > 0.01) {
        currentScale += (targetScale - currentScale) * 0.2;
        cursor.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) scale(${currentScale})`;
      }
      requestAnimationFrame(updateCursorScale);
    }
    requestAnimationFrame(updateCursorScale);

    // Hover scale bindings
    const interactables = 'a, button, select, input, textarea, .star-rating__label, .lightbox__close, .showcase__play-btn';
    
    document.addEventListener('mouseover', function (e) {
      if (e.target.closest(interactables)) {
        targetScale = 1.3;
        ring.style.borderColor = 'rgba(255, 255, 255, 0.65)';
        ring.style.backgroundColor = 'rgba(255, 255, 255, 0.04)';
      }
    }, { passive: true });

    document.addEventListener('mouseout', function (e) {
      if (e.target.closest(interactables)) {
        targetScale = 1;
        ring.style.borderColor = 'rgba(255, 255, 255, 0.35)';
        ring.style.backgroundColor = 'transparent';
      }
    }, { passive: true });
  }

})();


