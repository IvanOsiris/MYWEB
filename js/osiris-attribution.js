/* ==========================================================================
   OSIRIS DIGITAL — UTM ATTRIBUTION, CONVERSION EVENTS & MESSAGE MATCH ENGINE
   File: js/osiris-attribution.js
   - Compatible with static GitHub Pages (zero backend required, fail-closed)
   - OWASP-safe parameter sanitization (strict allowlist, zero innerHTML XSS)
   - Works standalone on soluciones.html AND as drop-in tracker on index.html
   - Ready for GA4 / Google Ads (gtag) and Meta Pixel (fbq) via IDs below
   ========================================================================== */
(function () {
  "use strict";

  var ATTRIBUTION_CONFIG = {
    whatsappNumber: "525650208544",
    storageKeyFirst: "osiris_utm_first_v1",
    storageKeyLast: "osiris_utm_last_v1",
    langStorageKey: "ivan_lang_pref",
    themeStorageKey: "osiris_theme_pref",
    /* Coloca aquí tus IDs públicos cuando actives GA4 o Meta Pixel (ej. "G-XXXXXXXXXX" / "1234567890") */
    ga4MeasurementId: "",
    metaPixelId: ""
  };

  function cleanToken(raw, maxLen) {
    if (typeof raw !== "string") return "";
    return raw.replace(/[^a-zA-Z0-9_.-]/g, "").slice(0, maxLen || 64);
  }

  function cleanFreeText(raw, maxLen) {
    if (typeof raw !== "string") return "";
    return raw.replace(/[\r\n<>]/g, " ").trim().slice(0, maxLen || 120);
  }

  function safeSessionGet(key) {
    try {
      var v = sessionStorage.getItem(key);
      return v ? JSON.parse(v) : null;
    } catch (_) {
      return null;
    }
  }

  function safeSessionSet(key, obj) {
    try {
      sessionStorage.setItem(key, JSON.stringify(obj));
    } catch (_) {}
  }

  function safeLocalGet(key) {
    try {
      return localStorage.getItem(key);
    } catch (_) {
      return null;
    }
  }

  function safeLocalSet(key, val) {
    try {
      localStorage.setItem(key, val);
    } catch (_) {}
  }

  /* 1. Capture & Sanitize UTM + Solution Angle */
  function captureAttribution() {
    var params = new URLSearchParams(window.location.search || "");
    var incoming = {
      utm_source: cleanToken(params.get("utm_source") || "", 48),
      utm_medium: cleanToken(params.get("utm_medium") || "", 48),
      utm_campaign: cleanToken(params.get("utm_campaign") || "", 64),
      utm_content: cleanToken(params.get("utm_content") || "", 64),
      utm_term: cleanToken(params.get("utm_term") || "", 64),
      sol: cleanToken(params.get("sol") || "", 24),
      landing_path: cleanToken(window.location.pathname || "/", 80)
    };

    var hasUtm = Boolean(
      incoming.utm_source ||
      incoming.utm_medium ||
      incoming.utm_campaign ||
      incoming.utm_content ||
      incoming.sol
    );

    if (hasUtm) {
      if (!safeSessionGet(ATTRIBUTION_CONFIG.storageKeyFirst)) {
        safeSessionSet(ATTRIBUTION_CONFIG.storageKeyFirst, incoming);
      }
      safeSessionSet(ATTRIBUTION_CONFIG.storageKeyLast, incoming);
    }

    return safeSessionGet(ATTRIBUTION_CONFIG.storageKeyLast) || incoming;
  }

  var activeAttr = captureAttribution();

  function buildRefTag() {
    var src = activeAttr.utm_source || "directo";
    var cmp = activeAttr.utm_campaign || "organico";
    var cnt = activeAttr.utm_content ? "/" + activeAttr.utm_content : "";
    return "[Ref: " + src + "/" + cmp + cnt + "]";
  }

  /* 2. Conversion Event Dispatcher (dataLayer + optional GA4 + Meta Pixel) */
  window.dataLayer = window.dataLayer || [];

  function trackConversion(eventName, extra) {
    var payload = {
      event: eventName,
      utm_source: activeAttr.utm_source || "direct",
      utm_medium: activeAttr.utm_medium || "none",
      utm_campaign: activeAttr.utm_campaign || "none",
      utm_content: activeAttr.utm_content || "none",
      solution_angle: (extra && extra.angle) || activeAttr.sol || "all",
      cta_location: (extra && extra.location) || "page"
    };

    window.dataLayer.push(payload);

    if (typeof window.gtag === "function") {
      window.gtag("event", eventName, {
        event_category: "conversion",
        utm_source: payload.utm_source,
        utm_campaign: payload.utm_campaign,
        solution_angle: payload.solution_angle,
        cta_location: payload.cta_location
      });
    }

    if (typeof window.fbq === "function") {
      if (eventName === "osiris_whatsapp_click" || eventName === "osiris_form_submit") {
        window.fbq("track", "Contact", {
          content_name: payload.solution_angle,
          content_category: payload.utm_campaign
        });
      } else if (eventName === "osiris_demo_open") {
        window.fbq("track", "ViewContent", {
          content_name: payload.cta_location
        });
      }
    }
  }

  trackConversion("osiris_page_view", { location: window.location.pathname });

  /* 3. Dynamic Copy & Message Match Dictionary (ES default + EN switch) */
  var COPY = {
    es: {
      eyebrow: {
        all: "INGENIERÍA WEB · AUTOMATIZACIÓN IA · SISTEMAS CX",
        launch: "DIGITAL LAUNCH · RESCATE WEB HTTPS + CONVERSIÓN A WHATSAPP",
        automation: "BUSINESS AUTOMATION · CERO MENSAJES REPETITIVOS Y TRIAJE IA",
        cx: "CUSTOM SOFTWARE · MINI-CRM Y BASES DE CONOCIMIENTO PROPIAS"
      },
      title: {
        all: "Convierte tus visitas en clientes atendidos por WhatsApp sin perder horas en tareas manuales",
        launch: "Transforma tu ficha de Google Maps y tus visitas en mensajes directos a WhatsApp con un sitio HTTPS rápido",
        automation: "Deja de perder horas contestando las mismas preguntas: recibe citas, pedidos y datos filtrados en WhatsApp",
        cx: "Controla cotizaciones, soporte y operaciones con un sistema web propio sin pagar licencias mensuales en dólares"
      },
      lead: {
        all: "Construimos páginas comerciales ultrarrápidas con SSL, filtros automáticos de citas o cotizaciones y herramientas propias sin licencias mensuales en dólares.",
        launch: "Eliminamos alertas de 'Sitio no seguro', subdominios improvisados y páginas lentas para que el cliente te contacte en menos de 15 segundos desde su celular.",
        automation: "Implementamos pre-filtros inteligentes que califican al prospecto, recaban requisitos o CFDI y registran todo en automático antes de pasarlo a tu WhatsApp.",
        cx: "Desarrollamos bases de conocimiento para entrenar personal, mini-CRMs ligeros y tableros de inteligencia comercial 100% propiedad de tu negocio."
      },
      tabs: {
        all: "Vista integral",
        launch: "Web + SSL + WhatsApp",
        automation: "Automatización e IA",
        cx: "Mini-CRM y Sistemas"
      },
      topCta: "Diagnóstico",
      directWa: "Cotizar por WhatsApp ahora",
      proofBtn: "Ver software en vivo",
      formBadge: "RESPUESTA DIRECTA",
      formTitle: "Arma tu diagnóstico en 20 segundos",
      formSub: "Genera una ficha clara y envíala directo a WhatsApp comercial sin formularios eternos.",
      lblBiz: "Nombre de tu negocio o empresa",
      phBiz: "Ej. Clínica, Taller, Distribuidora...",
      lblPain: "¿Qué cuello de botella quieres resolver primero?",
      optLaunch: "No tengo web o mi página actual dice 'No es seguro' / no convierte",
      optAuto: "Pierdo tiempo contestando lo mismo, agendando citas o pidiendo datos CFDI",
      optCx: "Necesito cotizador, base de conocimiento o mini-CRM sin pagar licencias caras",
      lblGoal: "Meta principal (opcional)",
      phGoal: "Ej. Recibir pedidos filtrados o rescatar dominio...",
      submitBtn: "Abrir diagnóstico en WhatsApp",
      formNote: "Atención directa 1 a 1 con Iván Osiris · Sin spam ni listas masivas.",
      waDefaultMsg: {
        all: "Hola Iván, vi las soluciones de OSIRIS DIGITAL y me interesa cotizar una mejora para mi negocio.",
        launch: "Hola Iván, me interesa el paquete DIGITAL LAUNCH (Sitio comercial HTTPS rápido conectado a WhatsApp).",
        automation: "Hola Iván, me interesa BUSINESS AUTOMATION para filtrar citas/pedidos y ahorrar tiempo en WhatsApp.",
        cx: "Hola Iván, me interesa un Mini-CRM / Base de Conocimiento o herramienta propia a la medida."
      }
    },
    en: {
      eyebrow: {
        all: "WEB ENGINEERING · AI AUTOMATION · CX SYSTEMS",
        launch: "DIGITAL LAUNCH · FAST HTTPS COMMERCIAL SITES + WHATSAPP CRO",
        automation: "BUSINESS AUTOMATION · AI TRIAGE & ZERO REPETITIVE ADMIN",
        cx: "CUSTOM SOFTWARE · BESPOKE MINI-CRMS & KNOWLEDGE BASES"
      },
      title: {
        all: "Turn incoming traffic into qualified leads without burning hours on manual follow-ups",
        launch: "High-speed Mobile-First commercial pages engineered to convert visitors into direct inquiries",
        automation: "Automate lead qualification, appointment intake, and repetitive messaging workflows end to end",
        cx: "Deploy custom knowledge bases, quoting tools, and lightweight CRMs with zero per-seat SaaS fees"
      },
      lead: {
        all: "We build conversion-focused web platforms, AI-assisted intake workflows, and custom operational tools with verifiable live engineering.",
        launch: "Clean semantic HTML/CSS architecture, full SSL/HTTPS hardening, structured SEO metadata, and frictionless conversion flows.",
        automation: "Structured client intake connected to messaging channels, automated spreadsheets, and AI-powered operational routing.",
        cx: "Production-tested internal tools—from instant CX knowledge bases to multi-store market intelligence engines."
      },
      tabs: {
        all: "Full overview",
        launch: "Web + SSL + CRO",
        automation: "AI & Automation",
        cx: "Custom CRM & CX"
      },
      topCta: "Quick Scope",
      directWa: "Message on WhatsApp",
      proofBtn: "Explore live software",
      formBadge: "DIRECT ENGINEERING",
      formTitle: "Scope your project in 20 seconds",
      formSub: "Send a structured brief straight to WhatsApp with zero form friction.",
      lblBiz: "Company or project name",
      phBiz: "e.g. Agency, Clinic, B2B Distributor...",
      lblPain: "Primary bottleneck to solve first",
      optLaunch: "Need a high-converting commercial site or HTTPS redesign",
      optAuto: "Automate lead qualification, scheduling, or repetitive intake",
      optCx: "Build a custom knowledge base, quoting tool, or lightweight CRM",
      lblGoal: "Target outcome (optional)",
      phGoal: "e.g. Launch lead-gen funnel or internal CX portal...",
      submitBtn: "Send brief via WhatsApp",
      formNote: "1-on-1 direct response by Iván Osiris · Zero spam.",
      waDefaultMsg: {
        all: "Hi Iván, I checked OSIRIS DIGITAL and would like to discuss a project.",
        launch: "Hi Iván, I'm interested in a conversion-focused commercial site / landing page.",
        automation: "Hi Iván, I'm interested in lead qualification & workflow automation.",
        cx: "Hi Iván, I'm interested in a custom CX knowledge base or lightweight CRM."
      }
    }
  };

  var currentLang = safeLocalGet(ATTRIBUTION_CONFIG.langStorageKey) === "en" ? "en" : "es";
  var validAngles = { all: true, launch: true, automation: true, cx: true };
  var currentAngle = validAngles[activeAttr.sol] ? activeAttr.sol : "all";

  function setText(id, val) {
    var el = document.getElementById(id);
    if (el && typeof val === "string") {
      el.textContent = val;
    }
  }

  function buildWhatsAppUrl(customText) {
    var msg = customText + " " + buildRefTag();
    return "https://wa.me/" + ATTRIBUTION_CONFIG.whatsappNumber + "?text=" + encodeURIComponent(msg);
  }

  function syncLandingState() {
    var dict = COPY[currentLang] || COPY.es;
    document.documentElement.lang = currentLang;

    setText("lpEyebrow", dict.eyebrow[currentAngle] || dict.eyebrow.all);
    setText("lpHeroTitle", dict.title[currentAngle] || dict.title.all);
    setText("lpHeroLead", dict.lead[currentAngle] || dict.lead.all);

    setText("tabAll", dict.tabs.all);
    setText("tabLaunch", dict.tabs.launch);
    setText("tabAuto", dict.tabs.automation);
    setText("tabCx", dict.tabs.cx);

    setText("lpTopCta", dict.topCta);
    setText("lpDirectWaBtn", dict.directWa);
    setText("lpProofBtn", dict.proofBtn);
    setText("lpFormBadge", dict.formBadge);
    setText("lpFormTitle", dict.formTitle);
    setText("lpFormSub", dict.formSub);
    setText("lblBizName", dict.lblBiz);
    setText("lblPainSelect", dict.lblPain);
    setText("optLaunch", dict.optLaunch);
    setText("optAuto", dict.optAuto);
    setText("optCx", dict.optCx);
    setText("lblGoalInput", dict.lblGoal);
    setText("lpFormSubmit", dict.submitBtn);
    setText("lpFormLegal", dict.formNote);

    var bizInput = document.getElementById("lpBizName");
    if (bizInput) bizInput.placeholder = dict.phBiz;
    var goalInput = document.getElementById("lpGoalInput");
    if (goalInput) goalInput.placeholder = dict.phGoal;

    var painSelect = document.getElementById("lpPainSelect");
    if (painSelect && currentAngle !== "all") {
      painSelect.value = currentAngle;
    }

    var directWa = document.getElementById("lpDirectWaBtn");
    if (directWa) {
      directWa.href = buildWhatsAppUrl(dict.waDefaultMsg[currentAngle] || dict.waDefaultMsg.all);
    }

    var tabBtns = document.querySelectorAll("[data-sol-btn]");
    tabBtns.forEach(function (btn) {
      var isMatch = btn.getAttribute("data-sol-btn") === currentAngle;
      btn.classList.toggle("is-active", isMatch);
      btn.setAttribute("aria-selected", isMatch ? "true" : "false");
    });

    var cards = document.querySelectorAll("[data-sol-card]");
    cards.forEach(function (card) {
      var cType = card.getAttribute("data-sol-card");
      card.classList.toggle("is-highlighted", currentAngle !== "all" && cType === currentAngle);
    });
  }

  /* 4. Theme Initialization & Controls */
  var savedTheme = safeLocalGet(ATTRIBUTION_CONFIG.themeStorageKey);
  if (savedTheme === "light" || savedTheme === "dark") {
    document.documentElement.setAttribute("data-theme", savedTheme);
  }

  var themeBtn = document.getElementById("lpThemeToggle");
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var curr = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
      var next = curr === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      safeLocalSet(ATTRIBUTION_CONFIG.themeStorageKey, next);
    });
  }

  var langBtn = document.getElementById("lpLangToggle");
  if (langBtn) {
    langBtn.addEventListener("click", function () {
      currentLang = currentLang === "es" ? "en" : "es";
      safeLocalSet(ATTRIBUTION_CONFIG.langStorageKey, currentLang);
      syncLandingState();
    });
  }

  document.querySelectorAll("[data-sol-btn]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var nextSol = btn.getAttribute("data-sol-btn");
      if (validAngles[nextSol]) {
        currentAngle = nextSol;
        syncLandingState();
      }
    });
  });

  document.querySelectorAll("[data-prefill-sol]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var chosen = btn.getAttribute("data-prefill-sol");
      if (validAngles[chosen]) {
        currentAngle = chosen;
        syncLandingState();
      }
      var formCard = document.getElementById("diagnostico-express");
      if (formCard) {
        formCard.scrollIntoView({ behavior: "smooth" });
      }
      var bizInput = document.getElementById("lpBizName");
      if (bizInput) bizInput.focus();
    });
  });

  /* 5. Form Submission & Global WhatsApp / Demo Click Tracking */
  var quickForm = document.getElementById("lpQuickForm");
  if (quickForm) {
    quickForm.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var biz = cleanFreeText((document.getElementById("lpBizName") || {}).value || "", 80);
      var pain = cleanToken((document.getElementById("lpPainSelect") || {}).value || "launch", 24);
      var goal = cleanFreeText((document.getElementById("lpGoalInput") || {}).value || "", 120);

      var painLabelsEs = {
        launch: "Sitio comercial HTTPS + conversión a WhatsApp (Digital Launch)",
        automation: "Automatización de citas/pedidos/mensajes hacia WhatsApp",
        cx: "Mini-CRM / Base de Conocimiento o sistema propio"
      };
      var painLabelsEn = {
        launch: "Commercial HTTPS site + conversion flow (Digital Launch)",
        automation: "Lead qualification & workflow automation",
        cx: "Custom Mini-CRM / CX Knowledge Base"
      };

      var text = "";
      if (currentLang === "en") {
        text = "Hi Iván, I'd like a project quote from OSIRIS DIGITAL." +
          (biz ? " Business: " + biz + "." : "") +
          " Priority: " + (painLabelsEn[pain] || painLabelsEn.launch) + "." +
          (goal ? " Goal: " + goal + "." : "");
      } else {
        text = "Hola Iván, solicito diagnóstico de OSIRIS DIGITAL." +
          (biz ? " Negocio: " + biz + "." : "") +
          " Enfoque: " + (painLabelsEs[pain] || painLabelsEs.launch) + "." +
          (goal ? " Meta: " + goal + "." : "");
      }

      trackConversion("osiris_form_submit", { angle: pain, location: "quick_diagnostic_form" });
      window.open(buildWhatsAppUrl(text), "_blank", "noopener,noreferrer");
    });
  }

  /* Universal listener: works both on soluciones.html AND if loaded on index.html */
  document.addEventListener("click", function (ev) {
    var link = ev.target && ev.target.closest ? ev.target.closest("a") : null;
    if (!link) return;
    var href = link.getAttribute("href") || "";

    if (href.indexOf("wa.me/") !== -1 || href.indexOf("api.whatsapp.com") !== -1) {
      var loc = link.getAttribute("data-track-wa") || link.id || "whatsapp_link";
      trackConversion("osiris_whatsapp_click", { angle: currentAngle, location: loc });
    } else if (link.hasAttribute("data-track-demo")) {
      trackConversion("osiris_demo_open", {
        angle: currentAngle,
        location: link.getAttribute("data-track-demo")
      });
    }
  });

  if (document.getElementById("lpHeroTitle")) {
    syncLandingState();
  }
})();
