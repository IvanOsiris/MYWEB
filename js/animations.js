/* ==========================================================================
   VOKTRIA — Progressive Section Reveals & Telemetry Ticker (js/animations.js)
   ========================================================================== */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!reducedMotion && 'IntersectionObserver' in window) {
      var blocks = document.querySelectorAll('.reveal-block');
      document.documentElement.classList.add('js-anim-ready');

      var observer = new IntersectionObserver(
        function (entries, obs) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.remove('is-pending');
              obs.unobserve(entry.target);
            }
          });
        },
        { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
      );

      blocks.forEach(function (block) {
        var rect = block.getBoundingClientRect();
        if (rect.top > window.innerHeight * 0.92) {
          block.classList.add('is-pending');
          observer.observe(block);
        }
      });
    }

    /* Live System Telemetry Clock in Header Utility Bar */
    var clockEl = document.getElementById('voktriaLiveClock');
    if (clockEl) {
      var updateClock = function () {
        var now = new Date();
        var hh = String(now.getHours()).padStart(2, '0');
        var mm = String(now.getMinutes()).padStart(2, '0');
        var ss = String(now.getSeconds()).padStart(2, '0');
        clockEl.textContent = hh + ':' + mm + ':' + ss + ' CST';
      };
      updateClock();
      window.setInterval(updateClock, 1000);
    }
  });
})();
