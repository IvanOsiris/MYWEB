/* ==========================================================================
   OSIRIS DIGITAL — COMMERCIAL STUDIO & PORTFOLIO STYLESHEET (css/portfolio.css)
   Aesthetic: Swiss Editorial × Industrial B2B Precision
   Mobile-First (360px+) · Zero Horizontal Overflow · Dark & Warm Light Themes
   ========================================================================== */

:root,
[data-theme="dark"] {
  --bg: #0A0B0E;
  --bg-panel: #111319;
  --bg-elev: #171A23;
  --bg-input: #0D0F14;
  --ink: #F4F1EA;
  --ink-sec: #A0A8B6;
  --ink-dim: #6C7585;
  --line: rgba(244, 241, 234, 0.11);
  --line-strong: rgba(244, 241, 234, 0.24);
  --accent: #FF5500;
  --accent-ink: #0A0B0E;
  --accent-soft: rgba(255, 85, 0, 0.12);
  --emerald: #10B981;
  --emerald-soft: rgba(16, 185, 129, 0.12);
  --amber: #F59E0B;
  --amber-soft: rgba(245, 158, 11, 0.12);
  --cyan: #22D3EE;
  --bar-glass: rgba(10, 11, 14, 0.93);
}

[data-theme="light"] {
  --bg: #F5F2EB;
  --bg-panel: #FFFFFF;
  --bg-elev: #EAE5DA;
  --bg-input: #FFFFFF;
  --ink: #111318;
  --ink-sec: #475569;
  --ink-dim: #64748B;
  --line: rgba(17, 19, 24, 0.12);
  --line-strong: rgba(17, 19, 24, 0.26);
  --accent: #DF4600;
  --accent-ink: #FFFFFF;
  --accent-soft: rgba(223, 70, 0, 0.09);
  --emerald: #059669;
  --emerald-soft: rgba(5, 150, 105, 0.10);
  --amber: #B45309;
  --amber-soft: rgba(180, 83, 9, 0.10);
  --cyan: #0284C7;
  --bar-glass: rgba(245, 242, 235, 0.94);
}

/* ==========================================================================
   01 // STRICT RESET & ZERO HORIZONTAL OVERFLOW
   ========================================================================== */
*, *::before, *::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
  -webkit-tap-highlight-color: transparent;
}
.shell, .block, .hero-layout > *, .services-grid > *, .projects-display-grid > *, .drawer-grid > *, .packages-grid > *, .contact-layout > *, .split-2 > *, .brand, .brand > div { min-width: 0; }

html, body {
  width: 100%;
  max-width: 100vw;
  overflow-x: clip;
  overscroll-behavior-x: none;
  -webkit-text-size-adjust: 100%;
  text-size-adjust: 100%;
  scroll-behavior: smooth;
  background-color: var(--bg);
  color: var(--ink);
  font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
  line-height: 1.58;
  -webkit-font-smoothing: antialiased;
}

body {
  padding-bottom: calc(74px + env(safe-area-inset-bottom, 0px));
  background-image:
    linear-gradient(to right, var(--line) 1px, transparent 1px),
    linear-gradient(to bottom, var(--line) 1px, transparent 1px);
  background-size: 76px 76px;
  background-position: center top;
}

@media (min-width: 1120px) {
  body {
    padding-bottom: 0;
  }
}

/* 16px floor on form inputs prevents unwanted iOS/Android focus zoom */
input, select, textarea {
  font-size: 16px !important;
  font-family: inherit;
  color: var(--ink);
  background: var(--bg-input);
  border: 1px solid var(--line-strong);
  border-radius: 4px;
  padding: 10px 12px;
  outline: none;
  transition: border-color 0.15s ease;
}

input:focus, select:focus, textarea:focus {
  border-color: var(--accent);
}

a, button {
  touch-action: manipulation;
  font-family: inherit;
}

a:focus-visible, button:focus-visible, input:focus-visible, select:focus-visible, textarea:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}

img, svg {
  display: block;
  max-width: 100%;
}

section[id] {
  scroll-margin-top: 112px;
}

.mono {
  font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace;
}

.skip-link {
  position: absolute;
  left: -9999px;
  top: 8px;
  z-index: 200;
  background: var(--accent);
  color: var(--accent-ink);
  padding: 8px 14px;
  font-weight: 800;
  border-radius: 4px;
  text-decoration: none;
}
.skip-link:focus {
  left: 12px;
}

/* ==========================================================================
   02 // ARCHITECTURAL SHELL & TYPOGRAPHY HIERARCHY
   ========================================================================== */
.shell {
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  background: var(--bg);
  border-left: 1px solid var(--line);
  border-right: 1px solid var(--line);
}

.block { position: relative; border-bottom: 1px solid var(--line); padding: clamp(28px, 5vw, 52px) clamp(14px, 4vw, 38px); }
.reg-tl::before, .reg-br::after { content: "+"; position: absolute; font-family: 'JetBrains Mono', monospace; font-size: 13px; line-height: 1; color: var(--ink-dim); pointer-events: none; z-index: 2; }
.reg-tl::before { top: -7px; left: 3px; }
.reg-br::after  { bottom: -7px; right: 3px; }
@media (min-width: 1220px) { .reg-tl::before { left: -5px; } .reg-br::after { right: -5px; } }

.sec-header {
  max-width: 78ch;
  margin-bottom: 24px;
}

