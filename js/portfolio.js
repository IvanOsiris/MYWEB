(function () {
  "use strict";

  const EMAIL = "ivanolguin333@gmail.com";
  const WA_NUMBER = "525650208544";
  const VOKTRIA_URL = "./voktria.html";
  let lang = "es";
  let currentView = "personal";
  let activePresetKey = null;
  let ccScriptLang = "es";

  const yrNode = document.getElementById("yrSpan");
  if (yrNode) yrNode.textContent = new Date().getFullYear();

  /* ========================================================================
     1. STRICT MOBILE ANTI-ZOOM & GESTURE BLOCKERS
     ======================================================================== */
  ["gesturestart", "gesturechange", "gestureend"].forEach(function (ev) {
    document.addEventListener(ev, function (e) { e.preventDefault(); }, { passive: false });
  });

  document.addEventListener("touchstart", function (e) {
    if (e.touches && e.touches.length > 1) e.preventDefault();
  }, { passive: false });

  document.addEventListener("touchmove", function (e) {
    if (e.touches && e.touches.length > 1) e.preventDefault();
  }, { passive: false });

  let lastTap = 0;
  document.addEventListener("touchend", function (e) {
    const now = Date.now();
    if (now - lastTap < 280) e.preventDefault();
    lastTap = now;
  }, { passive: false });

  document.addEventListener("wheel", function (e) {
    if (e.ctrlKey) e.preventDefault();
  }, { passive: false });

  /* ========================================================================
     2. PROJECT DISPLAY DRAWER & VIEW ROUTER (PERFIL | VOKTRIA | MICRO-APPS)
     ======================================================================== */
  const viewPersonal = document.getElementById("viewPersonal");
  const viewCallCenter = document.getElementById("viewCallCenter");
  const viewVoktria = document.getElementById("viewVoktria");
  const tabPersonal = document.getElementById("tabViewPersonal");
  const tabVoktria = document.getElementById("tabViewVoktria");
  const tabMicroApps = document.getElementById("tabViewMicroApps");
  const desktopNav = document.getElementById("personalDesktopNav");
  const projectsDrawer = document.getElementById("projectsQuickDrawer");
  const btnProjectsMenu = document.getElementById("btnProjectsMenuToggle");

  function closeProjectsDrawer() {
    if (projectsDrawer) projectsDrawer.classList.remove("open");
    if (btnProjectsMenu) btnProjectsMenu.setAttribute("aria-expanded", "false");
  }

  function toggleProjectsDrawer() {
    if (!projectsDrawer) return;
    const next = !projectsDrawer.classList.contains("open");
    projectsDrawer.classList.toggle("open", next);
    if (btnProjectsMenu) btnProjectsMenu.setAttribute("aria-expanded", next ? "true" : "false");
  }

  if (btnProjectsMenu) {
    btnProjectsMenu.onclick = toggleProjectsDrawer;
  }
  const btnCloseDrawer = document.getElementById("btnCloseProjectsDrawer");
  if (btnCloseDrawer) {
    btnCloseDrawer.onclick = closeProjectsDrawer;
  }

  function showView(targetView, targetHash) {
    closeProjectsDrawer();
    currentView = targetView;
    const isPersonal = targetView === "personal";
    const isMicroApps = targetView === "callcenter";
    const isVoktria = targetView === "voktria";

    viewPersonal.classList.toggle("active", isPersonal);
    viewCallCenter.classList.toggle("active", isMicroApps);
    viewVoktria.classList.toggle("active", isVoktria);

    tabPersonal.classList.toggle("active", isPersonal);
    tabVoktria.classList.toggle("active", isVoktria);
    if (tabMicroApps) tabMicroApps.classList.toggle("active", isMicroApps);
    desktopNav.style.visibility = isPersonal ? "visible" : "hidden";

    if (isMicroApps) {
      if (history.replaceState) history.replaceState(null, "", "#micro-apps");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (isVoktria) {
      if (history.replaceState) history.replaceState(null, "", "#voktria");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      if (targetHash && document.querySelector(targetHash)) {
        if (history.replaceState) history.replaceState(null, "", targetHash);
        setTimeout(function () {
          document.querySelector(targetHash).scrollIntoView({ behavior: "smooth" });
        }, 40);
      } else {
        if (history.replaceState) history.replaceState(null, "", "#inicio");
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }
  }

  tabPersonal.onclick = function () { showView("personal", "#inicio"); };
  tabVoktria.onclick = function () { showView("voktria"); };
  if (tabMicroApps) tabMicroApps.onclick = function () { showView("callcenter"); };

  document.querySelectorAll("[data-open-view]").forEach(function (btn) {
    btn.onclick = function () {
      showView(btn.getAttribute("data-open-view"));
    };
  });

  document.getElementById("btnOpenCallCenterBanner").onclick = function () { showView("callcenter"); };
  const btnPrevMicro = document.getElementById("btnPreviewOpenMicroApps");
  if (btnPrevMicro) btnPrevMicro.onclick = function () { showView("callcenter"); };

  document.getElementById("btnBackToPersonalTop").onclick = function () { showView("personal", "#portafolio"); };
  document.getElementById("btnBackToPersonalBottom").onclick = function () { showView("personal", "#portafolio"); };
  document.getElementById("btnBackFromVoktriaTop").onclick = function () { showView("personal", "#portafolio"); };
  document.getElementById("btnHeroOpenVoktria").onclick = function () {
    toggleProjectsDrawer();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  document.getElementById("btnCardOpenVoktriaInline").onclick = function () { showView("voktria"); };
  document.getElementById("btnPreviewOpenVoktria").onclick = function () { showView("voktria"); };
  document.getElementById("btnReloadVoktriaFrame").onclick = function () {
    const fr = document.getElementById("voktriaEmbeddedIframe");
    if (fr) fr.src = VOKTRIA_URL + "?t=" + Date.now();
  };
  document.getElementById("brandHomeBtn").onclick = function (e) {
    closeProjectsDrawer();
    if (currentView !== "personal") {
      e.preventDefault();
      showView("personal", "#inicio");
    }
  };

  document.querySelectorAll("#mobilePersonalDock a, #personalDesktopNav a, #footerPersonalNav a").forEach(function (link) {
    link.addEventListener("click", function (e) {
      closeProjectsDrawer();
      const h = link.getAttribute("href");
      if (currentView !== "personal") {
        e.preventDefault();
        showView("personal", h);
      }
    });
  });

  /* ========================================================================
     3. CLIPBOARD & TOAST FEEDBACK
     ======================================================================== */
  let toastTimeout = null;
  function showToast(msg) {
    const bar = document.getElementById("toastBar");
    bar.textContent = msg;
    bar.classList.add("show");
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(function () { bar.classList.remove("show"); }, 2400);
  }

  function copyToClipboard(text, label) {
    const ta = document.createElement("textarea");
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

  document.getElementById("btnCopyEmailHero").onclick = function () {
    copyToClipboard(EMAIL, lang === "es" ? "Correo copiado: " + EMAIL : "Email copied: " + EMAIL);
  };
  document.getElementById("btnCopyEmailHub").onclick = function () {
    copyToClipboard(EMAIL, lang === "es" ? "Correo copiado: " + EMAIL : "Email copied: " + EMAIL);
  };
  document.getElementById("btnCopyCert").onclick = function () {
    copyToClipboard("FHL W57 T6K", lang === "es" ? "ID copiado: FHL W57 T6K" : "Credential ID copied: FHL W57 T6K");
  };

  /* ========================================================================
     4. THEME (OSCURO / CLARO) & SPANISH-FIRST BILINGUAL ENGINE (ES -> EN)
     ======================================================================== */
  const PRESETS = {
    web: {
      idx: 0,
      es: "Hola Iván, vi tu portafolio y me interesa cotizar o desarrollar una aplicación o herramienta web.",
      en: "Hi Iván, I checked out your portfolio and would like to discuss building a web application or custom tool."
    },
    media: {
      idx: 1,
      es: "Hola Iván, revisé tu trabajo en @osiris7998 y me interesa colaborar en contenido digital o estrategia de marketing.",
      en: "Hi Iván, I saw your digital media work at @osiris7998 and would like to collaborate on content or conversion marketing."
    },
    ai: {
      idx: 2,
      es: "Hola Iván, vi tu experiencia en evaluación técnica de IA (Productive Playhouse · Upwork) y automatización, y quiero platicar sobre un proyecto.",
      en: "Hi Iván, I saw your work in technical AI evaluation (Productive Playhouse · Upwork) and automation, and would like to discuss a project."
    }
  };

  const themeLabel = document.getElementById("themeLabel");
  function updateThemeLabel() {
    const cur = document.documentElement.getAttribute("data-theme") || "dark";
    if (lang === "es") {
      themeLabel.textContent = cur === "dark" ? "OSCURO" : "CLARO";
    } else {
      themeLabel.textContent = cur === "dark" ? "DARK" : "LIGHT";
    }
  }

  function applyTheme(t) {
    document.documentElement.setAttribute("data-theme", t);
    updateThemeLabel();
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute("content", t === "dark" ? "#0A0B0E" : "#F4F1EA");
    try { localStorage.setItem("ivan_theme_pref", t); } catch (_) {}
  }

  try {
    const savedT = localStorage.getItem("ivan_theme_pref");
    if (savedT === "light" || savedT === "dark") applyTheme(savedT);
  } catch (_) {}

  document.getElementById("btnThemeToggle").onclick = function () {
    const cur = document.documentElement.getAttribute("data-theme");
    applyTheme(cur === "dark" ? "light" : "dark");
  };

  /* ========================================================================
     5. MICRO-APPS ENGINE (100% SPANISH DEFAULT + AUTOMATIC SYNC WITH ES/EN)
     ======================================================================== */
  const CC_SCRIPTS = {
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
    const o = document.getElementById("ccOrder").value.trim() || "#HT-88412";
    const a = document.getElementById("ccAmount").value.trim() || "$74.90";
    const sc = document.getElementById("ccScenario").value;
    const noteKey = lang === "es" ? "policy_es" : "policy_en";
    document.getElementById("ccPolicyNote").textContent = CC_SCRIPTS[sc][noteKey];
    document.getElementById("ccScriptBox").textContent = CC_SCRIPTS[sc][ccScriptLang](o, a);
  }

  let selectedTk = 0;
  const TK_ITEMS = [
    { name: "Marcus", order: "#LS-4829", store: "Lone Star Outfitters" },
    { name: "Elena", order: "#LS-4791", store: "Lone Star Outfitters" }
  ];
  let currentAction = "replace";

  function renderZeroHoldSms() {
    const item = TK_ITEMS[selectedTk];
    let sms = "";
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
    document.getElementById("ccSmsOutput").textContent = sms;
  }

  function applyLang(nextLang, persist) {
    const prevLang = lang;
    lang = nextLang === "en" ? "en" : "es";
    ccScriptLang = lang;
    document.documentElement.lang = lang;
    document.title = lang === "es"
      ? "Iván Osiris | Aplicaciones Web, Sistemas con IA & Contenido Digital"
      : "Iván Osiris | Web Applications, AI Systems & Digital Content";

    document.querySelectorAll("[data-es][data-en]").forEach(function (el) {
      const val = el.getAttribute("data-" + lang);
      el.textContent = val;
      if (el.tagName === "OPTION" && !el.hasAttribute("data-keep-val")) {
        if (el.parentElement && el.parentElement.id === "cTopic") {
          el.value = val;
        }
      }
    });

    document.querySelectorAll("[data-ph-es][data-ph-en]").forEach(function (inp) {
      inp.setAttribute("placeholder", inp.getAttribute("data-ph-" + lang));
    });

    const msgBox = document.getElementById("cMessage");
    if (activePresetKey && PRESETS[activePresetKey] && msgBox.value === PRESETS[activePresetKey][prevLang]) {
      msgBox.value = PRESETS[activePresetKey][lang];
    }

    updateThemeLabel();
    renderCcConsole();
    renderZeroHoldSms();

    if (persist) {
      try { localStorage.setItem("ivan_lang_pref", lang); } catch (_) {}
    }
  }

  document.getElementById("btnLangToggle").onclick = function () {
    applyLang(lang === "es" ? "en" : "es", true);
  };

  /* ========================================================================
     6. PORTFOLIO FILTERS & MODALS (CERTIFICATE LIGHTBOX + VOKTRIA SPEC)
     ======================================================================== */
  document.querySelectorAll("[data-pfilter]").forEach(function (btn) {
    btn.onclick = function () {
      const f = btn.dataset.pfilter;
      document.querySelectorAll("[data-pfilter]").forEach(function (b) {
        b.classList.toggle("active", b === btn);
      });
      document.querySelectorAll(".p-card").forEach(function (card) {
        const cats = (card.dataset.pcat || "").split(/\s+/);
        card.classList.toggle("hidden-item", !(f === "all" || cats.indexOf(f) !== -1));
      });
    };
  });

  const lightbox = document.getElementById("certLightbox");
  document.querySelectorAll("[data-zoom-svg]").forEach(function (el) {
    el.onclick = function () {
      const id = el.dataset.zoomSvg;
      const svgNode = document.getElementById(id);
      if (svgNode) {
        document.getElementById("lightboxMount").innerHTML = svgNode.outerHTML;
        lightbox.classList.add("open");
      }
    };
  });
  document.getElementById("btnCloseLightbox").onclick = function () { lightbox.classList.remove("open"); };
  lightbox.onclick = function (e) { if (e.target === lightbox) lightbox.classList.remove("open"); };

  const voktriaArchModal = document.getElementById("voktriaArchModal");
  document.getElementById("btnOpenVoktriaArch").onclick = function () { voktriaArchModal.classList.add("open"); };
  document.getElementById("btnCloseVoktriaArch").onclick = function () { voktriaArchModal.classList.remove("open"); };
  document.getElementById("btnModalOpenVoktriaTab").onclick = function () {
    voktriaArchModal.classList.remove("open");
    showView("voktria");
  };
  voktriaArchModal.onclick = function (e) { if (e.target === voktriaArchModal) voktriaArchModal.classList.remove("open"); };

  /* ========================================================================
     7. DIRECT CONTACT FORM & MICRO-APPS HANDLERS
     ======================================================================== */
  document.querySelectorAll(".preset-btn").forEach(function (b) {
    b.onclick = function () {
      const key = b.dataset.preset;
      const p = PRESETS[key];
      if (!p) return;
      activePresetKey = key;
      document.getElementById("cTopic").selectedIndex = p.idx;
      document.getElementById("cMessage").value = p[lang];
      showToast(lang === "es" ? "Asunto cargado" : "Preset loaded");
    };
  });

  document.getElementById("personalContactForm").onsubmit = function (e) {
    e.preventDefault();
    const name = document.getElementById("cName").value.trim() || (lang === "es" ? "Contacto Web" : "Web Inquiry");
    const topic = document.getElementById("cTopic").value;
    const msg = document.getElementById("cMessage").value.trim();
    const text = (lang === "es" ? "Hola Iván, soy " : "Hi Iván, I'm ") + name + " (" + topic + "). " + msg;
    window.open("https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(text), "_blank", "noopener,noreferrer");
  };

  document.getElementById("btnSendMailForm").onclick = function () {
    const name = document.getElementById("cName").value.trim() || (lang === "es" ? "Contacto Web" : "Web Inquiry");
    const topic = document.getElementById("cTopic").value;
    const msg = document.getElementById("cMessage").value.trim() || (lang === "es" ? "Hola Iván, me gustaría platicar sobre un proyecto." : "Hi Iván, I'd like to discuss a project.");
    window.location.href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent(topic + " - " + name) + "&body=" + encodeURIComponent(msg);
  };

  document.getElementById("ccOrder").oninput = renderCcConsole;
  document.getElementById("ccAmount").oninput = renderCcConsole;
  document.getElementById("ccScenario").onchange = renderCcConsole;
  document.getElementById("btnCcToggleLang").onclick = function () {
    ccScriptLang = ccScriptLang === "en" ? "es" : "en";
    renderCcConsole();
  };
  document.getElementById("btnCcCopy").onclick = function () {
    copyToClipboard(
      document.getElementById("ccScriptBox").textContent,
      lang === "es" ? "Respuesta copiada al portapapeles" : "Response copied to clipboard"
    );
  };
  document.getElementById("btnCcSpeak").onclick = function () {
    if (!("speechSynthesis" in window)) {
      showToast(lang === "es" ? "Voz no disponible en este navegador" : "Voice unavailable in this browser");
      return;
    }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(document.getElementById("ccScriptBox").textContent);
    u.lang = ccScriptLang === "en" ? "en-US" : "es-MX";
    window.speechSynthesis.speak(u);
  };

  document.querySelectorAll(".ticket-card").forEach(function (card) {
    card.onclick = function () {
      selectedTk = Number(card.dataset.tk);
      document.querySelectorAll(".ticket-card").forEach(function (c) { c.classList.toggle("active", c === card); });
      currentAction = selectedTk === 1 ? "address" : "replace";
      renderZeroHoldSms();
    };
  });

  document.querySelectorAll(".tk-action").forEach(function (btn) {
    btn.onclick = function () {
      currentAction = btn.dataset.act;
      renderZeroHoldSms();
    };
  });

  document.getElementById("btnCopySmsOut").onclick = function () {
    copyToClipboard(
      document.getElementById("ccSmsOutput").textContent,
      lang === "es" ? "Mensaje SMS copiado" : "SMS message copied"
    );
  };

  function renderRoi() {
    const calls = Number(document.getElementById("rngRoiCalls").value);
    const missed = Number(document.getElementById("rngRoiMissed").value);
    const ticket = Number(document.getElementById("rngRoiTicket").value);
    document.getElementById("lblRoiCalls").textContent = calls;
    document.getElementById("lblRoiMissed").textContent = missed + "%";
    document.getElementById("lblRoiTicket").textContent = "$" + ticket + " USD";
    const monthlyRisk = Math.round(calls * 4.3 * (missed / 100) * 0.3 * ticket);
    document.getElementById("outRoiRisk").textContent = "$" + monthlyRisk.toLocaleString("en-US");
  }

  ["rngRoiCalls", "rngRoiMissed", "rngRoiTicket"].forEach(function (id) {
    document.getElementById(id).oninput = renderRoi;
  });

  /* ========================================================================
     8. ACTIVE SECTION OBSERVER & INITIAL BOOT (SPANISH DEFAULT)
     ======================================================================== */
  const secIds = ["inicio", "perfil", "portafolio", "trayectoria", "contacto"];
  if ("IntersectionObserver" in window) {
    const obs = new IntersectionObserver(function (entries) {
      if (currentView !== "personal") return;
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          document.querySelectorAll(".dock-link").forEach(function (a) {
            a.classList.toggle("active", a.dataset.dock === id);
          });
          document.querySelectorAll("#personalDesktopNav a").forEach(function (a) {
            a.classList.toggle("active", a.dataset.sec === id);
          });
        }
      });
    }, { rootMargin: "-20% 0px -60% 0px" });

    secIds.forEach(function (id) {
      const el = document.getElementById(id);
      if (el) obs.observe(el);
    });
  }

  // Boot strictly in Spanish by default; respect saved 'en' only if explicitly switched by user
  let initialLang = "es";
  try {
    const savedL = localStorage.getItem("ivan_lang_pref");
    if (savedL === "en" || savedL === "es") initialLang = savedL;
  } catch (_) {}
  applyLang(initialLang, false);
  renderRoi();

  function routeFromHash(h) {
    if (h === "#micro-apps" || h === "#proyecto-callcenter") {
      showView("callcenter");
    } else if (h === "#voktria" || h === "#aura") {
      showView("voktria");
    } else if (h && document.querySelector(h)) {
      if (currentView !== "personal") {
        showView("personal", h);
      } else {
        setTimeout(function () {
          document.querySelector(h).scrollIntoView({ behavior: "smooth" });
        }, 60);
      }
    }
  }
  routeFromHash(window.location.hash);
  window.addEventListener("hashchange", function () {
    routeFromHash(window.location.hash);
  });
})();
