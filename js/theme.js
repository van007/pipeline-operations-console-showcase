// Theme toggle — init runs inline in <head> before paint (no flash).
document.getElementById('themeToggle').addEventListener('click', function () {
  var el = document.documentElement;
  var next = el.dataset.theme === 'light' ? 'dark' : 'light';
  var go = function () { el.dataset.theme = next; try { localStorage.setItem('theme', next); } catch (_) {} };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // .ready rejects if the transition is skipped (backgrounded tab, rapid re-toggle) — the
  // theme still swaps, so swallow it rather than leaking an unhandled rejection to the console.
  (document.startViewTransition && !reduce)
    ? document.startViewTransition(go).ready.catch(function () {})
    : go();
});
