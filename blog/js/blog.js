/* ==========================================================================
   OSIRIS DIGITAL — MOTOR EDITORIAL DEL BLOG (blog/js/blog.js)
   - Cero dependencias externas · Carga ultrarrápida en Android / iOS / Desktop
   - Buscador instantáneo insensible a acentos (título, descripción, etiquetas)
   - Filtros reales por las 7 categorías + sincronización con parámetros URL
   - Renderizado automático de portada, destacado y artículos relacionados
   - Tema oscuro/claro sincronizado, progreso de lectura y copia de código
   ========================================================================== */
(function () {
  "use strict";

  var THEME_KEY = "ivan_theme_pref";
  var articles = Array.isArray(window.OSIRIS_BLOG_ARTICLES) ? window.OSIRIS_BLOG_ARTICLES : [];
  var categories = Array.isArray(window.OSIRIS_BLOG_CATEGORIES) ? window.OSIRIS_BLOG_CATEGORIES : [];

  function normalizeText(str) {
    return String(str || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /* 1. TEMA OSCURO / CLARO SINCRONIZADO CON EL PORTAFOLIO */
  function initTheme() {
    var saved = "dark";
    try {
      var stored = localStorage.getItem(THEME_KEY);
      if (stored === "light" || stored === "dark") saved = stored;
    } catch (_) {}

    function applyTheme(theme) {
      document.documentElement.setAttribute("data-theme", theme);
      var lbl = document.getElementById("blogThemeLabel");
      if (lbl) lbl.textContent = theme === "dark" ? "OSCURO" : "CLARO";
      var metaTheme = document.querySelector('meta[name="theme-color"]');
      if (metaTheme) metaTheme.setAttribute("content", theme === "dark" ? "#0A0B0E" : "#F7F6F2");
    }

    applyTheme(saved);

    var btn = document.getElementById("blogThemeToggle");
    if (btn) {
      btn.addEventListener("click", function () {
        var cur = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
        var next = cur === "dark" ? "light" : "dark";
        try { localStorage.setItem(THEME_KEY, next); } catch (_) {}
        applyTheme(next);
      });
    }
  }

  /* 2. MENÚ MÓVIL ACCESIBLE */
  function initMobileMenu() {
    var btn = document.getElementById("blogMobileMenuBtn");
    var drawer = document.getElementById("blogMobileDrawer");
    if (!btn || !drawer) return;

    function closeMenu() {
      drawer.classList.remove("open");
      btn.setAttribute("aria-expanded", "false");
    }

    btn.addEventListener("click", function () {
      var isOpen = drawer.classList.toggle("open");
      btn.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });

    drawer.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeMenu();
    });
  }

  /* 3. PORTADA DEL BLOG: DESTACADO, FILTROS Y BUSCADOR EN TIEMPO REAL */
  function initBlogHome() {
    var gridEl = document.getElementById("articlesGrid");
    var featuredMount = document.getElementById("featuredArticleMount");
    var catBar = document.getElementById("categoriesFilterBar");
    var searchInput = document.getElementById("blogSearchInput");
    var clearBtn = document.getElementById("blogSearchClear");
    var counterEl = document.getElementById("resultsCounter");

    if (!gridEl || !articles.length) return;

    var activeCategory = "Todos";
    var searchQuery = "";

    // Leer parámetros opcionales ?categoria=...&q=...
    try {
      var params = new URLSearchParams(window.location.search);
      var urlCat = params.get("categoria");
      var urlQ = params.get("q");
      if (urlCat && categories.indexOf(urlCat) !== -1) {
        activeCategory = urlCat;
      }
      if (urlQ) {
        searchQuery = urlQ.trim();
        if (searchInput) searchInput.value = searchQuery;
      }
    } catch (_) {}

    // Renderizar artículo destacado en Hero
    if (featuredMount) {
      var feat = articles.find(function (a) { return a.featured; }) || articles[0];
      if (feat) {
        featuredMount.innerHTML =
          '<article class="featured-card">' +
            '<a href="./' + escapeHtml(feat.url) + '" class="featured-media" aria-label="Leer ' + escapeHtml(feat.title) + '">' +
              '<img src="./' + escapeHtml(feat.coverImage) + '" alt="' + escapeHtml(feat.coverAlt || feat.title) + '" width="800" height="450" />' +
            '</a>' +
            '<div class="featured-body">' +
              '<div>' +
                '<div class="featured-meta-top">' +
                  '<span class="featured-label">★ Artículo Destacado</span>' +
                  '<span class="cat-badge" data-cat="' + escapeHtml(feat.primaryCategory) + '">' + escapeHtml(feat.primaryCategory) + '</span>' +
                '</div>' +
                '<h2 class="featured-title"><a href="./' + escapeHtml(feat.url) + '">' + escapeHtml(feat.title) + '</a></h2>' +
                '<p class="featured-desc">' + escapeHtml(feat.description) + '</p>' +
              '</div>' +
              '<div>' +
                '<div class="article-meta-row" style="margin-bottom:14px;">' +
                  '<span>Por ' + escapeHtml(feat.author) + ' · ' + escapeHtml(feat.brand) + '</span>' +
                  '<span>•</span>' +
                  '<time datetime="' + escapeHtml(feat.dateISO) + '">' + escapeHtml(feat.dateDisplay) + '</time>' +
                  '<span>•</span>' +
                  '<span>' + escapeHtml(feat.readTime) + '</span>' +
                '</div>' +
                '<a href="./' + escapeHtml(feat.url) + '" class="b-btn b-btn-primary">Leer artículo destacado →</a>' +
              '</div>' +
            '</div>' +
          '</article>';
      }
    }

    function countForCategory(catName) {
      if (catName === "Todos") return articles.length;
      return articles.filter(function (a) {
        var list = Array.isArray(a.categories) ? a.categories : [a.primaryCategory];
        return list.indexOf(catName) !== -1;
      }).length;
    }

    function renderCategoryButtons() {
      if (!catBar) return;
      var allCats = ["Todos"].concat(categories);
      catBar.innerHTML = allCats.map(function (cat) {
        var isAct = cat === activeCategory;
        var cnt = countForCategory(cat);
        return (
          '<button type="button" class="cat-filter-btn' + (isAct ? ' active' : '') + '" ' +
          'data-category="' + escapeHtml(cat) + '" aria-pressed="' + (isAct ? 'true' : 'false') + '">' +
            '<span>' + escapeHtml(cat) + '</span>' +
            '<span class="cat-count">(' + cnt + ')</span>' +
          '</button>'
        );
      }).join("");

      catBar.querySelectorAll(".cat-filter-btn").forEach(function (btn) {
        btn.addEventListener("click", function () {
          activeCategory = btn.getAttribute("data-category") || "Todos";
          renderCategoryButtons();
          renderArticles();
        });
      });
    }

    function matchesArticle(art) {
      if (activeCategory !== "Todos") {
        var artCats = Array.isArray(art.categories) ? art.categories : [art.primaryCategory];
        if (artCats.indexOf(activeCategory) === -1) return false;
      }
      if (!searchQuery) return true;
      var qNorm = normalizeText(searchQuery);
      var haystack = normalizeText(
        [
          art.title,
          art.subtitle,
          art.description,
          art.primaryCategory,
          (art.categories || []).join(" "),
          (art.tags || []).join(" ")
        ].join(" ")
      );
      return qNorm.split(/\s+/).every(function (term) {
        return !term || haystack.indexOf(term) !== -1;
      });
    }

    function renderArticles() {
      var filtered = articles.filter(matchesArticle);

      if (clearBtn) {
        clearBtn.classList.toggle("visible", Boolean(searchQuery));
      }

      if (counterEl) {
        counterEl.textContent =
          "Mostrando " + filtered.length + " de " + articles.length + " artículos" +
          (activeCategory !== "Todos" ? " en " + activeCategory : "");
      }

      if (!filtered.length) {
        gridEl.innerHTML =
          '<div class="empty-search-state">' +
            '<p style="font-weight:800; font-size:1.05rem; margin-bottom:6px;">No encontramos artículos con ese criterio</p>' +
            '<p style="color:var(--b-ink-muted); font-size:0.9rem; margin-bottom:16px;">Prueba con otra palabra clave (por ejemplo: IA, automatización, CRM, subtítulos o conversión) o restablece los filtros.</p>' +
            '<button type="button" id="btnResetBlogFilters" class="b-btn b-btn-primary">Ver todos los artículos</button>' +
          '</div>';
        var resetBtn = document.getElementById("btnResetBlogFilters");
        if (resetBtn) {
          resetBtn.addEventListener("click", function () {
            activeCategory = "Todos";
            searchQuery = "";
            if (searchInput) searchInput.value = "";
            renderCategoryButtons();
            renderArticles();
          });
        }
        return;
      }

      gridEl.innerHTML = filtered.map(function (art) {
        var tagsHtml = (art.tags || []).slice(0, 3).map(function (t) {
          return '<span class="tag-chip">#' + escapeHtml(t) + '</span>';
        }).join("");

        return (
          '<article class="article-card">' +
            '<a href="./' + escapeHtml(art.url) + '" class="card-cover-link" aria-label="Leer ' + escapeHtml(art.title) + '">' +
              '<img src="./' + escapeHtml(art.coverImage) + '" alt="' + escapeHtml(art.coverAlt || art.title) + '" width="800" height="450" loading="lazy" />' +
            '</a>' +
            '<div class="card-content">' +
              '<div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">' +
                '<span class="cat-badge" data-cat="' + escapeHtml(art.primaryCategory) + '">' + escapeHtml(art.primaryCategory) + '</span>' +
                '<span class="mono" style="font-size:0.71rem; color:var(--b-ink-dim);">' + escapeHtml(art.readTime) + '</span>' +
              '</div>' +
              '<h3 class="card-title"><a href="./' + escapeHtml(art.url) + '">' + escapeHtml(art.title) + '</a></h3>' +
              '<p class="card-excerpt">' + escapeHtml(art.description) + '</p>' +
              '<div class="card-tags">' + tagsHtml + '</div>' +
              '<div class="card-footer">' +
                '<time class="mono" style="font-size:0.72rem; color:var(--b-ink-dim);" datetime="' + escapeHtml(art.dateISO) + '">' + escapeHtml(art.dateDisplay) + '</time>' +
                '<a href="./' + escapeHtml(art.url) + '" class="read-link">Leer artículo →</a>' +
              '</div>' +
            '</div>' +
          '</article>'
        );
      }).join("");
    }

    if (searchInput) {
      searchInput.addEventListener("input", function () {
        searchQuery = searchInput.value.trim();
        renderArticles();
      });
    }

    if (clearBtn && searchInput) {
      clearBtn.addEventListener("click", function () {
        searchQuery = "";
        searchInput.value = "";
        searchInput.focus();
        renderArticles();
      });
    }

    // Enlaces rápidos de categorías en el footer
    document.querySelectorAll("[data-select-category]").forEach(function (el) {
      el.addEventListener("click", function (e) {
        var c = el.getAttribute("data-select-category");
        if (c && categories.indexOf(c) !== -1) {
          e.preventDefault();
          activeCategory = c;
          renderCategoryButtons();
          renderArticles();
          var targetSec = document.getElementById("explorar-articulos");
          if (targetSec) targetSec.scrollIntoView({ behavior: "smooth" });
        }
      });
    });

    // Atajo "/" para enfocar el buscador rápidamente en escritorio
    document.addEventListener("keydown", function (e) {
      if (e.key === "/" && searchInput && document.activeElement !== searchInput) {
        var tag = (document.activeElement && document.activeElement.tagName) || "";
        if (tag !== "INPUT" && tag !== "TEXTAREA") {
          e.preventDefault();
          searchInput.focus();
        }
      }
    });

    renderCategoryButtons();
    renderArticles();
  }

  /* 4. PÁGINA INDIVIDUAL DE ARTÍCULO: PROGRESO, TOC, COPIA DE CÓDIGO Y RELACIONADOS */
  function initArticlePage() {
    var currentSlug = document.body.getAttribute("data-article-slug");
    if (!currentSlug) return;

    // Barra de progreso de lectura
    var progressBar = document.getElementById("readingProgressBar");
    var proseEl = document.querySelector(".article-prose");
    if (progressBar && proseEl) {
      var ticking = false;
      window.addEventListener("scroll", function () {
        if (!ticking) {
          window.requestAnimationFrame(function () {
            var rect = proseEl.getBoundingClientRect();
            var total = Math.max(1, proseEl.offsetHeight - window.innerHeight * 0.55);
            var scrolled = Math.min(total, Math.max(0, -rect.top));
            progressBar.style.width = Math.round((scrolled / total) * 100) + "%";
            ticking = false;
          });
          ticking = true;
        }
      }, { passive: true });
    }

    // Botones para copiar bloques de código
    document.querySelectorAll(".copy-code-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var wrap = btn.closest(".code-block-wrap");
        var codeEl = wrap ? wrap.querySelector("code") : null;
        if (!codeEl) return;
        var text = codeEl.textContent || "";
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).catch(function () {});
        }
        var prev = btn.textContent;
        btn.textContent = "✓ Copiado";
        setTimeout(function () { btn.textContent = prev; }, 1800);
      });
    });

    // Botón copiar enlace del artículo
    var shareBtn = document.getElementById("btnCopyArticleLink");
    if (shareBtn) {
      shareBtn.addEventListener("click", function () {
        var url = window.location.href;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).catch(function () {});
        }
        var prev = shareBtn.textContent;
        shareBtn.textContent = "✓ Enlace copiado";
        setTimeout(function () { shareBtn.textContent = prev; }, 2000);
      });
    }

    // Resaltado activo en tabla de contenido lateral
    var tocLinks = document.querySelectorAll(".toc-list a[href^='#']");
    if (tocLinks.length && "IntersectionObserver" in window) {
      var tocObs = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var id = "#" + entry.target.id;
            tocLinks.forEach(function (a) {
              a.classList.toggle("active", a.getAttribute("href") === id);
            });
          }
        });
      }, { rootMargin: "-15% 0px -70% 0px" });

      tocLinks.forEach(function (a) {
        var target = document.querySelector(a.getAttribute("href"));
        if (target) tocObs.observe(target);
      });
    }

    // Renderizado dinámico de artículos relacionados desde articles-data.js
    var relatedMount = document.getElementById("relatedArticlesGrid");
    if (relatedMount && articles.length > 1) {
      var currentObj = articles.find(function (a) { return a.slug === currentSlug; });
      var curCats = currentObj && Array.isArray(currentObj.categories) ? currentObj.categories : [];

      var scored = articles
        .filter(function (a) { return a.slug !== currentSlug; })
        .map(function (a) {
          var aCats = Array.isArray(a.categories) ? a.categories : [a.primaryCategory];
          var shared = aCats.filter(function (c) { return curCats.indexOf(c) !== -1; }).length;
          return { art: a, score: shared };
        })
        .sort(function (x, y) { return y.score - x.score; })
        .slice(0, 3);

      relatedMount.innerHTML = scored.map(function (item) {
        var art = item.art;
        var relHref = "./" + art.slug + ".html";
        var relImg = "../" + art.coverImage;
        return (
          '<article class="article-card">' +
            '<a href="' + escapeHtml(relHref) + '" class="card-cover-link">' +
              '<img src="' + escapeHtml(relImg) + '" alt="' + escapeHtml(art.coverAlt || art.title) + '" width="800" height="450" loading="lazy" />' +
            '</a>' +
            '<div class="card-content">' +
              '<div style="display:flex; align-items:center; justify-content:space-between; gap:8px;">' +
                '<span class="cat-badge" data-cat="' + escapeHtml(art.primaryCategory) + '">' + escapeHtml(art.primaryCategory) + '</span>' +
                '<span class="mono" style="font-size:0.71rem; color:var(--b-ink-dim);">' + escapeHtml(art.readTime) + '</span>' +
              '</div>' +
              '<h3 class="card-title"><a href="' + escapeHtml(relHref) + '">' + escapeHtml(art.title) + '</a></h3>' +
              '<p class="card-excerpt">' + escapeHtml(art.description) + '</p>' +
              '<div class="card-footer">' +
                '<time class="mono" style="font-size:0.72rem; color:var(--b-ink-dim);" datetime="' + escapeHtml(art.dateISO) + '">' + escapeHtml(art.dateDisplay) + '</time>' +
                '<a href="' + escapeHtml(relHref) + '" class="read-link">Leer artículo →</a>' +
              '</div>' +
            '</div>' +
          '</article>'
        );
      }).join("");
    }
  }
  function initWebPushModule() {
    if (window.__osirisPushScriptsLoaded) return;
  
  window.__osirisPushScriptsLoaded = true;
    var el = document.querySelector('script[src*="js/blog.js"]');
    var base = (el && el.src) ? el.src.replace(/\/blog\.js(?:\?.*)?$/, "/") : "./js/";
    var cfg = document.createElement("script");
    cfg.src = base + "blog-push-config.js";
    cfg.defer = true;
    cfg.onload = function () {
      var mod = document.createElement("script");
      mod.src = base + "blog-push.js";
      mod.defer = true;
      document.head.appendChild(mod);
    };
    document.head.appendChild(cfg);
  }

  function boot() {
    var yr = document.getElementById("blogYear");
    if (yr) yr.textContent = new Date().getFullYear();
    initTheme();
    initMobileMenu();
    initBlogHome();
    initArticlePage();
    initWebPushModule();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
