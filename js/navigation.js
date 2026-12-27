/* ==========================================================================
   VOKTRIA — Accessible Navigation, Mobile Drawer & Active Section Spy (js/navigation.js)
   ========================================================================== */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    var header = document.getElementById('siteHeader');
    var toggleBtn = document.getElementById('mobileMenuBtn');
    var drawer = document.getElementById('mobileNavDrawer');
    var toggleLabel = document.getElementById('mobileMenuLabel');

    function setMenuOpen(isOpen) {
      if (!toggleBtn || !drawer) return;
      toggleBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      drawer.classList.toggle('is-open', isOpen);
      drawer.hidden = !isOpen;
      if (toggleLabel) {
        toggleLabel.textContent = isOpen ? 'CERRAR' : 'MENÚ';
      }
    }

    if (toggleBtn && drawer) {
      toggleBtn.addEventListener('click', function () {
        var expanded = toggleBtn.getAttribute('aria-expanded') === 'true';
        setMenuOpen(!expanded);
      });

      drawer.querySelectorAll('a').forEach(function (link) {
        link.addEventListener('click', function () {
          setMenuOpen(false);
        });
      });

      document.addEventListener('keydown', function (ev) {
        if (ev.key === 'Escape' && toggleBtn.getAttribute('aria-expanded') === 'true') {
          setMenuOpen(false);
          toggleBtn.focus();
        }
      });

      window.addEventListener('resize', function () {
        if (window.innerWidth >= 1024 && toggleBtn.getAttribute('aria-expanded') === 'true') {
          setMenuOpen(false);
        }
      });
    }

    /* Sticky header elevation */
    function onScroll() {
      if (!header) return;
      header.classList.toggle('is-scrolled', window.scrollY > 12);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    /* Active Navigation Spy */
    var navLinks = document.querySelectorAll('.primary-nav a[href^="#"]');
    if ('IntersectionObserver' in window && navLinks.length > 0) {
      var sectionMap = {};
      navLinks.forEach(function (link) {
        var id = link.getAttribute('href').slice(1);
        if (id) sectionMap[id] = link;
      });

      var spy = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting && sectionMap[entry.target.id]) {
              navLinks.forEach(function (l) {
                l.classList.remove('is-active');
              });
              sectionMap[entry.target.id].classList.add('is-active');
            }
          });
        },
        { rootMargin: '-28% 0px -58% 0px', threshold: 0.05 }
      );

      Object.keys(sectionMap).forEach(function (secId) {
        var secEl = document.getElementById(secId);
        if (secEl) spy.observe(secEl);
      });
    }
  });
})();
