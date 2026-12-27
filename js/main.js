/* ==========================================================================
   VOKTRIA — Core Runtime, Consent-Aware Analytics & Prototypes (js/main.js)
   Google Consent Mode v2 structure + UTM attribution (Zero Fake Tracking IDs)
   ========================================================================== */
(function () {
  'use strict';

  window.dataLayer = window.dataLayer || [];
  function gtagProxy() {
    window.dataLayer.push(arguments);
  }

  var CONSENT_KEY = 'voktria_analytics_consent_v1';
  var ATTRIBUTION_KEY = 'voktria_session_attribution_v1';

  function readSavedConsent() {
    try {
      return window.localStorage.getItem(CONSENT_KEY);
    } catch (e) {
      return null;
    }
  }

  /* Default privacy-safe Consent Mode v2 state (denied until explicit opt-in) */
  var initialConsent = readSavedConsent();
  var granted = initialConsent === 'granted';
  gtagProxy('consent', 'default', {
    analytics_storage: granted ? 'granted' : 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    wait_for_update: 500
  });

  function captureAttribution() {
    if (!granted) return {};
    try {
      var cached = window.sessionStorage.getItem(ATTRIBUTION_KEY);
      if (cached) return JSON.parse(cached);
    } catch (e) {}

    var params = new URLSearchParams(window.location.search || '');
    var refHost = 'direct';
    if (document.referrer) {
      try {
        refHost = new URL(document.referrer).hostname || 'referral';
      } catch (e) {
        refHost = 'referral';
      }
    }

    var attr = {
      utm_source: params.get('utm_source') || refHost,
      utm_medium: params.get('utm_medium') || (document.referrer ? 'referral' : 'organic_or_direct'),
      utm_campaign: params.get('utm_campaign') || '(not_set)',
      utm_term: params.get('utm_term') || '',
      first_landing_page: window.location.pathname
    };

    try {
      window.sessionStorage.setItem(ATTRIBUTION_KEY, JSON.stringify(attr));
    } catch (e) {}
    return attr;
  }

  /**
   * Consent-respecting commercial event dispatcher for GA4 / GTM / Google Ads.
   * Does not persist personal identifiers; attaches source/landing context only if consented.
   */
  window.voktriaTrack = function voktriaTrack(eventName, payload) {
    var consentNow = readSavedConsent() === 'granted';
    var base = {
      event: eventName,
      product: 'VOKTRIA_CALL_CENTER_AUTOMATION',
      page_path: window.location.pathname,
      consent_analytics: consentNow ? 'granted' : 'essential_only',
      timestamp: new Date().toISOString()
    };
    var attr = consentNow ? captureAttribution() : {};
    var record = Object.assign(base, attr, payload || {});
    window.dataLayer.push(record);

    if (consentNow && typeof window.gtag === 'function') {
      window.gtag('event', eventName, Object.assign({}, attr, payload || {}));
    }
  };

  function initConsentBanner() {
    var banner = document.getElementById('voktriaConsentBanner');
    if (!banner) return;

    var current = readSavedConsent();
    if (!current) {
      banner.hidden = false;
    } else if (current === 'granted') {
      granted = true;
      window.voktriaTrack('page_view_attributed', { page_title: document.title });
    }

    var acceptBtn = document.getElementById('consentAcceptBtn');
    var essentialBtn = document.getElementById('consentEssentialBtn');

    if (acceptBtn) {
      acceptBtn.addEventListener('click', function () {
        granted = true;
        try {
          window.localStorage.setItem(CONSENT_KEY, 'granted');
        } catch (e) {}
        gtagProxy('consent', 'update', { analytics_storage: 'granted' });
        banner.hidden = true;
        window.voktriaTrack('page_view_attributed', { page_title: document.title });
      });
    }

    if (essentialBtn) {
      essentialBtn.addEventListener('click', function () {
        granted = false;
        try {
          window.localStorage.setItem(CONSENT_KEY, 'denied');
        } catch (e) {}
        gtagProxy('consent', 'update', { analytics_storage: 'denied' });
        banner.hidden = true;
      });
    }
  }

  /* 3 Creative Direction Prototype Switcher (Default: B · Obsidian) */
  var STORAGE_KEY = 'voktria_creative_theme_v6';
  var validThemes = ['obsidian', 'paper', 'experimental'];

  function applyTheme(theme, persist) {
    var selected = validThemes.indexOf(theme) !== -1 ? theme : 'obsidian';
    document.documentElement.setAttribute('data-theme', selected);

    document.querySelectorAll('[data-set-theme]').forEach(function (btn) {
      var isMatch = btn.getAttribute('data-set-theme') === selected;
      btn.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
    });

    if (persist) {
      try {
        window.localStorage.setItem(STORAGE_KEY, selected);
      } catch (e) {}
      window.voktriaTrack('creative_prototype_switch', { direction: selected });
    }
  }

  function initThemes() {
    var saved = 'obsidian';
    try {
      var fromStore = window.localStorage.getItem(STORAGE_KEY);
      if (fromStore && validThemes.indexOf(fromStore) !== -1) {
        saved = fromStore;
      }
    } catch (e) {}
    applyTheme(saved, false);

    document.querySelectorAll('[data-set-theme]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyTheme(btn.getAttribute('data-set-theme'), true);
      });
    });
  }

  function bindConversionLinks() {
    document.querySelectorAll('a[href*="wa.me/525650208544"]').forEach(function (el) {
      el.addEventListener('click', function () {
        window.voktriaTrack('contact_whatsapp_click', {
          location: el.getAttribute('data-cta-loc') || 'page',
          destination: '+525650208544'
        });
      });
    });

    document.querySelectorAll('a[href="tel:+525650208544"]').forEach(function (el) {
      el.addEventListener('click', function () {
        window.voktriaTrack('contact_phone_click', {
          location: el.getAttribute('data-cta-loc') || 'page',
          destination: '+525650208544'
        });
      });
    });

    document.querySelectorAll('a[href*="voktria.html"]').forEach(function (el) {
      el.addEventListener('click', function () {
        window.voktriaTrack('open_console_demo', {
          location: el.getAttribute('data-cta-loc') || 'page'
        });
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initThemes();
    bindConversionLinks();
    initConsentBanner();
    var yearNode = document.getElementById('currentYear');
    if (yearNode) {
      yearNode.textContent = String(new Date().getFullYear());
    }
  });
})();