.sec-tag {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--accent);
  margin-bottom: 8px;
}

.sec-title {
  font-size: clamp(1.48rem, 3.3vw, 2.15rem);
  font-weight: 800;
  letter-spacing: -0.025em;
  line-height: 1.18;
  color: var(--ink);
}

.sec-lead {
  color: var(--ink-sec);
  font-size: 0.98rem;
  max-width: 70ch;
  margin-top: 8px;
  line-height: 1.62;
}

/* ==========================================================================
   03 // BUTTONS & CALLS TO ACTION (CRO)
   ========================================================================== */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 11px 18px;
  border-radius: 4px;
  border: 1px solid var(--line-strong);
  background: var(--bg-panel);
  color: var(--ink);
  font-size: 0.86rem;
  font-weight: 700;
  text-decoration: none;
  cursor: pointer;
  transition: border-color 0.15s ease, background 0.15s ease, color 0.15s ease, transform 0.08s ease;
}

.btn:hover {
  border-color: var(--accent);
}

.btn:active {
  transform: translateY(1px);
}

.btn-sm {
  padding: 8px 13px;
  font-size: 0.8rem;
}

.btn-accent {
  background: var(--accent);
  color: var(--accent-ink);
  border-color: var(--accent);
}

.btn-accent:hover {
  opacity: 0.92;
}

.btn-emerald {
  background: var(--emerald);
  color: #041E15;
  border-color: var(--emerald);
}

[data-theme="light"] .btn-emerald {
  color: #FFFFFF;
}

/* ==========================================================================
   04 // STICKY HEADER, NAVIGATION & 4-PROJECT QUICK STRIP
   ========================================================================== */
.topbar {
  position: sticky;
  top: 0;
  z-index: 80;
  background: var(--bar-glass);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--line-strong);
}

.topbar-row { max-width: 1200px; margin: 0 auto; padding: 8px 10px; display: flex; align-items: center; justify-content: space-between; gap: 6px; }
@media (min-width: 380px) { .topbar-row { padding: 9px 12px; gap: 8px; } }
@media (min-width: 680px) { .topbar-row { padding: 10px 20px; gap: 12px; } }
.brand { display: flex; align-items: center; gap: 7px; text-decoration: none; color: var(--ink); cursor: pointer; flex: 1 1 auto; overflow: hidden; }
@media (min-width: 680px) { .brand { gap: 10px; flex: 0 1 auto; } }
.brand-mark { width: 28px; height: 28px; border-radius: 4px; background: var(--accent); color: var(--accent-ink); font-family: 'JetBrains Mono', monospace; font-size: 11px; font-weight: 800; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; letter-spacing: -0.02em; }
@media (min-width: 680px) { .brand-mark { width: 34px; height: 34px; font-size: 12.5px; } }
.brand-title { font-size: 0.76rem; font-weight: 800; letter-spacing: 0.01em; display: block; line-height: 1.15; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
@media (min-width: 380px) { .brand-title { font-size: 0.84rem; } }
@media (min-width: 680px) { .brand-title { font-size: 0.92rem; letter-spacing: 0.02em; } }
.brand-sub { display: none; font-family: 'JetBrains Mono', monospace; font-size: 0.62rem; color: var(--ink-sec); letter-spacing: 0.03em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 230px; }
@media (min-width: 720px) { .brand-sub { display: block; } }
@media (min-width: 1280px) { .brand-sub { max-width: 300px; } }
.desktop-links { display: none; align-items: center; gap: 2px; flex-shrink: 0; }
@media (min-width: 1120px) { .desktop-links { display: flex; } }
.desktop-links a { text-decoration: none; color: var(--ink-sec); font-size: 0.76rem; font-weight: 700; padding: 6px 8px; border-radius: 4px; border: 1px solid transparent; white-space: nowrap; flex-shrink: 0; transition: color 0.14s ease, background 0.14s ease, border-color 0.14s ease; }
@media (min-width: 1240px) { .desktop-links a { font-size: 0.78rem; padding: 6px 10px; } }
.desktop-links a:hover, .desktop-links a.active { color: var(--ink); background: var(--bg-panel); border-color: var(--line); }
.top-controls { display: flex; align-items: center; gap: 4px; flex-shrink: 0; }
@media (min-width: 680px) { .top-controls { gap: 6px; } }
.ctrl-btn { height: 30px; padding: 0 6px; border-radius: 4px; border: 1px solid var(--line-strong); background: var(--bg-panel); color: var(--ink); font-family: 'JetBrains Mono', monospace; font-size: 9.5px; font-weight: 700; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 4px; text-decoration: none; white-space: nowrap; flex-shrink: 0; }
@media (min-width: 375px) { .ctrl-btn { height: 31px; padding: 0 8px; font-size: 10.5px; } }
@media (min-width: 680px) { .ctrl-btn { height: 33px; padding: 0 10px; font-size: 11px; gap: 5px; } }
.ctrl-btn-blog { border-color: var(--emerald); color: var(--emerald); font-weight: 800; }
.ctrl-btn-demos { border-color: var(--accent); color: var(--accent); }

.brand-sub {
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.63rem;
  color: var(--ink-sec);
  letter-spacing: 0.04em;
  display: block;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 260px;
}

.desktop-links {
  display: none;
  align-items: center;
  gap: 2px;
}

@media (min-width: 1040px) {
  .desktop-links {
    display: flex;
  }
}

.desktop-links a {
  text-decoration: none;
  color: var(--ink-sec);
  font-size: 0.77rem;
  font-weight: 700;
  padding: 6px 9px;
  border-radius: 4px;
  border: 1px solid transparent;
  white-space: nowrap;
  transition: color 0.14s ease, background 0.14s ease, border-color 0.14s ease;
}

.desktop-links a:hover,
.desktop-links a.active {
  color: var(--ink);
  background: var(--bg-panel);
  border-color: var(--line);
}

.top-controls {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

.ctrl-btn {
  height: 32px;
  padding: 0 9px;
  border-radius: 4px;
  border: 1px solid var(--line-strong);
  background: var(--bg-panel);
  color: var(--ink);
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  text-decoration: none;
  white-space: nowrap;
}

.ctrl-btn:hover {
  border-color: var(--accent);
}

.projects-strip-bar {
  border-top: 1px solid var(--line);
  background: var(--bg-panel);
}

.projects-strip-inner {
  max-width: 1200px;
  margin: 0 auto;
  padding: 6px 16px;
  display: flex;
  align-items: center;
  gap: 6px;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
}
.projects-strip-inner::-webkit-scrollbar { display: none; }

.strip-label {
  font-family: 'JetBrains Mono', monospace;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: var(--ink-dim);
  text-transform: uppercase;
  white-space: nowrap;
  margin-right: 4px;
  flex-shrink: 0;
}

.proj-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 4px;
  border: 1px solid var(--line-strong);
  background: var(--bg);
  color: var(--ink-sec);
  font-family: 'JetBrains Mono', monospace;
  font-size: 10.5px;
  font-weight: 700;
  text-decoration: none;
  white-space: nowrap;
  cursor: pointer;
  flex-shrink: 0;
  transition: border-color 0.15s ease, color 0.15s ease, background 0.15s ease;
}

.proj-pill:hover {
  border-color: var(--accent);
  color: var(--ink);
}

.proj-pill.active {
  background: var(--accent);
  border-color: var(--accent);
  color: var(--accent-ink);
}

.proj-pill-num {
  opacity: 0.78;
  font-size: 9.5px;
}

@media (min-width: 1180px) {
  .projects-strip-inner {
    padding: 6px 10px;
    gap: 4px;
    justify-content: space-between;
  }
  .strip-label {
    font-size: 9.5px;
    margin-right: 2px;
  }
  .proj-pill {
    padding: 4px 7px;
    font-size: 9.6px;
    gap: 4px;
  }
}

/* Header Expandable Projects Drawer */
.projects-drawer {
  display: none;
  border-top: 1px solid var(--line-strong);
  background: var(--bg-panel);
  box-shadow: 0 16px 36px rgba(0, 0, 0, 0.45);
}
.projects-drawer.open { display: block; }

.projects-drawer-inner {
  max-width: 1200px;
  margin: 0 auto;
  padding: 14px 16px 18px;
}

.drawer-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 10px;
  margin-top: 10px;
}
@media (min-width: 680px) {
  .drawer-grid { grid-template-columns: repeat(2, 1fr); }
}
@media (min-width: 1020px) {
  .drawer-grid { grid-template-columns: repeat(3, 1fr); }
}

