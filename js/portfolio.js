(function () {
      "use strict";

      const EMAIL = "ivanolguin333@gmail.com";
      const WA_NUMBER = "525650208544";
      let lang = "es";
      let currentView = "personal";

      document.getElementById("yrSpan").textContent = new Date().getFullYear();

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
         2. THREE-VIEW ROUTER (01 PERSONAL | 02 CALL CENTER | 03 VOKTRIA CX-OS)
         ======================================================================== */
      const viewPersonal = document.getElementById("viewPersonal");
      const viewCallCenter = document.getElementById("viewCallCenter");
      const viewVoktria = document.getElementById("viewVoktria");
      const tabPersonal = document.getElementById("tabViewPersonal");
      const tabCallCenter = document.getElementById("tabViewCallCenter");
      const tabVoktria = document.getElementById("tabViewVoktria");
      const desktopNav = document.getElementById("personalDesktopNav");

      function showView(targetView, targetHash) {
        currentView = targetView;
        const isPersonal = targetView === "personal";
        const isCallCenter = targetView === "callcenter";
        const isVoktria = targetView === "voktria";

        viewPersonal.classList.toggle("active", isPersonal);
        viewCallCenter.classList.toggle("active", isCallCenter);
        viewVoktria.classList.toggle("active", isVoktria);

        tabPersonal.classList.toggle("active", isPersonal);
        tabCallCenter.classList.toggle("active", isCallCenter);
        tabVoktria.classList.toggle("active", isVoktria);
        desktopNav.style.visibility = isPersonal ? "visible" : "hidden";

        if (isCallCenter) {
          if (history.replaceState) history.replaceState(null, "", "#proyecto-callcenter");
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
      tabCallCenter.onclick = function () { showView("callcenter"); };
      tabVoktria.onclick = function () { showView("voktria"); };
      document.getElementById("btnOpenCallCenterBanner").onclick = function () { showView("callcenter"); };
      document.getElementById("btnBackToPersonalTop").onclick = function () { showView("personal", "#portafolio"); };
      document.getElementById("btnBackToPersonalBottom").onclick = function () { showView("personal", "#portafolio"); };
      document.getElementById("btnBackFromVoktriaTop").onclick = function () { showView("personal", "#portafolio"); };
      document.getElementById("btnHeroOpenVoktria").onclick = function () { showView("voktria"); };
      document.getElementById("btnCardOpenVoktriaInline").onclick = function () { showView("voktria"); };
      document.getElementById("btnPreviewOpenVoktria").onclick = function () { showView("voktria"); };
      document.getElementById("btnReloadVoktriaFrame").onclick = function () {
        const fr = document.getElementById("voktriaEmbeddedIframe");
        if (fr) fr.src = "./voktria.html?t=" + Date.now();
      };
      document.getElementById("brandHomeBtn").onclick = function (e) {
        if (currentView !== "personal") {
          e.preventDefault();
          showView("personal", "#inicio");
        }
      };

      // Ensure mobile dock & desktop nav switch back to Personal View if clicked from View 2
      document.querySelectorAll('#mobilePersonalDock a, #personalDesktopNav a').forEach(function (link) {
        link.addEventListener("click", function (e) {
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
        copyToClipboard("FHL W57 T6K", lang === "es" ? "ID copiado: FHL W57 T6K" : "Certificate ID copied: FHL W57 T6K");
      };

      /* ========================================================================
         4. THEME (DARK OBSIDIAN / PAPER EDITORIAL) & LIVE BILINGUAL (ES / EN)
         ======================================================================== */
      const themeLabel = document.getElementById("themeLabel");
      function applyTheme(t) {
        document.documentElement.setAttribute("data-theme", t);
        themeLabel.textContent = t === "dark" ? "DARK" : "PAPER";
        document.querySelector('meta[name="theme-color"]').setAttribute("content", t === "dark" ? "#0A0B0E" : "#F4F1EA");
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

      function applyLang(nextLang) {
        lang = nextLang;
        document.documentElement.lang = lang;
        document.querySelectorAll("[data-es][data-en]").forEach(function (el) {
          el.textContent = el.getAttribute("data-" + lang);
        });
        try { localStorage.setItem("ivan_lang_pref", lang); } catch (_) {}
      }

      document.getElementById("btnLangToggle").onclick = function () {
        applyLang(lang === "es" ? "en" : "es");
      };

      try {
        const savedL = localStorage.getItem("ivan_lang_pref");
        if (savedL === "en" || savedL === "es") applyLang(savedL);
      } catch (_) {}

      /* ========================================================================
         5. PORTFOLIO SUMMARY FILTERS & CERTIFICATE LIGHTBOX
         ======================================================================== */
      document.querySelectorAll("[data-pfilter]").forEach(function (btn) {
        btn.onclick = function () {
          const f = btn.dataset.pfilter;
          document.querySelectorAll("[data-pfilter]").forEach(function (b) {
            b.classList.toggle("active", b === btn);
          });
          document.querySelectorAll(".p-card").forEach(function (card) {
            card.classList.toggle("hidden-item", !(f === "all" || card.dataset.pcat === f));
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
      const voktriaArchModal = document.getElementById("voktriaArchModal");
      document.getElementById("btnOpenVoktriaArch").onclick = function () { voktriaArchModal.classList.add("open"); };
      document.getElementById("btnCloseVoktriaArch").onclick = function () { voktriaArchModal.classList.remove("open"); };
      document.getElementById("btnModalOpenVoktriaTab").onclick = function () {
        voktriaArchModal.classList.remove("open");
        showView("voktria");
      };
      voktriaArchModal.onclick = function (e) { if (e.target === voktriaArchModal) voktriaArchModal.classList.remove("open"); };
      lightbox.onclick = function (e) { if (e.target === lightbox) lightbox.classList.remove("open"); };

      /* ========================================================================
         6. PERSONAL CONTACT FORM PRESETS
         ======================================================================== */
      const PRESETS = {
        cx: {
          idx: 0,
          es: "Hola Iván, revisé tu página personal y experiencia en Customer Care Bilingüe. Me gustaría contactarte por una vacante.",
          en: "Hi Iván, I reviewed your personal summary and Bilingual CX track record. I would love to connect regarding an open role."
        },
        ai: {
          idx: 1,
          es: "Hola Iván, vi tu perfil como Evaluador de Modelos de IA en Productive Playhouse (Upwork) y quiero invitarte a un proyecto.",
          en: "Hi Iván, I saw your work as an AI Model Evaluator at Productive Playhouse (Upwork) and would like to invite you to a project."
        },
        web: {
          idx: 2,
          es: "Hola Iván, exploré tu portafolio y me interesa platicar contigo sobre una herramienta web o colaboración.",
          en: "Hi Iván, I explored your portfolio and would like to discuss a custom web tool or collaboration."
        }
      };

      document.querySelectorAll(".preset-btn").forEach(function (b) {
        b.onclick = function () {
          const p = PRESETS[b.dataset.preset];
          if (!p) return;
          document.getElementById("cTopic").selectedIndex = p.idx;
          document.getElementById("cMessage").value = p[lang];
          showToast(lang === "es" ? "Plantilla cargada" : "Preset loaded");
        };
      });

      document.getElementById("personalContactForm").onsubmit = function (e) {
        e.preventDefault();
        const name = document.getElementById("cName").value.trim() || "Contacto Web";
        const topic = document.getElementById("cTopic").value;
        const msg = document.getElementById("cMessage").value.trim();
        const text = "Hola Iván, soy " + name + " (" + topic + "). " + msg;
        window.open("https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(text), "_blank", "noopener,noreferrer");
      };

      document.getElementById("btnSendMailForm").onclick = function () {
        const name = document.getElementById("cName").value.trim() || "Contacto Web";
        const topic = document.getElementById("cTopic").value;
        const msg = document.getElementById("cMessage").value.trim() || "Hola Iván, me gustaría conversar contigo.";
        window.location.href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent(topic + " - " + name) + "&body=" + encodeURIComponent(msg);
      };

      /* ========================================================================
         7. VIEW 2 ENGINE: OFFLINE AGENT CONSOLE + ZERO-HOLD DESK + ROI
         ======================================================================== */
      let ccScriptLang = "en";
      const CC_SCRIPTS = {
        wismo: {
          policy: "POLICY: Verify Full Name + Order #/ZIP before sharing live carrier tracking.",
          en: function (o, a) {
            return "Thank you for verifying that! I checked order " + o + " (" + a + ") right now—it is moving in transit with the carrier and scheduled for delivery within 24 to 48 business hours. I just sent your live tracking link straight to your email.";
          },
          es: function (o, a) {
            return "¡Gracias por confirmar tus datos! Revisé la orden " + o + " (" + a + ") en este momento: avanza en tránsito con la paquetería con entrega estimada en 24 a 48 horas hábiles. Te acabo de enviar el enlace de rastreo en vivo a tu correo.";
          }
        },
        hold: {
          policy: "POLICY: Pending bank authorization holds drop automatically in 3–5 business days.",
          en: function (o, a) {
            return "I completely understand why seeing two entries for " + a + " on order " + o + " looks concerning. That second line is only a temporary bank authorization hold, not a final charge—your bank releases it automatically within 3 to 5 business days.";
          },
          es: function (o, a) {
            return "Entiendo totalmente tu duda al ver dos registros por " + a + " en la orden " + o + ". El movimiento pendiente es solo una retención temporal de pre-autorización bancaria, no un cobro doble; tu banco lo libera en 3 a 5 días hábiles.";
          }
        },
        pickup: {
          policy: "POLICY: Free In-Store Pickup orders are held for 7 calendar days; valid photo ID required.",
          en: function (o, a) {
            return "Good news! Your In-Store Pickup order " + o + " (" + a + ") is ready at the store counter. Please bring a valid government photo ID and your confirmation email within the next 7 days to pick it up.";
          },
          es: function (o, a) {
            return "¡Buenas noticias! Tu pedido " + o + " (" + a + ") ya está listo para recolección en tienda. Solo presenta una identificación oficial vigente y tu correo de confirmación dentro de los próximos 7 días.";
          }
        },
        returns: {
          policy: "POLICY: 30-day return window in original condition; refunds post in 5–7 business days.",
          en: function (o, a) {
            return "We can certainly help with order " + o + " (" + a + "). Since it is within our 30-day return window, I have generated your prepaid return label link—once scanned, your refund posts within 5 to 7 business days.";
          },
          es: function (o, a) {
            return "Con gusto te apoyo con la orden " + o + " (" + a + "). Al estar dentro de nuestra ventana de 30 días, ya generé tu guía de devolución; una vez recibida, el reembolso se refleja en 5 a 7 días hábiles.";
          }
        }
      };

      function renderCcConsole() {
        const o = document.getElementById("ccOrder").value.trim() || "#HT-88412";
        const a = document.getElementById("ccAmount").value.trim() || "$74.90";
        const sc = document.getElementById("ccScenario").value;
        document.getElementById("ccPolicyNote").textContent = CC_SCRIPTS[sc].policy;
        document.getElementById("ccScriptBox").textContent = CC_SCRIPTS[sc][ccScriptLang](o, a);
      }

      document.getElementById("ccOrder").oninput = renderCcConsole;
      document.getElementById("ccAmount").oninput = renderCcConsole;
      document.getElementById("ccScenario").onchange = renderCcConsole;
      document.getElementById("btnCcToggleLang").onclick = function () {
        ccScriptLang = ccScriptLang === "en" ? "es" : "en";
        renderCcConsole();
      };
      document.getElementById("btnCcCopy").onclick = function () {
        copyToClipboard(document.getElementById("ccScriptBox").textContent, "Script copiado al portapapeles");
      };
      document.getElementById("btnCcSpeak").onclick = function () {
        if (!("speechSynthesis" in window)) {
          showToast("TTS no disponible en este navegador");
          return;
        }
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(document.getElementById("ccScriptBox").textContent);
        u.lang = ccScriptLang === "en" ? "en-US" : "es-MX";
        window.speechSynthesis.speak(u);
      };

      // Zero-Hold Ticket Translator
      let selectedTk = 0;
      const TK_ITEMS = [
        { name: "Marcus", order: "#LS-4829", store: "Lone Star Outfitters" },
        { name: "Elena", order: "#LS-4791", store: "Lone Star Outfitters" }
      ];
      let currentAction = "replace";

      function renderZeroHoldSms() {
        const item = TK_ITEMS[selectedTk];
        let sms = "";
        if (currentAction === "replace") {
          sms = "Hi " + item.name + ", Supervisor Support at " + item.store + " here! We approved a free priority replacement for order " + item.order + "—no need to wait for a return scan. Your new tracking link will arrive via text shortly.";
        } else if (currentAction === "refund") {
          sms = "Hi " + item.name + ", " + item.store + " Care Desk confirming we issued a full refund to your original payment method for order " + item.order + ". Expect it reflected within 3–5 business days.";
        } else {
          sms = "Hi " + item.name + "! Confirming from " + item.store + " that we updated your apartment number to #14B on order " + item.order + " right before fulfillment. You're all set!";
        }
        document.getElementById("ccSmsOutput").textContent = sms;
      }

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
        copyToClipboard(document.getElementById("ccSmsOutput").textContent, "SMS en inglés nativo copiado");
      };

      // ROI Calculator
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
         8. ACTIVE SECTION OBSERVER & CLEAN INITIAL HASH HANDLING (#portafolio)
         ======================================================================== */
      const secIds = ["inicio", "perfil", "trayectoria", "certificados", "portafolio", "contacto"];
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

      renderCcConsole();
      renderZeroHoldSms();
      renderRoi();

      // Handle direct landing on #portafolio or #proyecto-callcenter
      const initHash = window.location.hash;
      if (initHash === "#proyecto-callcenter") {
        showView("callcenter");
      } else if (initHash === "#voktria") {
        showView("voktria");
      } else if (initHash && document.querySelector(initHash)) {
        setTimeout(function () {
          document.querySelector(initHash).scrollIntoView({ behavior: "smooth" });
        }, 80);
      }
    })();
