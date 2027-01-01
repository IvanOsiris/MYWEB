/* ==========================================================================
   OSIRIS DIGITAL — COMMERCIAL PLATFORM & INTERACTIVE ENGINE (js/portfolio.js)
   - Central editable configuration (Contact, Webhook CRM, Bilingual Presets)
   - View router (Commercial Platform | AURA/VOKTRIA Demo | NEXUS CX Micro-Apps)
   - Industry tabs, Project filters, Quote Form pre-fill & real multi-channel dispatch
   - Spanish-first bilingual engine (ES -> EN) synced via localStorage ('ivan_lang_pref')
   - Non-invasive CRO event hook ready for future Analytics / CRM integration
   ========================================================================== */
(function () {
  "use strict";

  /* ========================================================================
     0. CONFIGURACIÓN CENTRAL EDITABLE (MANTENIMIENTO RÁPIDO)
     ======================================================================== */
  var STUDIO_CONFIG = {
    brandName: "OSIRIS DIGITAL",
    email: "ivanolguin333@gmail.com",
    whatsappNumber: "525650208544",
    voktriaDemoUrl: "./voktria.html",
    voktriaPortalUrl: "./voktria/",
    shoppingIntelligenceUrl: "https://ivanosiris.github.io/shopping-intelligence/?hl=es-ES",
    ecosystemProjects: [
      { position: 1, id: "aura-voktria-os", name: "AURA · VOKTRIA OS·5.0", url: "./voktria.html" },
      { position: 2, id: "ai-captions-studio", name: "AI Captions Studio (Captions Live v3.0)", url: "./ai-captions-studio.html" },
      { position: 3, id: "hot-topic-cs-kb", name: "Hot Topic CS — Knowledge Base & Mini-Agent Solver", url: "./hot-topic-knowledge-base.html" },
      { position: 4, id: "nexus-cx-micro-apps", name: "NEXUS CX — Suite de Micro-Apps & Simulador ROI", url: "./#micro-apps" },
      { position: 5, id: "voktria-voice-portal", name: "VOKTRIA VOICE-OS — Portal de Soluciones Verticales CX", url: "./voktria/" },
      { position: 6, id: "shopping-intelligence", name: "SHOPPING INTELLIGENCE", url: "https://ivanosiris.github.io/shopping-intelligence/?hl=es-ES" }
    ],
    // Opcional: Pega aquí tu URL de Formspree (ej. "https://formspree.io/f/xxxxxx")
    // o Cloudflare Worker para activar además recepción automática en servidor/CRM.
    formWebhookEndpoint: ""
  };

  var lang = "es";
  var currentView = "personal";
  var ccScriptLang = "es";

  var yrNode = document.getElementById("yrSpan");
  if (yrNode) yrNode.textContent = new Date().getFullYear();

  /* ========================================================================
     1. NON-INVASIVE CRO CONVERSION HOOK (PREPARED FOR GTM / PLAUSIBLE / CRM)
     Does not track or store personal data externally without explicit configuration.
     ======================================================================== */
  window.osirisTrackConversion = function (eventName, meta) {
    if (Array.isArray(window.dataLayer)) {
      window.dataLayer.push(Object.assign({ event: eventName }, meta || {}));
    }
  };

  /* ========================================================================
     2. PROJECT DRAWER & VIEW ROUTER (PLATAFORMA | VOKTRIA/AURA | MICRO-APPS)
     ======================================================================== */
  var viewPersonal = document.getElementById("viewPersonal");
  var viewCallCenter = document.getElementById("viewCallCenter");
  var viewVoktria = document.getElementById("viewVoktria");
  var tabPersonal = document.getElementById("tabViewPersonal");
  var tabVoktria = document.getElementById("tabViewVoktria");
  var tabMicroApps = document.getElementById("tabViewMicroApps");
  var desktopNav = document.getElementById("personalDesktopNav");
  var projectsDrawer = document.getElementById("projectsQuickDrawer");
  var btnProjectsMenu = document.getElementById("btnProjectsMenuToggle");

  function closeProjectsDrawer() {
    if (projectsDrawer) projectsDrawer.classList.remove("open");
    if (btnProjectsMenu) btnProjectsMenu.setAttribute("aria-expanded", "false");
  }

  function toggleProjectsDrawer() {
    if (!projectsDrawer) return;
    var next = !projectsDrawer.classList.contains("open");
    projectsDrawer.classList.toggle("open", next);
    if (btnProjectsMenu) btnProjectsMenu.setAttribute("aria-expanded", next ? "true" : "false");
  }

  if (btnProjectsMenu) btnProjectsMenu.addEventListener("click", toggleProjectsDrawer);
  var btnCloseDrawer = document.getElementById("btnCloseProjectsDrawer");
  if (btnCloseDrawer) btnCloseDrawer.addEventListener("click", closeProjectsDrawer);

  function resolveLegacyHash(hashStr) {
    if (hashStr === "#portafolio") return "#proyectos";
    if (hashStr === "#perfil" || hashStr === "#trayectoria") return "#sobre-mi";
    return hashStr;
  }

  function showView(targetView, targetHash) {
    closeProjectsDrawer();
    currentView = targetView;
    var isPersonal = targetView === "personal";
    var isMicroApps = targetView === "callcenter";
    var isVoktria = targetView === "voktria";

    if (viewPersonal) viewPersonal.classList.toggle("active", isPersonal);
    if (viewCallCenter) viewCallCenter.classList.toggle("active", isMicroApps);
    if (viewVoktria) viewVoktria.classList.toggle("active", isVoktria);

    if (tabPersonal) tabPersonal.classList.toggle("active", isPersonal);
    if (tabVoktria) tabVoktria.classList.toggle("active", isVoktria);
    if (tabMicroApps) tabMicroApps.classList.toggle("active", isMicroApps);
    if (desktopNav) desktopNav.style.visibility = isPersonal ? "visible" : "hidden";

    if (isMicroApps) {
      if (history.replaceState) history.replaceState(null, "", "#micro-apps");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (isVoktria) {
      if (history.replaceState) history.replaceState(null, "", "#voktria");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      var cleanHash = resolveLegacyHash(targetHash);
      var targetEl = cleanHash ? document.querySelector(cleanHash) : null;
      if (targetEl) {
        if (history.replaceState) history.replaceState(null, "", cleanHash);
        setTimeout(function () {
          targetEl.scrollIntoView({ behavior: "smooth" });
        }, 40);
      } else {
        if (history.replaceState) history.replaceState(null, "", "#inicio");
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }
  }

  if (tabPersonal) tabPersonal.addEventListener("click", function () { showView("personal", "#inicio"); });
  if (tabVoktria) tabVoktria.addEventListener("click", function () { showView("voktria"); });
  if (tabMicroApps) tabMicroApps.addEventListener("click", function () { showView("callcenter"); });

  document.querySelectorAll("[data-open-view]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var v = btn.getAttribute("data-open-view");
      window.osirisTrackConversion("open_interactive_demo", { demo: v });
      showView(v);
    });
  });

  document.querySelectorAll("[data-track-si]").forEach(function (el) {
    el.addEventListener("click", function () {
      closeProjectsDrawer();
      window.osirisTrackConversion("open_shopping_intelligence", {
        source: el.getAttribute("data-track-si") || "catalog",
        url: STUDIO_CONFIG.shoppingIntelligenceUrl
      });
    });
  });

  var bindViewBtn = function (id, viewName, hashName) {
    var el = document.getElementById(id);
    if (el) el.addEventListener("click", function () { showView(viewName, hashName); });
  };

  bindViewBtn("btnOpenCallCenterBanner", "callcenter");
  bindViewBtn("btnPreviewOpenMicroApps", "callcenter");
  bindViewBtn("btnCardOpenVoktriaInline", "voktria");
  bindViewBtn("btnPreviewOpenVoktria", "voktria");
  bindViewBtn("btnBackToPersonalTop", "personal", "#proyectos");
  bindViewBtn("btnBackToPersonalBottom", "personal", "#proyectos");
  bindViewBtn("btnBackFromVoktriaTop", "personal", "#proyectos");

  var btnReloadVoktria = document.getElementById("btnReloadVoktriaFrame");
  if (btnReloadVoktria) {
    btnReloadVoktria.addEventListener("click", function () {
      var fr = document.getElementById("voktriaEmbeddedIframe");
      if (fr) fr.src = STUDIO_CONFIG.voktriaDemoUrl + "?t=" + Date.now();
    });
  }

  var brandHome = document.getElementById("brandHomeBtn");
  if (brandHome) {
    brandHome.addEventListener("click", function (e) {
      closeProjectsDrawer();
      if (currentView !== "personal") {
        e.preventDefault();
        showView("personal", "#inicio");
      }
    });
  }

  document.querySelectorAll("#mobilePersonalDock a, #personalDesktopNav a, #footerPersonalNav a").forEach(function (link) {
    link.addEventListener("click", function (e) {
      closeProjectsDrawer();
      var h = link.getAttribute("href");
      if (h && h.charAt(0) === "#" && currentView !== "personal") {
        e.preventDefault();
        showView("personal", h);
      }
    });
  });

  /* ========================================================================
     3. CLIPBOARD & TOAST NOTIFICATIONS
     ======================================================================== */
  var toastTimeout = null;
  function showToast(msg) {
    var bar = document.getElementById("toastBar");
    if (!bar) return;
    bar.textContent = msg;
    bar.classList.add("show");
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(function () { bar.classList.remove("show"); }, 2800);
  }

  function copyToClipboard(text, label) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (_) {}
    document.body.removeChild(ta);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(function () {});
    }
    showToast(label);
  }

  var btnCopyEmailHub = document.getElementById("btnCopyEmailHub");
  if (btnCopyEmailHub) {
    btnCopyEmailHub.addEventListener("click", function () {
      copyToClipboard(STUDIO_CONFIG.email, lang === "es" ? "Correo copiado: " + STUDIO_CONFIG.email : "Email copied: " + STUDIO_CONFIG.email);
    });
  }

  var btnCopyCert = document.getElementById("btnCopyCert");
  if (btnCopyCert) {
    btnCopyCert.addEventListener("click", function () {
      copyToClipboard("FHL W57 T6K", lang === "es" ? "ID de credencial copiado: FHL W57 T6K" : "Credential ID copied: FHL W57 T6K");
    });
  }

  /* ========================================================================
     4. INDUSTRY VERTICAL TABS & PROJECT FILTERS
     ======================================================================== */
  var indTabs = document.querySelectorAll("[data-ind-tab]");
  var indPanels = document.querySelectorAll("[data-ind-panel]");
  indTabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      var target = tab.getAttribute("data-ind-tab");
      indTabs.forEach(function (t) {
        var active = t === tab;
        t.classList.toggle("active", active);
        t.setAttribute("aria-selected", active ? "true" : "false");
      });
      indPanels.forEach(function (panel) {
        var match = target === "all" || panel.getAttribute("data-ind-panel") === target;
        panel.classList.toggle("active", match);
      });
    });
  });

  document.querySelectorAll("[data-pfilter]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var f = btn.getAttribute("data-pfilter");
      document.querySelectorAll("[data-pfilter]").forEach(function (b) {
        b.classList.toggle("active", b === btn);
      });
      document.querySelectorAll(".p-card").forEach(function (card) {
        var cats = (card.getAttribute("data-pcat") || "").split(/\s+/);
        card.classList.toggle("hidden-item", !(f === "all" || cats.indexOf(f) !== -1));
      });
    });
  });

  /* ========================================================================
     5. CRO QUOTE ROUTING (PRE-FILL SERVICE / INDUSTRY / PACKAGE -> #contacto)
     ======================================================================== */
  function jumpToQuoteForm(opts) {
    opts = opts || {};
    if (currentView !== "personal") {
      showView("personal", "#contacto");
    }
    var selService = document.getElementById("cService");
    var selIndustry = document.getElementById("cIndustry");
    var txtMessage = document.getElementById("cMessage");

    if (opts.service && selService) {
      for (var i = 0; i < selService.options.length; i++) {
        if (selService.options[i].getAttribute("data-key") === opts.service) {
          selService.selectedIndex = i;
          break;
        }
      }
    }

    if (opts.industry && selIndustry) {
      for (var j = 0; j < selIndustry.options.length; j++) {
        if (selIndustry.options[j].getAttribute("data-key") === opts.industry) {
          selIndustry.selectedIndex = j;
          break;
        }
      }
    }

    if (opts.promptEs && txtMessage && !txtMessage.value.trim()) {
      txtMessage.value = lang === "es" ? opts.promptEs : (opts.promptEn || opts.promptEs);
    }

    window.osirisTrackConversion("cta_quote_prefill", opts);
    var contactSec = document.getElementById("contacto");
    if (contactSec) contactSec.scrollIntoView({ behavior: "smooth" });
    setTimeout(function () {
      var nameInput = document.getElementById("cName");
      if (nameInput) nameInput.focus({ preventScroll: true });
    }, 380);
  }

  document.querySelectorAll("[data-quote-trigger]").forEach(function (btn) {
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      jumpToQuoteForm({
        service: btn.getAttribute("data-quote-service") || "",
        industry: btn.getAttribute("data-quote-industry") || "",
        promptEs: btn.getAttribute("data-prompt-es") || "",
        promptEn: btn.getAttribute("data-prompt-en") || ""
      });
    });
  });

  /* ========================================================================
     6. REAL MULTI-CHANNEL QUOTE FORM DISPATCH (WHATSAPP + EMAIL + WEBHOOK)
     Never simulates a fake send; dispatches real structured briefs and supports
     an optional server webhook when STUDIO_CONFIG.formWebhookEndpoint is set.
     ======================================================================== */
  function collectQuotePayload() {
    var name = (document.getElementById("cName").value || "").trim();
    var contact = (document.getElementById("cContact").value || "").trim();
    var serviceEl = document.getElementById("cService");
    var service = serviceEl ? serviceEl.value : "";
    var industryEl = document.getElementById("cIndustry");
    var industry = industryEl ? industryEl.value : "";
    var budgetEl = document.getElementById("cBudget");
    var budget = budgetEl ? budgetEl.value : "";
    var message = (document.getElementById("cMessage").value || "").trim();

    return {
      name: name,
      contact: contact,
      service: service,
      industry: industry,
      budget: budget,
      message: message
    };
  }

  function formatStructuredBrief(data) {
    if (lang === "en") {
      return [
        "OSIRIS DIGITAL — PROJECT QUOTE REQUEST",
        "Name / Company: " + data.name,
        "Reply Contact: " + data.contact,
        "Requested Service / Package: " + data.service,
        "Industry / Sector: " + data.industry,
        "Estimated Budget (Optional): " + data.budget,
        "Project Description:",
        data.message
      ].join("\n");
    }
    return [
      "OSIRIS DIGITAL — SOLICITUD DE COTIZACIÓN",
      "Nombre / Empresa: " + data.name,
      "Contacto de respuesta: " + data.contact,
      "Servicio o Paquete: " + data.service,
      "Industria / Sector: " + data.industry,
      "Presupuesto estimado (Opcional): " + data.budget,
      "Descripción del proyecto:",
      data.message
    ].join("\n");
  }

  function validateQuoteFields(data) {
    if (!data.name || !data.contact || !data.message) {
      showToast(lang === "es"
        ? "Completa tu nombre/empresa, medio de contacto y descripción del proyecto."
        : "Please complete your name/company, contact info, and project description.");
      return false;
    }
    return true;
  }

  function setFormFeedback(msg) {
    var box = document.getElementById("quoteFormFeedback");
    if (!box) return;
    box.textContent = msg;
    box.classList.add("visible");
  }

  async function postOptionalWebhook(data) {
    if (!STUDIO_CONFIG.formWebhookEndpoint) return false;
    try {
      var res = await fetch(STUDIO_CONFIG.formWebhookEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(data)
      });
      return res.ok;
    } catch (_) {
      return false;
    }
  }

  var quoteForm = document.getElementById("projectQuoteForm");
  if (quoteForm) {
    quoteForm.addEventListener("submit", async function (e) {
      e.preventDefault();
      var data = collectQuotePayload();
      if (!validateQuoteFields(data)) return;

      try { localStorage.setItem("osiris_last_quote_draft", JSON.stringify(data)); } catch (_) {}
      window.osirisTrackConversion("submit_quote_whatsapp", { service: data.service, industry: data.industry });

      var brief = formatStructuredBrief(data);
      var waUrl = "https://wa.me/" + STUDIO_CONFIG.whatsappNumber + "?text=" + encodeURIComponent(brief);
      // Open synchronously inside the user gesture so mobile Safari/Chrome never block the tab
      window.open(waUrl, "_blank", "noopener,noreferrer");
      var webhookSent = STUDIO_CONFIG.formWebhookEndpoint ? await postOptionalWebhook(data) : false;

      setFormFeedback(lang === "es"
        ? (webhookSent
            ? "Solicitud registrada en servidor y abierta en WhatsApp directo (+52 56 5020 8544)."
            : "Resumen estructurado validado. Se abrió tu canal directo de WhatsApp (+52 56 5020 8544) con la solicitud lista para enviar.")
        : (webhookSent
            ? "Request logged and opened in direct WhatsApp (+52 56 5020 8544)."
            : "Project brief validated. Direct WhatsApp chat (+52 56 5020 8544) opened with your request ready to send."));
    });
  }

  var btnSendMailForm = document.getElementById("btnSendMailForm");
  if (btnSendMailForm) {
    btnSendMailForm.addEventListener("click", async function () {
      var data = collectQuotePayload();
      if (!validateQuoteFields(data)) return;

      window.osirisTrackConversion("submit_quote_email", { service: data.service, industry: data.industry });
      var subject = "OSIRIS DIGITAL | " + data.service + " — " + data.name;
      var body = formatStructuredBrief(data);
      window.location.href = "mailto:" + STUDIO_CONFIG.email + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
      if (STUDIO_CONFIG.formWebhookEndpoint) { await postOptionalWebhook(data); }

      setFormFeedback(lang === "es"
        ? "Abriendo tu cliente de correo hacia " + STUDIO_CONFIG.email + " con el resumen completo del proyecto."
        : "Opening your email client to " + STUDIO_CONFIG.email + " with your structured project brief.");
    });
  }

  var btnCopyBriefForm = document.getElementById("btnCopyBriefForm");
  if (btnCopyBriefForm) {
    btnCopyBriefForm.addEventListener("click", function () {
      var data = collectQuotePayload();
      if (!validateQuoteFields(data)) return;
      var brief = formatStructuredBrief(data);
      copyToClipboard(
        brief,
        lang === "es" ? "Solicitud copiada al portapapeles" : "Project brief copied to clipboard"
      );
      setFormFeedback(lang === "es"
        ? "Resumen copiado al portapapeles. Puedes pegarlo directamente en un correo a " + STUDIO_CONFIG.email + " o en WhatsApp."
        : "Brief copied to clipboard. Paste it into an email to " + STUDIO_CONFIG.email + " or WhatsApp.");
    });
  }

  /* ========================================================================
     7. THEME (OSCURO / CLARO) & SPANISH-FIRST BILINGUAL ENGINE (ES -> EN)
     ======================================================================== */
  var themeLabel = document.getElementById("themeLabel");
  function updateThemeLabel() {
    if (!themeLabel) return;
    var cur = document.documentElement.getAttribute("data-theme") || "dark";
    themeLabel.textContent = lang === "es"
      ? (cur === "dark" ? "OSCURO" : "CLARO")
      : (cur === "dark" ? "DARK" : "LIGHT");
  }

  function applyTheme(t) {
    document.documentElement.setAttribute("data-theme", t);
    updateThemeLabel();
    var metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute("content", t === "dark" ? "#0A0B0E" : "#F5F2EB");
    try { localStorage.setItem("ivan_theme_pref", t); } catch (_) {}
  }

  try {
    var savedT = localStorage.getItem("ivan_theme_pref");
    if (savedT === "light" || savedT === "dark") applyTheme(savedT);
  } catch (_) {}

  var btnTheme = document.getElementById("btnThemeToggle");
  if (btnTheme) {
    btnTheme.addEventListener("click", function () {
      var cur = document.documentElement.getAttribute("data-theme") || "dark";
      applyTheme(cur === "dark" ? "light" : "dark");
    });
  }

  /* ========================================================================
     8. EMBEDDED MICRO-APPS ENGINE (NEXUS CX SUITE & ROI SIMULATOR)
     ======================================================================== */
  var CC_SCRIPTS = {
    wismo: {
      policy_es: "REGLA: Validar 2 datos del pedido antes de enviar el enlace de rastreo en vivo.",
      policy_en: "RULE: Validate 2 order identifiers before sending the live carrier tracking link.",
      es: function (o, a) {
        return "Pedido " + o + " (" + a + ") confirmado: tu paquete va en camino con la paquetería y tiene entrega estimada en las próximas 24 a 48 horas hábiles. Ya enviamos el enlace de rastreo a tu correo.";
      },
      en: function (o, a) {
        return "Order " + o + " (" + a + ") verified: your shipment is actively in transit with delivery scheduled within 24 to 48 business hours. We have sent the live tracking link to your email.";
      }
    },
    hold: {
      policy_es: "REGLA: Las retenciones bancarias temporales se liberan solas en 3 a 5 días hábiles.",
      policy_en: "RULE: Temporary bank authorization holds release automatically within 3–5 business days.",
      es: function (o, a) {
        return "Revisión de pago del pedido " + o + " (" + a + "): el movimiento pendiente es solo una retención temporal de verificación bancaria, no un cobro doble. Tu banco lo libera automáticamente en 3 a 5 días hábiles.";
      },
      en: function (o, a) {
        return "Payment check for order " + o + " (" + a + "): the duplicate pending entry is a temporary bank authorization hold, not a second charge—your bank releases it automatically within 3 to 5 business days.";
      }
    },
    pickup: {
      policy_es: "REGLA: La tienda guarda pedidos listos durante 7 días presentando identificación oficial.",
      policy_en: "RULE: Store pickup orders are held for 7 calendar days with a valid photo ID.",
      es: function (o, a) {
        return "¡Tu pedido " + o + " (" + a + ") ya está listo para recoger en tienda! Solo presenta una identificación oficial y tu correo de confirmación dentro de los próximos 7 días.";
      },
      en: function (o, a) {
        return "Your order " + o + " (" + a + ") is ready for pickup! Please bring a valid photo ID and your confirmation email within the next 7 calendar days.";
      }
    },
    returns: {
      policy_es: "REGLA: Ventana de 30 días; el reembolso se refleja en 5 a 7 días hábiles tras el envío.",
      policy_en: "RULE: 30-day return window; refund posts within 5–7 business days after carrier scan.",
      es: function (o, a) {
        return "Devolución aprobada para el pedido " + o + " (" + a + ") dentro del plazo de 30 días. Ya generamos tu guía sin costo; en cuanto la paquetería la escanee, tu reembolso quedará listo en 5 a 7 días hábiles.";
      },
      en: function (o, a) {
        return "Return approved for order " + o + " (" + a + ") within the 30-day window. Your prepaid label is ready—once scanned by the carrier, your refund posts within 5 to 7 business days.";
      }
    }
  };

  function renderCcConsole() {
    var orderEl = document.getElementById("ccOrder");
    var amountEl = document.getElementById("ccAmount");
    var scenEl = document.getElementById("ccScenario");
    if (!orderEl || !amountEl || !scenEl) return;
    var o = orderEl.value.trim() || "#HT-88412";
    var a = amountEl.value.trim() || "$74.90";
    var sc = scenEl.value;
    var noteKey = lang === "es" ? "policy_es" : "policy_en";
    document.getElementById("ccPolicyNote").textContent = CC_SCRIPTS[sc][noteKey];
    document.getElementById("ccScriptBox").textContent = CC_SCRIPTS[sc][ccScriptLang](o, a);
  }

  var selectedTk = 0;
  var TK_ITEMS = [
    { name: "Marcus", order: "#LS-4829", store: "Lone Star Outfitters" },
    { name: "Elena", order: "#LS-4791", store: "Lone Star Outfitters" }
  ];
  var currentAction = "replace";

  function renderZeroHoldSms() {
    var outNode = document.getElementById("ccSmsOutput");
    if (!outNode) return;
    var item = TK_ITEMS[selectedTk];
    var sms = "";
    if (lang === "es") {
      if (currentAction === "replace") {
        sms = "Hola " + item.name + ", aviso de " + item.store + ": aprobamos el envío inmediato de reemplazo para tu pedido " + item.order + " sin costo adicional. En breve recibirás tu nueva guía de rastreo.";
      } else if (currentAction === "refund") {
        sms = "Hola " + item.name + ", confirmación de " + item.store + ": emitimos el reembolso completo del pedido " + item.order + " a tu método de pago original. Lo verás reflejado en 3 a 5 días hábiles.";
      } else {
        sms = "¡Hola " + item.name + "! Te confirmamos desde " + item.store + " que actualizamos el interior #14B en tu pedido " + item.order + " antes de entregarlo a paquetería.";
      }
    } else {
      if (currentAction === "replace") {
        sms = "Hi " + item.name + ", update from " + item.store + ": express replacement approved for order " + item.order + " at no cost. Your new tracking link will arrive shortly.";
      } else if (currentAction === "refund") {
        sms = "Hi " + item.name + ", " + item.store + " update: full refund issued to your original payment method for order " + item.order + ". Expect settlement within 3–5 business days.";
      } else {
        sms = "Hi " + item.name + "! Confirming from " + item.store + " that unit #14B is updated on order " + item.order + " prior to carrier pickup.";
      }
    }
    outNode.textContent = sms;
  }

  ["ccOrder", "ccAmount"].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) el.addEventListener("input", renderCcConsole);
  });
  var ccScenario = document.getElementById("ccScenario");
  if (ccScenario) ccScenario.addEventListener("change", renderCcConsole);

  var btnCcToggleLang = document.getElementById("btnCcToggleLang");
  if (btnCcToggleLang) {
    btnCcToggleLang.addEventListener("click", function () {
      ccScriptLang = ccScriptLang === "en" ? "es" : "en";
      renderCcConsole();
    });
  }

  var btnCcCopy = document.getElementById("btnCcCopy");
  if (btnCcCopy) {
    btnCcCopy.addEventListener("click", function () {
      copyToClipboard(
        document.getElementById("ccScriptBox").textContent,
        lang === "es" ? "Respuesta copiada al portapapeles" : "Response copied to clipboard"
      );
    });
  }

  var btnCcSpeak = document.getElementById("btnCcSpeak");
  if (btnCcSpeak) {
    btnCcSpeak.addEventListener("click", function () {
      if (!("speechSynthesis" in window)) {
        showToast(lang === "es" ? "Voz no disponible en este navegador" : "Voice unavailable in this browser");
        return;
      }
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(document.getElementById("ccScriptBox").textContent);
      u.lang = ccScriptLang === "en" ? "en-US" : "es-MX";
      window.speechSynthesis.speak(u);
    });
  }

  document.querySelectorAll(".ticket-card").forEach(function (card) {
    card.addEventListener("click", function () {
      selectedTk = Number(card.getAttribute("data-tk"));
      document.querySelectorAll(".ticket-card").forEach(function (c) { c.classList.toggle("active", c === card); });
      currentAction = selectedTk === 1 ? "address" : "replace";
      renderZeroHoldSms();
    });
  });

  document.querySelectorAll(".tk-action").forEach(function (btn) {
    btn.addEventListener("click", function () {
      currentAction = btn.getAttribute("data-act");
      renderZeroHoldSms();
    });
  });

  var btnCopySmsOut = document.getElementById("btnCopySmsOut");
  if (btnCopySmsOut) {
    btnCopySmsOut.addEventListener("click", function () {
      copyToClipboard(
        document.getElementById("ccSmsOutput").textContent,
        lang === "es" ? "Mensaje SMS copiado" : "SMS message copied"
      );
    });
  }

  function renderRoi() {
    var cNode = document.getElementById("rngRoiCalls");
    var mNode = document.getElementById("rngRoiMissed");
    var tNode = document.getElementById("rngRoiTicket");
    if (!cNode || !mNode || !tNode) return;
    var calls = Number(cNode.value);
    var missed = Number(mNode.value);
    var ticket = Number(tNode.value);
    document.getElementById("lblRoiCalls").textContent = calls;
    document.getElementById("lblRoiMissed").textContent = missed + "%";
    document.getElementById("lblRoiTicket").textContent = "$" + ticket + " USD";
    var monthlyRisk = Math.round(calls * 4.3 * (missed / 100) * 0.3 * ticket);
    document.getElementById("outRoiRisk").textContent = "$" + monthlyRisk.toLocaleString("en-US");
  }

  ["rngRoiCalls", "rngRoiMissed", "rngRoiTicket"].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) el.addEventListener("input", renderRoi);
  });

  /* ========================================================================
     9. LANGUAGE SWITCHER & MODALS (CERTIFICATE LIGHTBOX + VOKTRIA SPEC)
     ======================================================================== */
  function applyLang(nextLang, persist) {
    lang = nextLang === "en" ? "en" : "es";
    ccScriptLang = lang;
    document.documentElement.lang = lang;
    document.title = lang === "es"
      ? "OSIRIS DIGITAL | Desarrollo de Software, Automatización con IA y Soluciones Digitales — Iván Osiris"
      : "OSIRIS DIGITAL | Software Development, AI Automation & Digital Solutions — Iván Osiris";

    document.querySelectorAll("[data-es][data-en]").forEach(function (el) {
      var val = el.getAttribute("data-" + lang);
      el.textContent = val;
      if (el.tagName === "OPTION" && !el.hasAttribute("data-keep-val")) {
        el.value = val;
      }
    });

    document.querySelectorAll("[data-ph-es][data-ph-en]").forEach(function (inp) {
      inp.setAttribute("placeholder", inp.getAttribute("data-ph-" + lang));
    });

    updateThemeLabel();
    renderCcConsole();
    renderZeroHoldSms();

    if (persist) {
      try { localStorage.setItem("ivan_lang_pref", lang); } catch (_) {}
    }
  }

  var btnLangToggle = document.getElementById("btnLangToggle");
  if (btnLangToggle) {
    btnLangToggle.addEventListener("click", function () {
      applyLang(lang === "es" ? "en" : "es", true);
    });
  }

  var lightbox = document.getElementById("certLightbox");
  document.querySelectorAll("[data-zoom-svg]").forEach(function (el) {
    el.addEventListener("click", function () {
      var id = el.getAttribute("data-zoom-svg");
      var svgNode = document.getElementById(id);
      if (svgNode && lightbox) {
        document.getElementById("lightboxMount").innerHTML = svgNode.outerHTML;
        lightbox.classList.add("open");
      }
    });
  });
  var btnCloseLightbox = document.getElementById("btnCloseLightbox");
  if (btnCloseLightbox && lightbox) {
    btnCloseLightbox.addEventListener("click", function () { lightbox.classList.remove("open"); });
    lightbox.addEventListener("click", function (e) { if (e.target === lightbox) lightbox.classList.remove("open"); });
  }

  var voktriaArchModal = document.getElementById("voktriaArchModal");
  var btnOpenVoktriaArch = document.getElementById("btnOpenVoktriaArch");
  var btnCloseVoktriaArch = document.getElementById("btnCloseVoktriaArch");
  var btnModalOpenVoktriaTab = document.getElementById("btnModalOpenVoktriaTab");

  if (btnOpenVoktriaArch && voktriaArchModal) {
    btnOpenVoktriaArch.addEventListener("click", function () { voktriaArchModal.classList.add("open"); });
  }
  if (btnCloseVoktriaArch && voktriaArchModal) {
    btnCloseVoktriaArch.addEventListener("click", function () { voktriaArchModal.classList.remove("open"); });
    voktriaArchModal.addEventListener("click", function (e) { if (e.target === voktriaArchModal) voktriaArchModal.classList.remove("open"); });
  }
  if (btnModalOpenVoktriaTab && voktriaArchModal) {
    btnModalOpenVoktriaTab.addEventListener("click", function () {
      voktriaArchModal.classList.remove("open");
      showView("voktria");
    });
  }

  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape") {
      closeProjectsDrawer();
      if (lightbox) lightbox.classList.remove("open");
      if (voktriaArchModal) voktriaArchModal.classList.remove("open");
    }
  });

  /* ========================================================================
     10. ACTIVE SECTION INTERSECTION OBSERVER & BOOTSTRAP
     ======================================================================== */
  var secIds = ["inicio", "servicios", "industrias", "proyectos", "casos-estudio", "paquetes", "sobre-mi", "proceso", "contacto"];
  if ("IntersectionObserver" in window) {
    var obs = new IntersectionObserver(function (entries) {
      if (currentView !== "personal") return;
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var id = entry.target.id;
          document.querySelectorAll(".dock-link").forEach(function (a) {
            a.classList.toggle("active", a.getAttribute("data-dock") === id);
          });
          document.querySelectorAll("#personalDesktopNav a").forEach(function (a) {
            a.classList.toggle("active", a.getAttribute("data-sec") === id);
          });
        }
      });
    }, { rootMargin: "-20% 0px -60% 0px" });

    secIds.forEach(function (id) {
      var el = document.getElementById(id);
      if (el) obs.observe(el);
    });
  }

  var initialLang = "es";
  try {
    var savedL = localStorage.getItem("ivan_lang_pref");
    if (savedL === "en" || savedL === "es") initialLang = savedL;
  } catch (_) {}
  applyLang(initialLang, false);
  renderRoi();

  function routeFromHash(h) {
    if (h === "#micro-apps" || h === "#proyecto-callcenter" || h === "#nexus-cx") {
      showView("callcenter");
    } else if (h === "#voktria" || h === "#aura") {
      showView("voktria");
    } else if (h) {
      var mapped = resolveLegacyHash(h);
      var target = document.querySelector(mapped);
      if (target) {
        if (currentView !== "personal") {
          showView("personal", mapped);
        } else {
          setTimeout(function () {
            target.scrollIntoView({ behavior: "smooth" });
          }, 60);
        }
      }
    }
  }
  routeFromHash(window.location.hash);
  window.addEventListener("hashchange", function () {
    routeFromHash(window.location.hash);
  });
})();