.proj-pill-featured {
  border-color: rgba(255, 85, 0, 0.52);
  color: var(--ink);
  background: linear-gradient(90deg, var(--accent-soft) 0%, var(--bg) 100%);
}
[data-theme="light"] .proj-pill-featured {
  border-color: rgba(223, 70, 0, 0.45);
}
.proj-pill-featured:hover {
  border-color: var(--accent);
  background: var(--accent-soft);
}
.proj-pill-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--emerald);
  box-shadow: 0 0 6px var(--emerald);
  flex-shrink: 0;
}

.drawer-card {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 8px;
  text-align: left;
  text-decoration: none;
  padding: 12px 14px;
  border: 1px solid var(--line-strong);
  border-radius: 4px;
  background: var(--bg);
  color: var(--ink);
  cursor: pointer;
  transition: border-color 0.15s ease, transform 0.12s ease;
}
.drawer-card:hover {
  border-color: var(--accent);
  transform: translateY(-1px);
}

.drawer-card-voice {
  border-top: 2px solid var(--cyan);
}

.drawer-card-featured {
  border-color: rgba(255, 85, 0, 0.44);
  border-top: 2px solid var(--accent);
  background: linear-gradient(180deg, var(--accent-soft) 0%, var(--bg) 78px);
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.22);
}
[data-theme="light"] .drawer-card-featured {
  border-color: rgba(223, 70, 0, 0.38);
  box-shadow: 0 6px 16px rgba(17, 19, 24, 0.07);
}
.drawer-kicker-voice {
  font-size: 10px;
  color: var(--cyan);
  font-weight: 700;
}
.drawer-kicker-featured {
  font-size: 10px;
  color: var(--accent);
  font-weight: 800;
}
.drawer-card-title {
  display: block;
  font-size: 0.95rem;
  margin: 3px 0;
}
.drawer-card-desc {
  font-size: 0.78rem;
  color: var(--ink-sec);
}
.drawer-cta-voice {
  font-size: 10.5px;
  color: var(--cyan);
  font-weight: 700;
}
.drawer-cta-featured {
  font-size: 10.5px;
  color: var(--accent);
  font-weight: 800;
}

