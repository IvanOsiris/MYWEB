/* ==========================================================================
   OSIRIS DIGITAL — CONVERSION LANDING STYLESHEET (css/soluciones.css)
   100% Native CSS3 · Strict Mobile-First (320px+) · Zero Frameworks
   Inherits OSIRIS v3.0 Identity Tokens (Dark & Warm Light Parity)
   ========================================================================== */

:root,
[data-theme="dark"] {
  --bg: #0A0B0E;
  --bg-panel: #111319;
  --bg-elev: #171A23;
  --bg-input: #0D0F14;
  --ink: #F4F1EA;
  --ink-sec: #A0A8B6;
  --ink-dim: #7D8797;
  --line: rgba(244, 241, 234, 0.12);
  --line-strong: rgba(244, 241, 234, 0.26);
  --accent: #FF5500;
  --accent-hover: #FF6B22;
  --accent-ink: #0A0B0E;
  --accent-soft: rgba(255, 85, 0, 0.13);
  --emerald: #10B981;
  --emerald-soft: rgba(16, 185, 129, 0.14);
  --bar-glass: rgba(10, 11, 14, 0.94);
}

[data-theme="light"] {
  --bg: #F5F2EB;
  --bg-panel: #FFFFFF;
  --bg-elev: #EAE5DA;
  --bg-input: #FFFFFF;
  --ink: #111318;
  --ink-sec: #334155;
  --ink-dim: #526075;
  --line: rgba(17, 19, 24, 0.13);
  --line-strong: rgba(17, 19, 24, 0.28);
  --accent: #D94300;
  --accent-hover: #B83800;
  --accent-ink: #FFFFFF;
  --accent-soft: rgba(217, 67, 0, 0.10);
  --emerald: #047857;
  --emerald-soft: rgba(4, 120, 87, 0.11);
  --bar-glass: rgba(245, 242, 235, 0.95);
}

*,
*::before,
*::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

html {
  scroll-behavior: smooth;
  overflow-x: clip;
  -webkit-text-size-adjust: 100%;
}

body {
  min-height: 100vh;
  overflow-x: clip;
  background-color: var(--bg);
  color: var(--ink);
  font-family: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  line-height: 1.55;
}

a,
button,
input,
select {
  font-family: inherit;
  touch-action: manipulation;
}

a:focus-visible,
button:focus-visible,
input:focus-visible,
select:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}

.lp-shell {
  width: 100%;
  max-width: 1180px;
  margin: 0 auto;
  padding: 0 1rem;
}

/* Topbar without distraction links */
.lp-topbar {
  position: sticky;
  top: 0;
  z-index: 40;
  background: var(--bar-glass);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--line);
}

.lp-topbar-inner {
  min-height: 3.6rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.lp-brand {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  color: var(--ink);
  text-decoration: none;
  font-size: 0.92rem;
  letter-spacing: 0.03em;
  min-width: 0;
}

.lp-brand-mark {
  flex-shrink: 0;
  width: 1.9rem;
  height: 1.9rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--accent);
  color: var(--accent-ink);
  font-family: "JetBrains Mono", monospace;
  font-weight: 800;
  font-size: 0.78rem;
  border-radius: 0.35rem;
}

.lp-brand-text {
  white-space: nowrap;
}

.lp-controls {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  flex-shrink: 0;
}

.lp-chip-btn {
  flex-shrink: 0;
  background: var(--bg-panel);
  color: var(--ink-sec);
  border: 1px solid var(--line-strong);
  border-radius: 0.4rem;
  padding: 0.38rem 0.55rem;
  font-family: "JetBrains Mono", monospace;
  font-size: 0.72rem;
  font-weight: 700;
  cursor: pointer;
}

.lp-chip-btn:hover {
  color: var(--ink);
  border-color: var(--accent);
}

/* Buttons */
.lp-btn {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  text-decoration: none;
  font-weight: 700;
  font-size: 0.95rem;
  padding: 0.82rem 1.2rem;
  border-radius: 0.5rem;
  border: 1px solid transparent;
  cursor: pointer;
  transition: background-color 0.16s ease, border-color 0.16s ease, transform 0.12s ease;
}

