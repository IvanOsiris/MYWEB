# Despliegue, Core Web Vitals y Analítica Digital — VOKTRIA

## 1. Despliegue en GitHub Pages

El proyecto se despliega automáticamente desde la rama `main` del repositorio `IvanOsiris/MYWEB` mediante el pipeline oficial `pages-build-deployment` de GitHub Pages:

- **Portada comercial VOKTRIA:** `https://ivanosiris.github.io/MYWEB/`
- **Consola SaaS interactiva (12 módulos):** `https://ivanosiris.github.io/MYWEB/voktria.html`
- **Rama de respaldo histórico:** `backup/pre-voktria-rebuild` (conserva intacto el estado previo a la reestructuración modular).

Todas las rutas a hojas de estilo (`./css/...`), scripts (`./js/...`), manifiesto (`./manifest.webmanifest`) e imágenes (`./assets/...`) utilizan rutas relativas limpias para funcionar tanto en subruta de GitHub Pages (`/MYWEB/`) como en un dominio raíz propio sin romper enlaces.

---

## 2. Optimización de Rendimiento y Core Web Vitals

| Métrica | Objetivo Google CWV | Estrategia Implementada en VOKTRIA |
| :--- | :--- | :--- |
| **LCP** (*Largest Contentful Paint*) | `<= 2.5 s` | `<link rel="preload" as="image" type="image/avif" fetchpriority="high">` sobre `voktria-voice-core.avif` (~68 KB), hojas CSS ligeras sin `@import` y cero librerías JS que bloqueen el hilo principal en el renderizado inicial. |
| **INP** (*Interaction to Next Paint*) | `<= 200 ms` | Scripts modulares con `defer` (< 22 KB totales en la portada), manejadores de eventos delegados/ligeros sin re-renderizados costosos y animaciones limitadas a propiedades `transform` y `opacity`. |
| **CLS** (*Cumulative Layout Shift*) | `<= 0.1` | Atributos explícitos `width` y `height` + `aspect-ratio` en todas las imágenes, contenedores de métricas con altura reservada y `@font-face` con `size-adjust` (`assets/fonts/font-metrics.css`). |

> **Nota sobre métricas de laboratorio vs. campo (CrUX):** Las mediciones locales o de Lighthouse reflejan condiciones simuladas de laboratorio; las métricas reales de usuarios (*Field Data* en Search Console / PageSpeed Insights) se acumulan durante una ventana móvil de 28 días una vez que el sitio recibe tráfico orgánico real.

---

## 3. Activación Futura de Google Tag Manager, GA4 y Google Ads

Siguiendo buenas prácticas de calidad de datos, **no se inyectaron identificadores ficticios** (`GTM-XXXX` ni `G-XXXX`). Sin embargo, `js/main.js`, `js/interactions.js` y `js/forms.js` ya emiten eventos estructurados hacia `window.dataLayer`:

- `generate_lead` (envío validado del formulario B2B por WhatsApp o correo, incluyendo `channel` y `volume_tier`).
- `contact_whatsapp_click` (clic en botones WhatsApp hacia `+525650208544` con ubicación del CTA `location`).
- `contact_phone_click` (clic en enlaces telefónicos `tel:+525650208544`).
- `voice_demo_start` (reproducción del simulador de voz IA con escenario e idioma).
- `roi_calculator_interact` (ajuste de volumen mensual y líneas simultáneas en la calculadora).
- `open_console_demo` (apertura de la consola completa `voktria.html`).

### Cómo activar la medición cuando tengas tu ID real
1. Crea un contenedor web en **Google Tag Manager** (o una propiedad **Google Analytics 4**).
2. Pega el fragmento oficial de GTM con tu identificador real dentro del `<head>` de `index.html` y `voktria.html`.
3. En GTM, crea activadores de tipo **Evento personalizado** con los nombres anteriores (`generate_lead`, `contact_whatsapp_click`, `contact_phone_click`) para enviarlos a GA4 y marcarlos como conversiones primarias cuando inicies campañas en Google Ads.