.page-view { display: none; }
.page-view.active { display: block; }

/* ==========================================================================
   05 // SECCIÓN 1: EXECUTIVE HERO (CLEAN FIRST SCREEN)
   ========================================================================== */
.hero-layout {
  display: grid;
  grid-template-columns: 1fr;
  gap: 26px;
  align-items: center;
}

@media (min-width: 880px) {
  .hero-layout {
    grid-template-columns: 1.38fr 0.62fr;
    gap: 36px;
  }
}

.studio-descriptor-pill {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  border: 1px solid var(--line-strong);
  border-left: 3px solid var(--accent);
  background: var(--bg-panel);
  color: var(--ink);
  border-radius: 4px;
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px;
  font-weight: 700;
  margin-bottom: 16px;
  max-width: 100%;
}

.status-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--emerald);
  flex-shrink: 0;
  box-shadow: 0 0 8px var(--emerald);
}

.hero-h1 {
  font-size: clamp(1.85rem, 4.4vw, 2.95rem);
  font-weight: 800;
  line-height: 1.11;
  letter-spacing: -0.03em;
  color: var(--ink);
  overflow-wrap: break-word;
}

.hero-subtitle {
  font-size: clamp(1rem, 1.8vw, 1.14rem);
  color: var(--ink-sec);
  max-width: 62ch;
  margin-top: 14px;
  line-height: 1.62;
}

.hero-value-note {
  margin-top: 14px;
  padding-left: 12px;
  border-left: 2px solid var(--emerald);
  font-size: 0.87rem;
  color: var(--ink-sec);
  max-width: 60ch;
}

.hero-cta-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  margin-top: 22px;
}
.hero-cta-row .btn { flex: 1 1 100%; } @media (min-width: 520px) { .hero-cta-row .btn { flex: 0 0 auto; } }

.studio-identity-card {
  border: 1px solid var(--line-strong);
  border-top: 3px solid var(--accent);
  background: var(--bg-panel);
  padding: 16px;
}

.studio-founder-head {
  display: flex;
  align-items: center;
  gap: 12px;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--line);
}

.founder-avatar {
  width: 96px;
  height: 120px;
  border-radius: 6px;
  object-fit: cover;
  object-position: center 14%;
  border: 1px solid var(--line-strong);
  box-shadow: 0 8px 22px rgba(0, 0, 0, 0.34);
  flex-shrink: 0;
}

@media (min-width: 640px) {
  .founder-avatar {
    width: 116px;
    height: 145px;
  }
}

.about-portrait-figure {
  margin: 18px 0 6px;
  width: 100%;
  max-width: 280px;
  border: 1px solid var(--line-strong);
  border-top: 3px solid var(--accent);
  border-radius: 6px;
  overflow: hidden;
  background: var(--bg-panel);
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.36);
}

@media (min-width: 768px) {
  .about-portrait-figure {
    max-width: 300px;
  }
}

.about-portrait-img {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 4 / 5;
  object-fit: cover;
  object-position: center 12%;
}

.about-portrait-caption {
  padding: 10px 12px;
  border-top: 1px solid var(--line);
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.about-portrait-name {
  font-size: 0.92rem;
  font-weight: 800;
  color: var(--ink);
}

.about-portrait-role {
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px;
  color: var(--emerald);
}

.studio-pillars-list {
  list-style: none;
  margin-top: 14px;
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.studio-pillars-list li {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  font-size: 0.83rem;
  color: var(--ink-sec);
}

.pillar-bullet {
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px;
  font-weight: 700;
  color: var(--accent);
  flex-shrink: 0;
}

/* ==========================================================================
   06 // SECCIÓN 2: COMMERCIAL SERVICES (4 RESULT-DRIVEN CATEGORIES)
   ========================================================================== */
.services-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 18px;
}

@media (min-width: 860px) {
  .services-grid {
    grid-template-columns: repeat(2, 1fr);
    align-items: stretch;
  }
}

.service-card {
  border: 1px solid var(--line-strong);
  background: var(--bg-panel);
  padding: 22px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 16px;
  transition: border-color 0.15s ease;
}

.service-card:hover {
  border-color: var(--accent);
}

.service-cat-code {
  font-family: 'JetBrains Mono', monospace;
  font-size: 10.5px;
  font-weight: 700;
  color: var(--accent);
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.service-title {
  font-size: 1.24rem;
  font-weight: 800;
  margin-top: 4px;
  color: var(--ink);
}

.service-pitch {
  font-size: 0.9rem;
  color: var(--ink-sec);
  margin-top: 8px;
  line-height: 1.58;
}

.service-benefit-strip {
  margin-top: 12px;
  padding: 9px 12px;
  background: var(--bg);
  border: 1px solid var(--line);
  border-left: 3px solid var(--emerald);
  font-size: 0.82rem;
  color: var(--ink);
}

.service-deliverables {
  list-style: none;
  margin-top: 14px;
  display: grid;
  grid-template-columns: 1fr;
  gap: 6px 12px;
}

@media (min-width: 500px) {
  .service-deliverables {
    grid-template-columns: 1fr 1fr;
  }
}

.service-deliverables li {
  font-size: 0.82rem;
  color: var(--ink-sec);
  display: flex;
  align-items: center;
  gap: 6px;
}

.service-deliverables li::before {
  content: "▪";
  color: var(--accent);
  font-size: 11px;
  flex-shrink: 0;
}

/* ==========================================================================
   07 // SECCIÓN 3: SOLUTIONS BY INDUSTRY (4 SECTORS)
   ========================================================================== */
.industry-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 18px;
}

.ind-tab {
  padding: 8px 14px;
  border-radius: 4px;
  border: 1px solid var(--line-strong);
  background: var(--bg-panel);
  color: var(--ink-sec);
  font-family: 'JetBrains Mono', monospace;
  font-size: 11.5px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.15s ease;
}

.ind-tab:hover {
  border-color: var(--accent);
  color: var(--ink);
}

.ind-tab.active {
  background: var(--accent);
  border-color: var(--accent);
  color: var(--accent-ink);
}

.industry-panels-stack {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.industry-panel {
  display: none;
  border: 1px solid var(--line-strong);
  background: var(--bg-panel);
  padding: 22px;
}

.industry-panel.active {
  display: block;
}

.industry-panel-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-bottom: 14px;
  margin-bottom: 16px;
  border-bottom: 1px solid var(--line);
}

.industry-4grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 14px;
}