.lp-btn-sm {
  font-size: 0.78rem;
  padding: 0.42rem 0.72rem;
}

.lp-btn-block {
  width: 100%;
}

.lp-btn-primary {
  background: var(--accent);
  color: var(--accent-ink);
}

.lp-btn-primary:hover {
  background: var(--accent-hover);
}

.lp-btn-ghost {
  background: transparent;
  color: var(--ink);
  border-color: var(--line-strong);
}

.lp-btn-ghost:hover {
  border-color: var(--accent);
}

.lp-btn-outline {
  background: var(--bg-elev);
  color: var(--ink);
  border-color: var(--line-strong);
  width: 100%;
}

.lp-btn-outline:hover {
  border-color: var(--accent);
}

/* Hero & Message Match */
.lp-hero {
  padding: 1.8rem 0 2.4rem;
  border-bottom: 1px solid var(--line);
}

.lp-hero-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.6rem;
}

.lp-eyebrow {
  font-family: "JetBrains Mono", monospace;
  font-size: 0.73rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: var(--accent);
  margin-bottom: 0.65rem;
  text-transform: uppercase;
}

.lp-title {
  font-size: clamp(1.55rem, 5.2vw, 2.55rem);
  line-height: 1.16;
  font-weight: 800;
  letter-spacing: -0.02em;
  margin-bottom: 0.9rem;
}

.lp-lead {
  color: var(--ink-sec);
  font-size: 1rem;
  margin-bottom: 1.15rem;
}

.lp-switcher {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
  margin-bottom: 1.2rem;
}

.lp-tab {
  flex-shrink: 0;
  background: var(--bg-panel);
  color: var(--ink-sec);
  border: 1px solid var(--line);
  border-radius: 999px;
  padding: 0.42rem 0.78rem;
  font-size: 0.78rem;
  font-weight: 700;
  cursor: pointer;
}

.lp-tab.is-active {
  background: var(--accent-soft);
  color: var(--ink);
  border-color: var(--accent);
}

.lp-proof-list {
  list-style: none;
  display: grid;
  gap: 0.6rem;
  margin-bottom: 1.35rem;
}

.lp-proof-list li {
  position: relative;
  padding-left: 1.25rem;
  font-size: 0.92rem;
  color: var(--ink-sec);
}

.lp-proof-list li::before {
  content: "▸";
  position: absolute;
  left: 0;
  top: 0;
  color: var(--accent);
  font-weight: 800;
}

.lp-proof-list strong {
  color: var(--ink);
}

.lp-hero-actions {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}

/* Quick Diagnostic Card */
.lp-form-card {
  background: var(--bg-panel);
  border: 1px solid var(--line-strong);
  border-radius: 0.85rem;
  padding: 1.25rem;
}

.lp-badge-live {
  display: inline-block;
  background: var(--emerald-soft);
  color: var(--emerald);
  font-family: "JetBrains Mono", monospace;
  font-size: 0.7rem;
  font-weight: 700;
  padding: 0.22rem 0.55rem;
  border-radius: 999px;
  margin-bottom: 0.5rem;
}

.lp-form-title {
  font-size: 1.2rem;
  font-weight: 800;
  margin-bottom: 0.35rem;
}

.lp-form-sub {
  font-size: 0.86rem;
  color: var(--ink-sec);
  margin-bottom: 1rem;
}

.lp-form {
  display: grid;
  gap: 0.85rem;
}

.lp-field {
  display: grid;
  gap: 0.35rem;
}

.lp-field label {
  font-size: 0.82rem;
  font-weight: 700;
  color: var(--ink);
}

.lp-field input,
.lp-field select {
  width: 100%;
  font-size: 16px;
  padding: 0.72rem 0.8rem;
  background: var(--bg-input);
  color: var(--ink);
  border: 1px solid var(--line-strong);
  border-radius: 0.45rem;
}

.lp-form-note {
  font-size: 0.76rem;
  color: var(--ink-dim);
  text-align: center;
}

