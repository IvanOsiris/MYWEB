# AURA — Sistema de Call Center Automatizado y Agentes de Voz con IA

Sitio web oficial y plataforma interactiva de demostración SaaS de **AURA**, sistema tecnológico enfocado en la **automatización de call centers, atención telefónica 24/7 con agentes de voz con inteligencia artificial bilingües (ES/EN), consola CTI, CRM 360, control de tickets SLA y supervisión QA**.

- **URL en Producción (GitHub Pages):** `https://ivanosiris.github.io/MYWEB/`
- **Consola SaaS Interactiva (12 Módulos):** `https://ivanosiris.github.io/MYWEB/aura.html`
- **Teléfono y WhatsApp Oficial:** `56 5020 8544` (`+525650208544`)

---

## Arquitectura del Repositorio

El proyecto sigue una arquitectura modular estática sin archivos HTML monolíticos, separando responsabilidades en HTML semántico, hojas de estilo modulares, scripts diferidos, activos multimedia de nueva generación (AVIF/WebP/SVG) y documentación técnica:

```text
MYWEB/
├── index.html                        # Homepage comercial y SEO de AURA (HTML5 semántico limpio)
├── aura.html                         # Punto de entrada limpio de la Consola SaaS AURA CX-OS (12 módulos)
├── README.md                         # Documentación general, operación y mantenimiento
├── .gitignore                        # Protección contra secretos y artefactos temporales
├── robots.txt                        # Directivas de rastreo orgánico y referencia a Sitemap
├── sitemap.xml                       # Mapa XML canónico para Google Search Console
├── manifest.webmanifest              # Manifiesto PWA instalable (Android, iOS, Windows, macOS)
│
├── assets/
│   ├── images/
│   │   ├── logo/                     # Logotipo e isotipo vectoriales (aura-logo.svg, aura-mark.svg)
│   │   ├── hero/                     # Visual LCP principal en AVIF y WebP (aura-voice-core.*)
│   │   ├── services/                 # Visuales de módulos de voz IA y telemetría QA en AVIF y WebP
│   │   └── general/                  # Tarjeta Open Graph 1200x630 (og-aura-social.jpg) y perfil técnico
│   ├── icons/                        # Favicon SVG e iconos PWA (180x180, 192x192, 512x512)
│   ├── fonts/                        # Métricas tipográficas ajustadas para CLS <= 0.01
│   └── media/                        # Escenarios conversacionales bilingües (scenarios.json)
│
├── css/
│   ├── reset.css                     # Reset moderno y foco de teclado WCAG 2.2 AA
│   ├── variables.css                 # Tokens de diseño y soporte para las 3 direcciones creativas
│   ├── typography.css                # Escala tipográfica fluida con clamp()
│   ├── layout.css                    # Contenedores mobile-first, header sticky, grids y footer
│   ├── components.css                # Simulador de voz IA, calculadora operativa, tabla, FAQ y formulario
│   ├── animations.css                # Animaciones GPU-safe con soporte prefers-reduced-motion
│   ├── responsive.css                # Breakpoints probados de 320px a 1920px sin overflow horizontal
│   ├── main.css                      # Utilidades arquitectónicas y reglas de impresión
│   └── console-app.css               # Hoja de estilos compilada de la consola interactiva de 12 módulos
│
├── js/
│   ├── main.js                       # Inicialización, selector de prototipos y puente dataLayer (GTM/GA4/Ads)
│   ├── navigation.js                 # Menú móvil accesible (ARIA, Escape) y observador de secciones
│   ├── interactions.js               # Simulador de llamadas IA (Web Speech + DTMF Q.23) y calculadora
│   ├── animations.js                 # Revelado progresivo IntersectionObserver y reloj de telemetría
│   ├── forms.js                      # Validación accesible de formulario B2B y envío a +525650208544
│   └── console-app.js                # Motor interactivo en navegador de la consola AURA CX-OS
│
└── docs/
    ├── architecture.md               # Decisiones de arquitectura y comparativa de 3 direcciones creativas
    ├── seo-strategy.md               # Investigación de palabras clave, SEO técnico y Schema.org
    └── deployment.md                 # Despliegue en GitHub Pages, Core Web Vitals y activación GA4/GTM
```

---

## Ejecución y Pruebas en Local

Al ser una arquitectura web estática limpia y compatible con GitHub Pages, no requiere servidores Node.js ni bases de datos para ejecutar la homepage ni la demostración sandbox:

```bash
python3 -m http.server 8080
```

Luego abre `http://localhost:8080/` para la página principal y `http://localhost:8080/aura.html` para la consola interactiva de 12 módulos.

---

## Transparencia Técnica (Demo Pública vs. Producción)

- **Entorno público (GitHub Pages):** Opera 100% en el navegador con datos de demostración etiquetados (`SANDBOX`), síntesis local mediante `Web Speech API`, generación acústica `Web Audio API` (tonos DTMF `ITU-T Q.23`) y cero credenciales expuestas.
- **Despliegue empresarial dedicado:** Conecta la capa de aplicación con troncales SIP/WebRTC (Twilio / Genesys Cloud), motores neuronales de voz y persistencia PostgreSQL + Prisma ORM en infraestructura privada del cliente.

---

## Mantenimiento Rápido

- **Actualizar teléfono o WhatsApp:** Editar la constante `OFFICIAL_WA_NUMBER` en `js/forms.js` y los enlaces `tel:+525650208544` / `wa.me/525650208544` en `index.html`.
- **Agregar nuevos escenarios al simulador:** Editar `assets/media/scenarios.json`.
- **Conectar Google Tag Manager / GA4:** Seguir la guía paso a paso en [`docs/deployment.md`](./docs/deployment.md).