@media (min-width: 780px) {
  .industry-4grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

.ind-quadrant {
  border: 1px solid var(--line);
  background: var(--bg);
  padding: 15px;
}

.ind-quadrant-label {
  font-family: 'JetBrains Mono', monospace;
  font-size: 10.5px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  display: block;
  margin-bottom: 8px;
}

.ind-list {
  padding-left: 16px;
  font-size: 0.85rem;
  color: var(--ink-sec);
  display: flex;
  flex-direction: column;
  gap: 5px;
}

/* ==========================================================================
   08 // SECCIÓN 4: FEATURED PROJECTS (2x2 COMMERCIAL SHOWCASE)
   ========================================================================== */
.filter-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 18px;
}

.filter-chip {
  padding: 7px 12px;
  border: 1px solid var(--line-strong);
  background: var(--bg-panel);
  color: var(--ink-sec);
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
  border-radius: 4px;
}

.filter-chip.active {
  background: var(--accent);
  color: var(--accent-ink);
  border-color: var(--accent);
}

.projects-display-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 20px;
}

@media (min-width: 920px) {
  .projects-display-grid {
    grid-template-columns: repeat(2, 1fr);
    align-items: stretch;
  }
}

.showcase-card {
  border: 1px solid var(--line-strong);
  border-top: 3px solid var(--accent);
  background: var(--bg-panel);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  position: relative;
}

.showcase-card.hidden-item,
.p-card.hidden-item {
  display: none !important;
}

.showcase-preview {
  display: block;
  width: 100%;
  border: none;
  border-bottom: 1px solid var(--line-strong);
  background: #08090d;
  padding: 0;
  text-align: left;
  text-decoration: none;
  cursor: pointer;
  overflow: hidden;
}

.showcase-card-voice {
  border-top-color: var(--cyan);
}

.showcase-card-featured {
  border-color: rgba(255, 85, 0, 0.42);
  border-top: 3px solid var(--accent);
  background: linear-gradient(180deg, rgba(255, 85, 0, 0.085) 0%, var(--bg-panel) 132px);
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.32), inset 0 1px 0 rgba(255, 85, 0, 0.16);
  transition: border-color 0.18s ease, box-shadow 0.18s ease, transform 0.18s ease;
}

[data-theme="light"] .showcase-card-featured {
  border-color: rgba(223, 70, 0, 0.36);
  background: linear-gradient(180deg, rgba(223, 70, 0, 0.065) 0%, var(--bg-panel) 132px);
  box-shadow: 0 10px 26px rgba(17, 19, 24, 0.08), inset 0 1px 0 rgba(223, 70, 0, 0.10);
}

@media (hover: hover) {
  .showcase-card-featured:hover {
    border-color: var(--accent);
    transform: translateY(-2px);
    box-shadow: 0 16px 36px rgba(0, 0, 0, 0.40), 0 0 0 1px rgba(255, 85, 0, 0.20);
  }
  [data-theme="light"] .showcase-card-featured:hover {
    box-shadow: 0 14px 32px rgba(17, 19, 24, 0.12), 0 0 0 1px rgba(223, 70, 0, 0.20);
  }
}

@media (prefers-reduced-motion: reduce) {
  .showcase-card-featured,
  .showcase-card-featured:hover {
    transition: none;
    transform: none;
  }
}

.showcase-preview-bar {
  background: #0e1016;
  padding: 7px 12px;
  border-bottom: 1px solid rgba(244, 241, 234, 0.12);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 6px 8px;
}

.showcase-card-featured .showcase-preview-bar {
  background: linear-gradient(90deg, #15100e 0%, #0e1016 65%);
  border-bottom-color: rgba(255, 85, 0, 0.24);
}

.showcase-bar-id {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}

.showcase-dot-cyan {
  width: 8px;
  height: 8px;
  background: #22D3EE;
  display: inline-block;
  flex-shrink: 0;
}

.showcase-dot-osiris {
  width: 8px;
  height: 8px;
  background: #FF5500;
  box-shadow: 0 0 8px rgba(255, 85, 0, 0.75);
  display: inline-block;
  flex-shrink: 0;
}

.showcase-bar-code {
  font-size: 10px;
  color: #F2EEE5;
  font-weight: 700;
}

.showcase-bar-live {
  font-size: 9.5px;
  color: #10B981;
  font-weight: 700;
}

.showcase-bar-featured {
  font-size: 9.5px;
  color: #FF7A33;
  font-weight: 800;
}

.showcase-kicker-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 6px 8px;
}

