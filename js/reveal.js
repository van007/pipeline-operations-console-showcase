// Scroll reveal: .rise animations stay paused (see tokens.css) until in view.
// Reduced motion: tokens.css kills the animation outright, so nothing to do here.
(function () {
  // .js-reveal is set by the inline <head> script so nothing animates pre-paint.
  if (!document.documentElement.classList.contains('js-reveal')) return;

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      io.unobserve(e.target);
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.rise').forEach(function (el) { io.observe(el); });
})();
