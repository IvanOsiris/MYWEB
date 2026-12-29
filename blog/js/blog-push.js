/* ==========================================================================
   OSIRIS DIGITAL — SISTEMA DE NOTIFICACIONES WEB PUSH DEL BLOG
   Tecnología: OneSignal Web Push SDK v16 (Custom Code + Alcance Aislado)
   - Service Worker aislado en /MYWEB/blog/push/onesignal/ (sin colisión con PWA raíz)
   - Invitación editorial en 2 pasos tras interacción real (cero popups al entrar)
   - Panel permanente de gestión de suscripción (activar, pausar optOut, reactivar optIn)
   ========================================================================== */
(function () {
  "use strict";
  if (window.__osirisBlogPushBooted) return;
  window.__osirisBlogPushBooted = true;

  var DISMISS_KEY = "osiris_blog_push_dismiss_until";
  var UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  var ONESIGNAL_CDN = "https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js";

  var cfg = window.OSIRIS_BLOG_PUSH_CONFIG || {};
  var eng = cfg.engagement || {};
  var MIN_TIME_MS = Number(eng.minTimeMs) || 18000;
  var MIN_SCROLL_RATIO = Number(eng.minScrollRatio) || 0.28;
  var FALLBACK_ACTIVE_MS = Number(eng.fallbackActiveMs) || 38000;
  var COOLDOWN_DAYS = Number(eng.dismissCooldownDays) || 14;

  var sdkInstance = null;
  var sdkReady = false;
  var previewMode = false;
  var softPromptShown = false;
  var ui = null;

  function resolvePaths() {
    var pathname = window.location.pathname || "/";
    var idx = pathname.indexOf("/blog/");
    var blogBasePath = idx !== -1 ? pathname.slice(0, idx) + "/blog/" : "/MYWEB/blog/";
    var swScope = blogBasePath + "push/onesignal/";
    var swPath = swScope.replace(/^\/+/, "") + "OneSignalSDKWorker.js";
    return {
      blogBasePath: blogBasePath,
      swScope: swScope,
      swPath: swPath,
      swFullUrl: window.location.origin + swScope + "OneSignalSDKWorker.js",
      manifestPath: blogBasePath + "manifest.webmanifest"
    };
  }

  var paths = resolvePaths();

  function isValidAppId(val) { return UUID_RE.test(String(val || "").trim()); }
  function isLocalhost() {
    var h = window.location.hostname;
    return h === "localhost" || h === "127.0.0.1" || h === "[::1]";
  }
  function isIosDevice() {
    var ua = navigator.userAgent || "";
    return /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  }
  function isStandalonePwa() {
    return Boolean((window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) || window.navigator.standalone === true);
  }

  function ensureBlogManifest() {
    if (document.querySelector('link[rel="manifest"]')) return;
    var link = document.createElement("link");
    link.rel = "manifest";
    link.href = paths.manifestPath;
    document.head.appendChild(link);
  }

  function isInCooldown() {
    try {
      var raw = localStorage.getItem(DISMISS_KEY);
      if (!raw) return false;
      if (Date.now() < Number(raw)) return true;
      localStorage.removeItem(DISMISS_KEY);
    } catch (_) {}
    return false;
  }
  function saveCooldown(days) {
    try { localStorage.setItem(DISMISS_KEY, String(Date.now() + (days || COOLDOWN_DAYS) * 86400000)); } catch (_) {}
  }
  function clearCooldown() {
    try { localStorage.removeItem(DISMISS_KEY); } catch (_) {}
  }

  function getSubscriptionState() {
    if (previewMode && !sdkReady) {
      return { status: "unsubscribed", supported: true, permission: "default", optedIn: false, subscriptionId: null, iosNeedsHomeScreen: false };
    }
    var nativePerm = (typeof Notification !== "undefined" && Notification.permission) || "default";
    var iosNeedsHome = isIosDevice() && !isStandalonePwa();

    if (!sdkReady || !sdkInstance) {
      return { status: "loading", supported: typeof Notification !== "undefined" && "serviceWorker" in navigator, permission: nativePerm, optedIn: false, subscriptionId: null, iosNeedsHomeScreen: iosNeedsHome };
    }
    var supported = false;
    try { supported = Boolean(sdkInstance.Notifications.isPushSupported()); } catch (_) {}
    if (!supported) {
      return { status: "unsupported", supported: false, permission: nativePerm, optedIn: false, subscriptionId: null, iosNeedsHomeScreen: iosNeedsHome };
    }
    if (nativePerm === "denied") {
      return { status: "denied", supported: true, permission: "denied", optedIn: false, subscriptionId: sdkInstance.User.PushSubscription.id || null, iosNeedsHomeScreen: false };
    }
    var hasPerm = Boolean(sdkInstance.Notifications.permission) || nativePerm === "granted";
    var optedIn = Boolean(sdkInstance.User.PushSubscription.optedIn);
    var subId = sdkInstance.User.PushSubscription.id || null;

    if (hasPerm && optedIn) return { status: "subscribed", supported: true, permission: "granted", optedIn: true, subscriptionId: subId, iosNeedsHomeScreen: false };
    if (hasPerm && !optedIn) return { status: "paused", supported: true, permission: "granted", optedIn: false, subscriptionId: subId, iosNeedsHomeScreen: false };
    return { status: "unsubscribed", supported: true, permission: nativePerm, optedIn: false, subscriptionId: subId, iosNeedsHomeScreen: false };
  }

  function bellSvg() {
    return '<svg class="osiris-push-bell-icon" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>';
  }

  function buildUi() {
    if (ui) return ui;
    var root = document.createElement("aside");
    root.id = "osirisPushRoot";
    root.className = "osiris-push-root";
    root.setAttribute("aria-label", "Notificaciones de nuevos artículos");
    root.innerHTML =
      '<div id="osirisPushInvite" class="osiris-push-card" role="dialog" aria-modal="false" aria-labelledby="osirisPushInviteTitle" hidden>' +
        '<div class="osiris-push-card-head">' +
          '<span class="osiris-push-kicker"><span class="osiris-push-dot" aria-hidden="true"></span>ALERTAS EDITORIALES · CERO SPAM</span>' +
          '<button type="button" id="osirisPushInviteClose" class="osiris-push-close" aria-label="Cerrar invitación">✕</button>' +
        '</div>' +
        '<h2 id="osirisPushInviteTitle" class="osiris-push-title">¿Recibir aviso cuando publiquemos un nuevo artículo?</h2>' +
        '<p class="osiris-push-desc">Solo enviamos una notificación directa al publicar nuevas guías sobre IA, automatización y software. Puedes pausarla con un clic cuando quieras.</p>' +
        '<div class="osiris-push-actions">' +
          '<button type="button" id="osirisPushAcceptBtn" class="b-btn b-btn-primary osiris-push-btn-main">' + bellSvg() + '<span>Activar avisos</span></button>' +
          '<button type="button" id="osirisPushDeclineBtn" class="b-btn osiris-push-btn-ghost">Ahora no</button>' +
        '</div>' +
      '</div>' +
      '<div id="osirisPushPanel" class="osiris-push-card osiris-push-panel" role="dialog" aria-modal="false" aria-labelledby="osirisPushPanelTitle" hidden>' +
        '<div class="osiris-push-card-head">' +
          '<span class="osiris-push-kicker">OSIRIS DIGITAL // GESTIÓN PUSH</span>' +
          '<button type="button" id="osirisPushPanelClose" class="osiris-push-close" aria-label="Cerrar panel de notificaciones">✕</button>' +
        '</div>' +
        '<h2 id="osirisPushPanelTitle" class="osiris-push-title">Notificaciones del Blog</h2>' +
        '<div id="osirisPushStatusBadge" class="osiris-push-status-badge" data-state="unsubscribed">' +
          '<span class="osiris-push-status-dot" aria-hidden="true"></span>' +
          '<span id="osirisPushStatusText">Alertas desactivadas</span>' +
        '</div>' +
        '<p id="osirisPushPanelMsg" class="osiris-push-desc">Activa las alertas del navegador para enterarte al instante cuando publiquemos nuevos artículos técnicos y casos prácticos.</p>' +
        '<p id="osirisPushSubMeta" class="osiris-push-meta mono" hidden></p>' +
        '<div class="osiris-push-actions">' +
          '<button type="button" id="osirisPushActionBtn" class="b-btn b-btn-primary osiris-push-btn-main">Suscribirme a nuevos artículos</button>' +
        '</div>' +
      '</div>' +
      '<button type="button" id="osirisPushLauncher" class="osiris-push-launcher" aria-expanded="false" aria-controls="osirisPushPanel" aria-label="Gestionar notificaciones de nuevos artículos">' +
        bellSvg() +
        '<span id="osirisPushLauncherLabel" class="osiris-push-launcher-label">Alertas</span>' +
        '<span id="osirisPushLauncherDot" class="osiris-push-launcher-dot" aria-hidden="true"></span>' +
      '</button>';

    document.body.appendChild(root);
    ui = {
      root: root,
      invite: document.getElementById("osirisPushInvite"),
      inviteClose: document.getElementById("osirisPushInviteClose"),
      acceptBtn: document.getElementById("osirisPushAcceptBtn"),
      declineBtn: document.getElementById("osirisPushDeclineBtn"),
      panel: document.getElementById("osirisPushPanel"),
      panelClose: document.getElementById("osirisPushPanelClose"),
      statusBadge: document.getElementById("osirisPushStatusBadge"),
      statusText: document.getElementById("osirisPushStatusText"),
      panelMsg: document.getElementById("osirisPushPanelMsg"),
      subMeta: document.getElementById("osirisPushSubMeta"),
      actionBtn: document.getElementById("osirisPushActionBtn"),
      launcher: document.getElementById("osirisPushLauncher"),
      launcherLabel: document.getElementById("osirisPushLauncherLabel")
    };
    bindEvents();
    injectNavTriggers();
    syncUi();
    return ui;
  }

  function injectNavTriggers() {
    var footerLists = document.querySelectorAll(".blog-footer .footer-links");
    if (footerLists.length > 0 && !document.getElementById("osirisFooterPushLink")) {
      var li = document.createElement("li");
      var btn = document.createElement("button");
      btn.type = "button";
      btn.id = "osirisFooterPushLink";
      btn.className = "osiris-footer-push-btn";
      btn.textContent = "Gestionar alertas Web Push";
      btn.addEventListener("click", openPanel);
      li.appendChild(btn);
      footerLists[0].appendChild(li);
    }
    var drawerNav = document.querySelector("#blogMobileDrawer nav");
    if (drawerNav && !document.getElementById("osirisDrawerPushBtn")) {
      var dBtn = document.createElement("button");
      dBtn.type = "button";
      dBtn.id = "osirisDrawerPushBtn";
      dBtn.className = "osiris-drawer-push-btn";
      dBtn.textContent = "Alertas de nuevos artículos";
      dBtn.addEventListener("click", function () {
        var drawer = document.getElementById("blogMobileDrawer");
        var menuBtn = document.getElementById("blogMobileMenuBtn");
        if (drawer) drawer.classList.remove("open");
        if (menuBtn) menuBtn.setAttribute("aria-expanded", "false");
        openPanel();
      });
      drawerNav.appendChild(dBtn);
    }
  }

  async function handleSubscribe(btn) {
    if (previewMode && !sdkReady) {
      window.alert("Vista previa activa: configura tu `appId` real de OneSignal en blog/js/blog-push-config.js para activar el permiso nativo.");
      return;
    }
    if (!sdkReady || !sdkInstance) return;
    var prev = btn ? btn.textContent : "";
    if (btn) { btn.disabled = true; btn.textContent = "Confirmando en navegador..."; }
    try {
      var st = getSubscriptionState();
      if (st.status === "paused") {
        await sdkInstance.User.PushSubscription.optIn();
      } else {
        await sdkInstance.Notifications.requestPermission();
        var granted = Boolean(sdkInstance.Notifications.permission) || (typeof Notification !== "undefined" && Notification.permission === "granted");
        if (granted && !sdkInstance.User.PushSubscription.optedIn) {
          await sdkInstance.User.PushSubscription.optIn();
        }
      }
      if (sdkInstance.User.PushSubscription.optedIn) {
        clearCooldown();
        try { sdkInstance.User.addTags({ channel_source: "osiris_blog", site_section: "blog" }); } catch (_) {}
        hideInvite();
        openPanel();
      }
    } catch (err) {
      console.warn("[OSIRIS Push] Permiso no completado:", err);
    } finally {
      if (btn) { btn.disabled = false; if (prev) btn.textContent = prev; }
      syncUi();
    }
  }

  async function handleOptOut(btn) {
    if (!sdkReady || !sdkInstance) return;
    if (btn) btn.disabled = true;
    try { await sdkInstance.User.PushSubscription.optOut(); } catch (err) { console.warn("[OSIRIS Push] Error optOut:", err); }
    finally { if (btn) btn.disabled = false; syncUi(); }
  }

  function showInvite() {
    buildUi();
    if (getSubscriptionState().status !== "unsubscribed" || !ui.panel.hidden) return;
    ui.invite.hidden = false;
    ui.launcher.classList.add("is-hidden");
    softPromptShown = true;
  }
  function hideInvite() {
    if (!ui) return;
    ui.invite.hidden = true;
    ui.launcher.classList.remove("is-hidden");
  }
  function openPanel() {
    buildUi();
    hideInvite();
    syncUi();
    ui.panel.hidden = false;
    ui.launcher.setAttribute("aria-expanded", "true");
  }
  function closePanel() {
    if (!ui) return;
    ui.panel.hidden = true;
    ui.launcher.setAttribute("aria-expanded", "false");
  }

  function bindEvents() {
    ui.acceptBtn.addEventListener("click", function () { handleSubscribe(ui.acceptBtn); });
    function dismiss() { saveCooldown(COOLDOWN_DAYS); hideInvite(); }
    ui.declineBtn.addEventListener("click", dismiss);
    ui.inviteClose.addEventListener("click", dismiss);
    ui.launcher.addEventListener("click", function () { if (ui.panel.hidden) openPanel(); else closePanel(); });
    ui.panelClose.addEventListener("click", closePanel);
    ui.actionBtn.addEventListener("click", function () {
      var st = getSubscriptionState();
      if (st.status === "subscribed") handleOptOut(ui.actionBtn);
      else if (st.status === "unsubscribed" || st.status === "paused") handleSubscribe(ui.actionBtn);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && ui) {
        if (!ui.panel.hidden) closePanel();
        else if (!ui.invite.hidden) hideInvite();
      }
    });
    document.addEventListener("click", function (e) {
      if (!ui || ui.panel.hidden) return;
      if (!ui.root.contains(e.target) && e.target.id !== "osirisFooterPushLink" && e.target.id !== "osirisDrawerPushBtn") closePanel();
    });
  }

  function syncUi() {
    if (!ui) return;
    var st = getSubscriptionState();
    ui.statusBadge.setAttribute("data-state", st.status);
    ui.launcher.setAttribute("data-state", st.status);
    ui.actionBtn.hidden = false;
    ui.actionBtn.disabled = false;
    ui.actionBtn.classList.add("b-btn-primary");
    ui.subMeta.hidden = true;

    if (st.status === "subscribed") {
      ui.launcherLabel.textContent = "Suscrito";
      ui.statusText.textContent = "Suscripción activa";
      ui.panelMsg.textContent = "Recibirás un aviso directo en este dispositivo cuando publiquemos un nuevo artículo en el blog de OSIRIS DIGITAL.";
      if (st.subscriptionId) { ui.subMeta.textContent = "ID Suscripción: " + st.subscriptionId.slice(0, 8) + "…"; ui.subMeta.hidden = false; }
      ui.actionBtn.textContent = "Pausar notificaciones";
      ui.actionBtn.classList.remove("b-btn-primary");
      if (!ui.invite.hidden) hideInvite();
      return;
    }
    if (st.status === "paused") {
      ui.launcherLabel.textContent = "En pausa";
      ui.statusText.textContent = "Notificaciones en pausa";
      ui.panelMsg.textContent = "Pausaste las alertas del blog en este navegador. Puedes reactivarlas con un clic sin volver a configurar permisos.";
      ui.actionBtn.textContent = "Reactivar notificaciones";
      return;
    }
    if (st.status === "denied") {
      ui.launcherLabel.textContent = "Alertas";
      ui.statusText.textContent = "Bloqueadas en el navegador";
      ui.panelMsg.textContent = "El permiso de notificaciones está bloqueado en este navegador. Haz clic en el icono de candado o ajustes junto a la barra de direcciones, cambia Notificaciones a Permitir y recarga la página.";
      ui.actionBtn.hidden = true;
      if (!ui.invite.hidden) hideInvite();
      return;
    }
    if (st.status === "unsupported") {
      ui.launcherLabel.textContent = "Alertas";
      ui.statusText.textContent = st.iosNeedsHomeScreen ? "Requiere pantalla de inicio (iOS)" : "No disponible en este modo";
      ui.panelMsg.textContent = st.iosNeedsHomeScreen
        ? "En iPhone y iPad (iOS 16.4+), pulsa Compartir en Safari y selecciona «Agregar a pantalla de inicio» para activar notificaciones Web Push."
        : "Este navegador o ventana privada no admite notificaciones Web Push. Ábrelo en una ventana normal de Chrome, Edge, Firefox o Safari.";
      ui.actionBtn.hidden = true;
      if (!ui.invite.hidden) hideInvite();
      return;
    }
    if (st.status === "loading") {
      ui.launcherLabel.textContent = "Alertas";
      ui.statusText.textContent = "Verificando estado...";
      ui.panelMsg.textContent = "Conectando con el servicio de notificaciones del navegador.";
      ui.actionBtn.disabled = true;
      ui.actionBtn.textContent = "Cargando...";
      return;
    }
    ui.launcherLabel.textContent = "Alertas";
    ui.statusText.textContent = "Alertas desactivadas";
    ui.panelMsg.textContent = "Recibe un aviso directo al artículo cada vez que publiquemos nuevas guías sobre IA, automatización y desarrollo digital.";
    ui.actionBtn.textContent = "Suscribirme a nuevos artículos";
  }

  function armEngagementObserver() {
    if (softPromptShown || isInCooldown() || getSubscriptionState().status !== "unsubscribed") return;
    var start = Date.now(), maxScroll = 0, interacted = false, timer = null;
    function evalTrigger() {
      if (softPromptShown || isInCooldown() || getSubscriptionState().status !== "unsubscribed") { cleanup(); return; }
      var elapsed = Date.now() - start;
      if ((interacted && elapsed >= MIN_TIME_MS && maxScroll >= MIN_SCROLL_RATIO) || (interacted && elapsed >= FALLBACK_ACTIVE_MS)) {
        cleanup();
        showInvite();
      }
    }
    function onScroll() {
      interacted = true;
      var doc = document.documentElement;
      var r = Math.min(1, Math.max(0, (window.pageYOffset || doc.scrollTop || 0) / Math.max(1, doc.scrollHeight - window.innerHeight)));
      if (r > maxScroll) maxScroll = r;
      evalTrigger();
    }
    function onInteract() { interacted = true; evalTrigger(); }
    function cleanup() {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointerdown", onInteract);
      window.removeEventListener("keydown", onInteract);
      if (timer) clearInterval(timer);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointerdown", onInteract, { passive: true });
    window.addEventListener("keydown", onInteract, { passive: true });
    timer = setInterval(evalTrigger, 3000);
  }

  function loadOneSignalSdk() {
    ensureBlogManifest();
    var forcePreview = false;
    try { forcePreview = new URLSearchParams(window.location.search).get("push_preview") === "1"; } catch (_) {}

    if (!isValidAppId(cfg.appId)) {
      if (forcePreview) { previewMode = true; buildUi(); showInvite(); }
      else console.info("[OSIRIS Push] Módulo listo. Configura `appId` (UUID de OneSignal) en blog/js/blog-push-config.js para activar suscripciones.");
      return;
    }

    window.OneSignalDeferred = window.OneSignalDeferred || [];
    window.OneSignalDeferred.push(async function (OneSignal) {
      try {
        await OneSignal.init({
          appId: String(cfg.appId).trim(),
          path: "/",
          serviceWorkerOverrideForTypical: true,
          serviceWorkerPath: paths.swPath,
          serviceWorkerParam: { scope: paths.swScope },
          allowLocalhostAsSecureOrigin: isLocalhost() && Boolean(cfg.allowLocalhostAsSecureOrigin),
          autoResubscribe: true,
          notifyButton: { enable: false },
          notificationClickHandlerMatch: "exact",
          notificationClickHandlerAction: "navigate",
          welcomeNotification: cfg.welcomeNotification || {
            disable: false,
            title: "OSIRIS DIGITAL // BLOG",
            message: "Suscripción activa. Te avisaremos cuando publiquemos un nuevo artículo.",
            url: cfg.blogDefaultUrl || (window.location.origin + paths.blogBasePath)
          }
        });
        sdkInstance = OneSignal;
        sdkReady = true;
        try {
          OneSignal.Notifications.setDefaultUrl(cfg.blogDefaultUrl || (window.location.origin + paths.blogBasePath));
          OneSignal.Notifications.setDefaultTitle("OSIRIS DIGITAL // BLOG");
          OneSignal.User.setLanguage("es");
        } catch (_) {}
        buildUi();
        syncUi();
        OneSignal.User.PushSubscription.addEventListener("change", syncUi);
        OneSignal.Notifications.addEventListener("permissionChange", syncUi);
        if (forcePreview) showInvite(); else armEngagementObserver();
      } catch (err) {
        console.error("[OSIRIS Push] Error OneSignal.init:", err);
      }
    });

    if (!document.querySelector('script[src*="OneSignalSDK.page.js"]')) {
      var s = document.createElement("script");
      s.src = ONESIGNAL_CDN;
      s.defer = true;
      s.async = true;
      document.head.appendChild(s);
    }
  }

  async function diagnose() {
    var rep = {
      origin: window.location.origin,
      secureContext: Boolean(window.isSecureContext),
      blogBasePath: paths.blogBasePath,
      expectedWorkerUrl: paths.swFullUrl,
      expectedWorkerScope: paths.swScope,
      appIdConfigured: isValidAppId(cfg.appId),
      sdkReady: sdkReady,
      workerHttpOk: false,
      workerContentType: null,
      blogPushWorkerRegistered: false,
      otherWorkersIntact: [],
      subscriptionState: getSubscriptionState()
    };
    try {
      var res = await fetch(paths.swFullUrl, { cache: "no-store" });
      rep.workerHttpOk = res.ok;
      rep.workerContentType = res.headers.get("content-type");
    } catch (e) { rep.workerFetchError = String(e); }
    if ("serviceWorker" in navigator && navigator.serviceWorker.getRegistrations) {
      try {
        var regs = await navigator.serviceWorker.getRegistrations();
        regs.forEach(function (reg) {
          var sp = reg.scope.replace(window.location.origin, "");
          if (sp === paths.swScope) rep.blogPushWorkerRegistered = Boolean(reg.active || reg.installing || reg.waiting);
          else rep.otherWorkersIntact.push(sp);
        });
      } catch (_) {}
    }
    console.table({
      "HTTPS / Contexto Seguro": rep.secureContext,
      "App ID UUID Configurado": rep.appIdConfigured,
      "OneSignal SDK v16 Listo": rep.sdkReady,
      "Worker HTTP 200 Accesible": rep.workerHttpOk,
      "MIME Type del Worker": rep.workerContentType || "(sin verificar)",
      "SW Registrado en Scope Aislado": rep.blogPushWorkerRegistered,
      "Scope Aislado": rep.expectedWorkerScope,
      "Estado Suscripción": rep.subscriptionState.status,
      "Subscription ID": rep.subscriptionState.subscriptionId || "(ninguno)"
    });
    return rep;
  }

  window.OsirisBlogPush = {
    diagnose: diagnose,
    openManager: function () { if (!isValidAppId(cfg.appId)) previewMode = true; openPanel(); },
    previewUI: function () { previewMode = true; buildUi(); showInvite(); },
    getPaths: function () { return paths; },
    getState: getSubscriptionState
  };

  function scheduleBoot() {
    if ("requestIdleCallback" in window) window.requestIdleCallback(loadOneSignalSdk, { timeout: 2500 });
    else setTimeout(loadOneSignalSdk, 600);
  }
  if (document.readyState === "complete") scheduleBoot();
  else window.addEventListener("load", scheduleBoot, { once: true });
})();