.showcase-kicker-voice {
  font-size: 10.5px;
  color: var(--cyan);
  font-weight: 700;
}

.showcase-kicker-featured {
  font-size: 10.5px;
  color: var(--accent);
  font-weight: 800;
}

.showcase-rank-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-family: 'JetBrains Mono', monospace;
  font-size: 9.5px;
  font-weight: 800;
  letter-spacing: 0.04em;
  padding: 2px 8px;
  border-radius: 3px;
  border: 1px solid var(--accent);
  background: var(--accent-soft);
  color: var(--accent);
  white-space: nowrap;
  flex-shrink: 0;
}

.showcase-card-title {
  font-size: 1.26rem;
  font-weight: 800;
  margin-top: 4px;
  color: var(--ink);
}

.si-telemetry-row {
  display: grid;
  grid-template-columns: 1fr;
  gap: 6px;
  margin-top: 10px;
}

@media (min-width: 460px) {
  .si-telemetry-row {
    grid-template-columns: repeat(3, 1fr);
  }
}

.si-telemetry-pill {
  padding: 6px 9px;
  border: 1px solid var(--line-strong);
  border-left: 2px solid var(--accent);
  background: var(--bg);
  border-radius: 3px;
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
}

.si-telemetry-pill strong {
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px;
  font-weight: 800;
  color: var(--ink);
}

.si-telemetry-pill span {
  font-family: 'JetBrains Mono', monospace;
  font-size: 9.5px;
  color: var(--ink-sec);
}

.showcase-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  padding-top: 6px;
}

.showcase-actions .btn,
.showcase-actions .ctrl-btn {
  flex-shrink: 0;
}

.ind-inline-link {
  color: var(--accent);
  font-weight: 700;
  text-decoration: underline;
  text-underline-offset: 2px;
}

.showcase-body {
  padding: 20px 22px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 14px;
  flex: 1;
}

.showcase-summary {
  font-size: 0.89rem;
  color: var(--ink-sec);
  line-height: 1.58;
  margin-top: 7px;
}

.proj-meta-block {
  margin-top: 12px;
  padding: 10px 12px;
  border: 1px solid var(--line);
  background: var(--bg);
  font-size: 0.82rem;
  color: var(--ink-sec);
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.proj-meta-block strong {
  color: var(--ink);
}

.clean-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 12px;
}

.clean-tag {
  font-family: 'JetBrains Mono', monospace;
  font-size: 10.5px;
  font-weight: 700;
  padding: 3px 8px;
  border: 1px solid var(--line-strong);
  background: var(--bg);
  color: var(--ink);
  border-radius: 3px;
}

.complementary-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 14px;
  margin-top: 18px;
}

@media (min-width: 760px) {
  .complementary-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

.p-card {
  border: 1px solid var(--line);
  background: var(--bg-panel);
  padding: 18px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 12px;
}

/* ==========================================================================
   09 // SECCIÓN 5: CASE STUDY (5-PART EXECUTIVE BREAKDOWN)
   ========================================================================== */
.case-study-shell {
  border: 1px solid var(--line-strong);
  border-left: 4px solid #E50914;
  background: var(--bg-panel);
  padding: 22px;
}

@media (min-width: 760px) {
  .case-study-shell {
    padding: 28px;
  }
}

.case-5grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 14px;
  margin-top: 18px;
}

