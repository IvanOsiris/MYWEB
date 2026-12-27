# Registro de Cambios (CHANGELOG) — VOKTRIA

Todos los cambios relevantes sobre el repositorio `IvanOsiris/MYWEB` se documentan de forma cronológica verificable.

## [Fase 3 — v6.2.0] — 2026-12-26
### Añadido
- **Nuevas páginas comerciales Hub & Spoke:**
  - `soluciones-crm-tickets-sla.html` (CRM 360 integrado, gestión de tickets y control SLA).
  - `soluciones-capacitacion-qa-agentes.html` (Simulador de llamadas con IA, entrenamiento bilingüe y rúbrica QA de 4 ejes).
  - `contacto.html` (Página de contacto profesional B2B, diagnóstico operativo con aviso de privacidad transparente y matriz de madurez tecnológica en 3 etapas).
- **CRO Móvil y Privacidad Analítica (`Bloques 4 y 7`):**
  - Barra inferior móvil de acción rápida (`.mobile-sticky-cta`) hacia WhatsApp oficial (`+525650208544`) y formulario de diagnóstico.
  - Gestor de consentimiento analítico compatible con *Google Consent Mode v2* (`analytics_storage: denied` por defecto hasta aceptación explícita) y captura limpia de atribución UTM (`utm_source`, `utm_medium`, `utm_campaign`, página de aterrizaje) en `js/main.js`.
- **Imágenes Responsive (`Bloque 6`):** Variantes móviles `-560w.jpg` y `-280w.jpg` con `srcset` y `sizes` para reducir 152 KiB de transferencia en smartphones.
- **Documentación empresarial (`Bloque 8`):** `docs/search-console.md`, `docs/CHANGELOG.md`, `docs/roadmap-comercial.md` y `docs/maintenance-checklist.md`.

### Mejorado y Corregido
- **Enriquecimiento completo de las 3 verticales iniciales** (`soluciones-ventas-retencion.html`, `soluciones-ecommerce-logistica.html`, `soluciones-b2b-bilingue.html`) con diagnóstico de problema/solución, proceso de implementación en 4 etapas, preguntas frecuentes auténticas (`FAQPage` en JSON-LD), Twitter Cards y migas de pan visibles.
- **Corrección WCAG 2.5.3 (*Label in Name*):** Eliminado `aria-label` discrepante en `.brand-link` detectado mediante auditoría real con Google Lighthouse 11.7.1.
- **Unificación canónica interna:** Reemplazadas las referencias `./index.html` por `./` en todas las páginas y `manifest.webmanifest` para evitar división de rastreo `/index.html` vs `/`.
- **Consistencia de marca en `voktria.html`:** Título corporativo alineado a VOKTRIA, Open Graph, Twitter Cards y marcado `WebApplication`.
- **`sitemap.xml`:** Ampliado de 5 a **8 URLs canónicas comerciales**.

## [Fase 2 — v6.1.0] — 2026-12-26 (PR #2 · `ba644e0`)
### Añadido
- Primer clúster vertical (`soluciones-ventas-retencion.html`, `soluciones-ecommerce-logistica.html`, `soluciones-b2b-bilingue.html`), página `404.html` (`noindex, follow`) y actualización de metadatos *About* del repositorio en GitHub.

## [Fase 1 — v6.0.0] — 2026-12-26 (PR #1 · `e5ed212`)
### Transformado
- Respaldo íntegro del portafolio previo en rama `backup-pre-voktria-rebuild` (`a972753`).
- Reconstrucción modular completa del repositorio (`css/` en 8 hojas, `js/` en 5 módulos, `assets/`, `docs/`, `robots.txt`, `sitemap.xml`, `manifest.webmanifest`), nueva identidad visual con 3 direcciones creativas funcionales y actualización integral al teléfono oficial `+525650208544` (`5650208544`).
