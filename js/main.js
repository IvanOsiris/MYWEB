/* ==========================================================================
   AURA — Core Runtime, Theme Prototypes & Marketing DataLayer (js/main.js)
   Prepared for Google Tag Manager, GA4 & Google Ads (Zero Fake IDs injected)
   ========================================================================== */
(function () {
  'use strict';

  window.dataLayer = window.dataLayer || [];

  /**
   * Vendor-neutral conversion & interaction event dispatcher.
   * Ready to connect to GTM / GA4 / Google Ads once official container IDs exist.
   */
  window.auraTrack = function auraTrack(eventName, payload) {
    var record = Object.assign(
      {
        event: eventName,
        product: 'AURA_CALL_CENTER_AUTOMATION',
        timestamp: new Date().toISOString()
      },
      payload || {}
    );
    window.dataLayer.push(record);
    if (typeof window.gtag === 'function') {
      window.gtag('event', eventName, payload || {});
    }
  };

  /* 3 Creative Direction Prototype Switcher (Default: B · Obsidian) */
  var STORAGE_KEY = 'aura_creative_theme_v6';
  var validThemes = ['obsidian', 'paper', 'experimental'];

  function applyTheme(theme, persist) {
    var selected = validThemes.indexOf(theme) !== -1 ? theme : 'obsidian';
    document.documentElement.setAttribute('data-theme', selected);

    var buttons = document.querySelectorAll('[data-set-theme]');
    buttons.forEach(function (btn) {
      var isMatch = btn.getAttribute('data-set-theme') === selected;
      btn.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
    });

    if (persist) {
      try {
        window.localStorage.setItem(STORAGE_KEY, selected);
      } catch (e) {
        /* Storage blocked in private contexts — fail gracefully */
      }
      window.auraTrack('creative_prototype_switch', { direction: selected });
    }
  }

  function initThemes() {
    var saved = 'obsidian';
    try {
      var fromStore = window.localStorage.getItem(STORAGE_KEY);
      if (fromStore && validThemes.indexOf(fromStore) !== -1) {
        saved = fromStore;
      }
    } catch (e) {
      saved = 'obsidian';
    }
    applyTheme(saved, false);

    document.querySelectorAll('[data-set-theme]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyTheme(btn.getAttribute('data-set-theme'), true);
      });
    });
  }

  /* Bind Conversion Click Tracking on WhatsApp, Phone & Console Demo CTAs */
  function bindConversionLinks() {
    document.querySelectorAll('a[href*="wa.me/525650208544"]').forEach(function (el) {
      el.addEventListener('click', function () {
        window.auraTrack('contact_whatsapp_click', {
          location: el.getAttribute('data-cta-loc') || 'page',
          destination: '+525650208544'
        });
      });
    });

    document.querySelectorAll('a[href="tel:+525650208544"]').forEach(function (el) {
      el.addEventListener('click', function () {
        window.auraTrack('contact_phone_click', {
          location: el.getAttribute('data-cta-loc') || 'page',
          destination: '+525650208544'
        });
      });
    });

    document.querySelectorAll('a[href*="aura.html"]').forEach(function (el) {
      el.addEventListener('click', function () {
        window.auraTrack('open_console_demo', {
          location: el.getAttribute('data-cta-loc') || 'page'
        });
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initThemes();
    bindConversionLinks();
    var yearNode = document.getElementById('currentYear');
    if (yearNode) {
      yearNode.textContent = String(new Date().getFullYear());
    }
  });
})();