@media (min-width: 820px) {
  .case-5grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

.case-step-box {
  border: 1px solid var(--line);
  background: var(--bg);
  padding: 16px;
}

.case-step-box.full-span {
  grid-column: 1 / -1;
  border-color: var(--line-strong);
  border-left: 3px solid var(--emerald);
}

.impact-compact-box {
  margin-top: 14px;
  padding: 14px 16px;
  border: 1px solid var(--line-strong);
  border-left: 3px solid #E50914;
  background: var(--bg-panel);
}

.impact-compact-title {
  font-family: 'JetBrains Mono', monospace;
  font-size: 10.5px;
  font-weight: 800;
  letter-spacing: 0.05em;
  color: #FF4D5E;
  margin-bottom: 6px;
}
[data-theme="light"] .impact-compact-title { color: #C8102E; }

.impact-compact-quote {
  font-size: 0.86rem;
  font-style: italic;
  color: var(--ink);
  line-height: 1.56;
}

.impact-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 10px;
}

.impact-badge {
  font-family: 'JetBrains Mono', monospace;
  font-size: 10px;
  font-weight: 700;
  padding: 3px 8px;
  background: var(--emerald-soft);
  border: 1px solid var(--emerald);
  color: var(--emerald);
  border-radius: 3px;
}

/* ==========================================================================
   10 // SECCIÓN 6: SOBRE MÍ, TRAYECTORIA & CERTIFICADO GOOGLE ACTÍVATE
   ========================================================================== */
.split-2 {
  display: grid;
  grid-template-columns: 1fr;
  gap: 24px;
}

@media (min-width: 880px) {
  .split-2 {
    grid-template-columns: 1fr 1fr;
    gap: 30px;
  }
}

.timeline-stack {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.tl-card {
  border: 1px solid var(--line);
  border-left: 3px solid var(--accent);
  background: var(--bg-panel);
  padding: 15px 17px;
}

.tl-top {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 6px;
}

.tl-period {
  font-family: 'JetBrains Mono', monospace;
  font-size: 10.5px;
  font-weight: 700;
  padding: 2px 8px;
  border: 1px solid var(--line-strong);
  background: var(--bg);
  color: var(--ink-sec);
}

.cred-compact-bar {
  margin-top: 20px;
  border: 1px solid var(--line-strong);
  border-left: 3px solid #4285F4;
  background: var(--bg-panel);
  padding: 14px 16px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
}

.cred-compact-left {
  display: flex;
  align-items: center;
  gap: 14px;
  flex: 1 1 300px;
}

.cred-thumb {
  width: 86px;
  flex-shrink: 0;
  background: #ffffff;
  border: 1px solid #dadce0;
  border-radius: 4px;
  overflow: hidden;
  cursor: pointer;
  transition: border-color 0.15s ease, transform 0.15s ease;
}
.cred-thumb:hover {
  border-color: var(--accent);
  transform: translateY(-1px);
}
@media (min-width: 520px) { .cred-thumb { width: 114px; } }

/* ==========================================================================
   11 // SECCIÓN 7: WORK PROCESS (5 STEPS) & SECCIÓN COMERCIAL: 3 PACKAGES
   ========================================================================== */
.process-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 12px;
}

@media (min-width: 680px) {
  .process-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (min-width: 1040px) {
  .process-grid {
    grid-template-columns: repeat(5, 1fr);
  }
}

.process-step {
  border: 1px solid var(--line-strong);
  background: var(--bg-panel);
  padding: 18px 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.process-num {
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px;
  font-weight: 800;
  color: var(--accent);
}

.packages-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 18px;
}

@media (min-width: 920px) {
  .packages-grid {
    grid-template-columns: repeat(3, 1fr);
    align-items: stretch;
  }
}

.package-card {
  border: 1px solid var(--line-strong);
  background: var(--bg-panel);
  padding: 22px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 16px;
}

.package-card.featured {
  border-top: 3px solid var(--accent);
}

.pkg-badge {
  display: inline-block;
  font-family: 'JetBrains Mono', monospace;
  font-size: 10px;
  font-weight: 700;
  padding: 3px 8px;
  border: 1px solid var(--line-strong);
  background: var(--bg);
  color: var(--accent);
  margin-bottom: 8px;
}

.pkg-list {
  list-style: none;
  margin-top: 12px;
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.pkg-list li {
  font-size: 0.83rem;
  color: var(--ink-sec);
  display: flex;
  align-items: flex-start;
  gap: 7px;
}

.pkg-list li::before {
  content: "✓";
  color: var(--emerald);
  font-weight: 800;
  flex-shrink: 0;
}

.pkg-scope-note {
  margin-top: 12px;
  padding-top: 10px;
  border-top: 1px dashed var(--line-strong);
  font-size: 0.78rem;
  color: var(--ink-dim);
}

/* ==========================================================================
   12 // SECCIÓN 8: CONTACT & B2B CONVERSION HUB
   ========================================================================== */
.contact-layout {
  display: grid;
  grid-template-columns: 1fr;
  gap: 24px;
}

@media (min-width: 900px) {
  .contact-layout {
    grid-template-columns: 0.82fr 1.18fr;
    gap: 30px;
    align-items: start;
  }
}

.contact-channels-stack {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 16px;
}

.hub-node {
  border: 1px solid var(--line-strong);
  background: var(--bg-panel);
  padding: 13px 15px;
  text-decoration: none;
  color: var(--ink);
  display: flex;
  flex-direction: column;
  gap: 4px;
  text-align: left;
  cursor: pointer;
  transition: border-color 0.15s ease;
}

.hub-node:hover {
  border-color: var(--accent);
}

.quote-form-card {
  border: 1px solid var(--line-strong);
  border-top: 3px solid var(--emerald);
  background: var(--bg-panel);
  padding: 22px;
}

.form-grid-2 {
  display: grid;
  grid-template-columns: 1fr;
  gap: 12px;
  margin-bottom: 12px;
}

@media (min-width: 580px) {
  .form-grid-2 {
    grid-template-columns: 1fr 1fr;
  }
}

.field-label {
  font-family: 'JetBrains Mono', monospace;
  font-size: 10.5px;
  font-weight: 700;
  color: var(--ink-sec);
  text-transform: uppercase;
  letter-spacing: 0.04em;
  display: block;
  margin-bottom: 5px;
}

.form-honesty-box {
  margin-top: 14px;
  padding: 10px 12px;
  border: 1px solid var(--line);
  background: var(--bg);
  font-size: 0.79rem;
  color: var(--ink-sec);
  line-height: 1.5;
}

.form-status-feedback {
  display: none;
  margin-top: 12px;
  padding: 11px 14px;
  border-radius: 4px;
  border: 1px solid var(--emerald);
  background: var(--emerald-soft);
  color: var(--ink);
  font-size: 0.84rem;
  font-weight: 600;
}
.form-status-feedback.visible {
  display: block;
}

/* ==========================================================================
   13 // EMBEDDED SUB-VIEWS (VOKTRIA & MICRO-APPS), DOCK, FOOTER & MODALS
   ========================================================================== */
.subpage-banner {
  background: var(--bg-panel);
  border-bottom: 1px solid var(--line-strong);
  padding: 16px;
}
@media (min-width: 640px) {
  .subpage-banner { padding: 20px 36px; }
}

.demo-quick-guide {
  margin-top: 12px;
  padding: 10px 14px;
  border: 1px solid var(--line-strong);
  border-left: 3px solid var(--emerald);
  background: var(--bg);
  font-size: 0.83rem;
  color: var(--ink);
}

.console-box {
  border: 1px solid var(--line-strong);
  background: var(--bg-panel);
  padding: 18px;
}

.script-readout {
  border: 1px solid var(--line-strong);
  background: var(--bg);
  padding: 14px;
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.82rem;
  line-height: 1.6;
  color: var(--ink);
  min-height: 104px;
  margin: 12px 0;
  overflow-wrap: anywhere;
}

.ticket-card {
  border: 1px solid var(--line);
  background: var(--bg);
  padding: 13px;
  cursor: pointer;
  margin-bottom: 10px;
}
.ticket-card.active {
  border-color: var(--accent);
  background: var(--accent-soft);
}

.metrics-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1px;
  background: var(--line);
  border: 1px solid var(--line);
  margin: 16px 0;
}
@media (min-width: 480px) {
  .metrics-grid { grid-template-columns: repeat(3, 1fr); }
}
.metric-cell {
  background: var(--bg-panel);
  padding: 12px 14px;
}
.metric-cell small {
  display: block;
  font-family: 'JetBrains Mono', monospace;
  font-size: 10px;
  color: var(--ink-sec);
  text-transform: uppercase;
}
.metric-cell strong {
  display: block;
  font-size: 1.04rem;
  font-weight: 800;
  margin-top: 3px;
}

input[type="range"] {
  width: 100%;
  accent-color: var(--accent);
  cursor: pointer;
  padding: 0;
  border: none;
  background: transparent;
}

.voktria-stencil-pill {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 4px 10px;
  font-family: 'JetBrains Mono', monospace;
  font-size: 10.5px;
  font-weight: 700;
  border: 1px solid var(--accent);
  background: var(--accent-soft);
  color: var(--accent);
}

.voktria-iframe-wrap {
  width: 100%;
  height: 82dvh;
  min-height: 620px;
  border: 1px solid var(--line-strong);
  background: #080809;
}
.voktria-iframe-wrap iframe {
  width: 100%;
  height: 100%;
  border: none;
  display: block;
}

.voktria-arch-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 12px;
  margin-top: 12px;
}
@media (min-width: 680px) {
  .voktria-arch-grid { grid-template-columns: 1fr 1fr; }
}
.voktria-arch-box {
  border: 1px solid var(--line-strong);
  background: var(--bg);
  padding: 14px;
}

.footer-nav {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}
.footer-nav a {
  color: var(--ink-sec);
  text-decoration: none;
  font-weight: 700;
}
.footer-nav a:hover { color: var(--accent); }

.mobile-dock {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 85;
  background: var(--bar-glass);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border-top: 1px solid var(--line-strong);
  padding: 6px 6px calc(6px + env(safe-area-inset-bottom, 0px));
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 3px;
}
@media (min-width: 1120px) {
  .mobile-dock { display: none; }
}

.dock-link {
  text-decoration: none;
  color: var(--ink-sec);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  padding: 5px 2px;
  border-radius: 4px;
  font-family: 'JetBrains Mono', monospace;
  font-size: 9px;
  font-weight: 700;
  text-align: center;
}
.dock-link span {
  max-width: 100%;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.dock-link svg { width: 16px; height: 16px; flex-shrink: 0; }
.dock-link.active {
  color: var(--accent);
  background: var(--accent-soft);
}

.modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 110;
  background: rgba(5, 6, 8, 0.88);
  display: none;
  align-items: center;
  justify-content: center;
  padding: 16px;
}
.modal-overlay.open { display: flex; }

.modal-window {
  width: 100%;
  max-width: 920px;
  max-height: 90dvh;
  overflow-y: auto;
  background: var(--bg-panel);
  border: 1px solid var(--line-strong);
  padding: 18px;
}

.toast-bar {
  position: fixed;
  top: 106px;
  left: 16px;
  right: 16px;
  max-width: 380px;
  margin: 0 auto;
  z-index: 120;
  background: var(--ink);
  color: var(--bg);
  border-left: 4px solid var(--accent);
  padding: 10px 14px;
  font-family: 'JetBrains Mono', monospace;
  font-size: 11.5px;
  font-weight: 700;
  display: none;
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.45);
}
.toast-bar.show { display: block; }

.site-footer-bar { padding: 20px clamp(14px, 4vw, 38px); background: var(--bg-panel); border-bottom: none; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; font-size: 11px; color: var(--ink-sec); }
.site-footer-bar strong { color: var(--ink); }

.osiris-logo-dark { display: block; height: 28px; width: auto; flex-shrink: 0; }
.osiris-logo-light { display: none; height: 28px; width: auto; flex-shrink: 0; }
[data-theme="light"] .osiris-logo-dark { display: none; }
[data-theme="light"] .osiris-logo-light { display: block; }
.osiris-footer-brand { display: inline-flex; align-items: center; gap: 10px; text-decoration: none; }
.osiris-footer-brand img { height: 24px; }