/* Packages Section */
.lp-packages,
.lp-demos {
  padding: 2.3rem 0;
  border-bottom: 1px solid var(--line);
}

.lp-sec-head {
  margin-bottom: 1.4rem;
}

.lp-sec-title {
  font-size: clamp(1.3rem, 3.8vw, 1.85rem);
  font-weight: 800;
  line-height: 1.22;
}

.lp-cards-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1rem;
}

.lp-card {
  background: var(--bg-panel);
  border: 1px solid var(--line);
  border-radius: 0.8rem;
  padding: 1.25rem;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 1rem;
}

.lp-card-featured,
.lp-card.is-highlighted {
  border-color: var(--accent);
  box-shadow: 0 0 0 1px var(--accent-soft);
}

.lp-card-tag {
  display: inline-block;
  font-family: "JetBrains Mono", monospace;
  font-size: 0.72rem;
  font-weight: 700;
  color: var(--accent);
  margin-bottom: 0.4rem;
}

.lp-card-title {
  font-size: 1.12rem;
  font-weight: 800;
  margin-bottom: 0.55rem;
}

.lp-card-desc {
  font-size: 0.9rem;
  color: var(--ink-sec);
  margin-bottom: 0.85rem;
}

.lp-card-list {
  list-style: none;
  display: grid;
  gap: 0.45rem;
  margin-bottom: 0.6rem;
}

.lp-card-list li {
  position: relative;
  padding-left: 1.15rem;
  font-size: 0.86rem;
  color: var(--ink-sec);
}

.lp-card-list li::before {
  content: "✓";
  position: absolute;
  left: 0;
  top: 0;
  color: var(--emerald);
  font-weight: 800;
}

.lp-card-foot {
  display: grid;
  gap: 0.6rem;
  padding-top: 0.75rem;
  border-top: 1px solid var(--line);
}

.lp-delivery {
  font-family: "JetBrains Mono", monospace;
  font-size: 0.74rem;
  color: var(--ink-dim);
}

/* Live Software Proof Grid */
.lp-demos-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 0.85rem;
}

.lp-demo-tile {
  display: grid;
  gap: 0.35rem;
  padding: 1.1rem;
  background: var(--bg-panel);
  border: 1px solid var(--line);
  border-radius: 0.75rem;
  text-decoration: none;
  color: var(--ink);
  transition: border-color 0.16s ease;
}

.lp-demo-tile:hover {
  border-color: var(--accent);
}

.lp-demo-kicker {
  font-family: "JetBrains Mono", monospace;
  font-size: 0.69rem;
  font-weight: 700;
  color: var(--accent);
}

.lp-demo-name {
  font-size: 1.02rem;
  font-weight: 800;
}

.lp-demo-meta {
  font-size: 0.86rem;
  color: var(--ink-sec);
}

/* Footer */
.lp-footer {
  padding: 1.5rem 0 2.2rem;
  font-size: 0.84rem;
  color: var(--ink-sec);
}

.lp-footer-inner {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.lp-footer-links {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
}

.lp-footer-links a {
  color: var(--ink);
  text-decoration: none;
  font-weight: 600;
}

.lp-footer-links a:hover {
  color: var(--accent);
}

/* Progressive Mobile-First Scaling (@media min-width ONLY) */
@media (min-width: 640px) {
  .lp-shell {
    padding: 0 1.5rem;
  }

  .lp-hero-actions {
    flex-direction: row;
    flex-wrap: wrap;
  }

  .lp-demos-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .lp-footer-inner {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }
}

@media (min-width: 960px) {
  .lp-hero {
    padding: 3rem 0 3.4rem;
  }

  .lp-hero-grid {
    grid-template-columns: minmax(0, 1.25fr) minmax(340px, 0.85fr);
    align-items: start;
    gap: 2.2rem;
  }

  .lp-cards-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (prefers-reduced-motion: reduce) {
  html {
    scroll-behavior: auto;
  }

  .lp-btn,
  .lp-demo-tile {
    transition: none;
  }
}
