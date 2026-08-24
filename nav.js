/**
 * nav.js — Accessible navigation interactions
 *
 * 1. Mobile menu toggle (aria-expanded managed)
 * 2. Work page filter buttons (aria-pressed managed)
 * 3. Keyboard trap prevention — Escape closes menu
 */

"use strict";

(function () {
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("primary-nav");

  if (!toggle || !nav) {
    return;
  }

  toggle.addEventListener("click", function () {
    const isOpen = toggle.getAttribute("aria-expanded") === "true";

    toggle.setAttribute("aria-expanded", String(!isOpen));
    toggle.setAttribute(
      "aria-label",
      isOpen ? "Open navigation menu" : "Close navigation menu"
    );

    nav.classList.toggle("is-open", !isOpen);
  });

  document.addEventListener("keydown", function (event) {
    if (
      event.key === "Escape" &&
      toggle.getAttribute("aria-expanded") === "true"
    ) {
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open navigation menu");
      nav.classList.remove("is-open");
      toggle.focus();
    }
  });

  document.addEventListener("click", function (event) {
    if (!nav.contains(event.target) && !toggle.contains(event.target)) {
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open navigation menu");
      nav.classList.remove("is-open");
    }
  });
})();
// ── WORK PAGE FILTER BUTTONS ─────────────────────────────────────────
(function () {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projects   = document.querySelectorAll('.project-full');
  if (!filterBtns.length || !projects.length) return;

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;

      // Update button states (aria-pressed)
      filterBtns.forEach((b) => {
        b.setAttribute('aria-pressed', 'false');
        b.classList.remove('active');
      });
      btn.setAttribute('aria-pressed', 'true');
      btn.classList.add('active');

      // Show / hide projects
      projects.forEach((proj) => {
        const cat = proj.dataset.category || '';
        const show = filter === 'all' || cat === filter;
        proj.hidden = !show;
      });

      // Announce to screen readers
      const visible = [...projects].filter((p) => !p.hidden).length;
      announceToSR(`Showing ${visible} project${visible !== 1 ? 's' : ''}`);
    });
  });
}());

// ── SCREEN READER ANNOUNCER UTILITY ─────────────────────────────────
function announceToSR(message) {
  let announcer = document.getElementById('sr-announcer');
  if (!announcer) {
    announcer = document.createElement('div');
    announcer.id = 'sr-announcer';
    announcer.setAttribute('aria-live', 'polite');
    announcer.setAttribute('aria-atomic', 'true');
    announcer.className = 'sr-only';
    document.body.appendChild(announcer);
  }
  // Briefly clear then set to trigger announcement
  announcer.textContent = '';
  requestAnimationFrame(() => { announcer.textContent = message; });
}
