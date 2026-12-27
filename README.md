# VOKTRIA — Plataforma de Call Center Automatizado, Agentes de Voz con IA y CRM 360

Sitio comercial B2B, arquitectura SEO Hub & Spoke y entorno demostrativo interactivo de **VOKTRIA**, plataforma enfocada en **automatización de call centers, atención telefónica 24/7 con agentes de voz con inteligencia artificial bilingües (ES/EN), consola CTI, CRM 360, tickets con SLA, capacitación de agentes y supervisión QA**.

- **Sitio en Producción (GitHub Pages):** `https://ivanosiris.github.io/MYWEB/`
- **Consola SaaS Interactiva (12 Módulos):** `https://ivanosiris.github.io/MYWEB/voktria.html`
- **Diagnóstico B2B y Estado Técnico:** `https://ivanosiris.github.io/MYWEB/voktria/contacto.html`
- **Teléfono y WhatsApp Comercial Oficial:** `56 5020 8544` (`+525650208544`)

---

## Inventario Completo de Páginas Publicadas

| Archivo | URL Canónica / Rol | Intención Comercial / Función |
| :--- | :--- | :--- |
| `index.html` | `https://ivanosiris.github.io/MYWEB/` | Hub principal: Call center automatizado, simulador de voz IA en vivo, tonos DTMF Q.23 y calculadora de concurrencia. |
| `soluciones-ventas-retencion.html` | `.../voktria/soluciones-ventas-retencion.html` | Recepción telefónica automatizada, confirmación y reagendado de citas 24/7 para ventas B2B, retención y servicios. |
| `soluciones-ecommerce-logistica.html` | `.../voktria/soluciones-ecommerce-logistica.html` | Atención postventa, estatus de pedidos (WISMO), coordinación de última milla y tickets SLA. |
| `soluciones-b2b-bilingue.html` | `.../voktria/soluciones-b2b-bilingue.html` | Operaciones B2B, nearshoring bilingüe (ES-MX / EN-US), copiloto táctico, Whisper y RBAC. |
| `soluciones-crm-tickets-sla.html` | `.../voktria/soluciones-crm-tickets-sla.html` | CRM 360 integrado a la operación telefónica y matriz de tickets con semáforo SLA. |
| `soluciones-capacitacion-qa-agentes.html` | `.../voktria/soluciones-capacitacion-qa-agentes.html` | Simulador de llamadas con IA para inducción de agentes y auditoría QA sobre 4 ejes. |
| `contacto.html` | `.../voktria/contacto.html` | Página de contacto corporativo B2B, formulario de diagnóstico y matriz transparente de madurez tecnológica. |
| `voktria.html` | `.../voktria.html` | Consola SaaS interactiva navegable con 12 módulos en entorno sandbox etiquetado. |
| `404.html` | *(noindex, follow)* | Recuperación de rutas inexistentes en GitHub Pages hacia el hub y soluciones comerciales. |

---

## Estructura Modular del Repositorio

```text
MYWEB/
├── index.html
├── soluciones-ventas-retencion.html
├── soluciones-ecommerce-logistica.html
├── soluciones-b2b-bilingue.html
├── soluciones-crm-tickets-sla.html
├── soluciones-capacitacion-qa-agentes.html
├── contacto.html
├── voktria.html
├── 404.html
├── README.md
├── .gitignore
├── robots.txt
├── sitemap.xml                       # 8 URLs canónicas comerciales verificadas
├── manifest.webmanifest              # Manifiesto PWA W3C con iconos any y maskable
│
├── assets/
│   ├── fonts/font-metrics.css        # Métricas ajustadas contra saltos CLS
│   ├── icons/                        # favicon.svg, apple-touch-icon.png, icon-192.png, icon-512.png
│   ├── images/
│   │   ├── logo/                     # voktria-logo.svg, voktria-mark.svg
│   │   ├── hero/                     # voktria-voice-core.jpg + variante móvil -560w.jpg
│   │   ├── services/                 # neural-routing.jpg, acoustic-qa-telemetry.jpg + variantes -560w.jpg
│   │   └── general/                  # og-voktria-social.jpg (1200x630), specialist-profile.jpg + -280w.jpg
│   └── media/scenarios.json          # Diálogos estructurados del simulador bilingüe
│
├── css/                              # 8 hojas modulares reutilizadas por todas las páginas comerciales (0 duplicación)
│   ├── reset.css
│   ├── variables.css
│   ├── typography.css
│   ├── layout.css
│   ├── components.css
│   ├── animations.css
│   ├── responsive.css
│   └── main.css
│
├── js/                               # 5 módulos diferidos con Consent Mode v2 y validación accesible
│   ├── main.js
│   ├── navigation.js
│   ├── interactions.js
│   ├── animations.js
│   └── forms.js
│
└── docs/                             # Documentación técnica, SEO y comercial separada del código ejecutable
    ├── architecture.md               # Arquitectura modular y evaluación de 3 direcciones creativas
    ├── seo-strategy.md               # Estrategia Hub & Spoke, palabras clave y Schema.org
    ├── search-console.md             # Guía exacta de verificación e inspección en Google Search Console
    ├── deployment.md                 # Despliegue GitHub Pages, Core Web Vitals y Consent Mode / GA4 / GTM
    ├── CHANGELOG.md                  # Registro cronológico verificable de Fases 1, 2 y 3
    ├── roadmap-comercial.md          # Hoja de ruta técnica y comercial hacia Fase 4 (Backend SaaS real)
    └── maintenance-checklist.md      # Protocolo de control de calidad pre y post-despliegue
```

---

## Instalación y Prueba Local

El repositorio no requiere frameworks pesados ni compilación para ejecutar el sitio comercial y el sandbox:

```bash
git clone https://github.com/IvanOsiris/MYWEB.git
cd MYWEB
python3 -m http.server 8080
```

Abre `http://localhost:8080/` en cualquier navegador moderno. Para consultar guías específicas revisa la carpeta [`docs/`](./docs/).
