// theme.js - light/dark toggle.
// Loaded in <head> (not deferred) so the saved theme is applied before the
// page paints. With no saved choice the CSS follows the system setting.

(function () {
  var root = document.documentElement;

  try {
    var saved = localStorage.getItem('theme');
    if (saved) root.setAttribute('data-theme', saved);
  } catch (e) { /* storage blocked - fall back to the system setting */ }

  document.addEventListener('DOMContentLoaded', function () {
    var button = document.getElementById('theme-toggle');
    if (!button) return;

    button.addEventListener('click', function () {
      // Work out what is showing right now, then switch to the other one
      var current = root.getAttribute('data-theme') ||
        (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
      var next = current === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch (e) {}
    });
  });
})();
