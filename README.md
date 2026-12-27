# Iván Osiris — Web Apps, Sistemas con IA & Contenido Digital (`MYWEB`)

Repositorio oficial del portafolio profesional de **Iván Osiris Olguín Becerra** (`WEB APPS · AI · DIGITAL MEDIA`) y sus aplicaciones web independientes desplegadas sobre **GitHub Pages**.

- **Portafolio Principal (Marca Personal — Raíz `/`):** `https://ivanosiris.github.io/MYWEB/`
- **AI Captions Studio (Web App Independiente & PWA):** `https://ivanosiris.github.io/MYWEB/ai-captions-studio.html`
- **VOKTRIA OS·5.0 (Consola Interactiva de 12 Módulos):** `https://ivanosiris.github.io/MYWEB/voktria.html`
- **VOKTRIA Sitio Comercial (`/voktria/`):** `https://ivanosiris.github.io/MYWEB/voktria/`
- **Contacto Directo:** `ivanolguin333@gmail.com` · `+52 56 5020 8544` · YouTube `@osiris7998`

---

## Pilares del Ecosistema

1. **Construcción de Aplicaciones & Herramientas Web (`Full-Stack / Micro-Apps`):** Aplicaciones interactivas en tiempo real, herramientas offline-first, PWAs instalables y automatización de flujos operativos.
2. **Contenido Digital & Tooling Creativo (`@osiris7998 / Growth`):** Producción audiovisual de alta retención respaldada por software propio de subtitulado palabra por palabra, generación vectorial y páginas orientadas a conversión.
3. **Evaluación Técnica & Flujos de Inteligencia Artificial (`AI QA`):** Auditoría técnica en tiempo real de modelos conversacionales de voz y texto (*Productive Playhouse · Upwork*), validación factual, adherencia a instrucciones y privacidad (PII).

---

## Inventario de Superficies Publicadas (10 URLs Canónicas en `sitemap.xml`)

| Ruta en Producción | Rol dentro del Ecosistema | Descripción Técnica |
| :--- | :--- | :--- |
| `/` (`index.html`) | **Portafolio Principal (Marca Personal)** | Perfil profesional bilingüe (`ES / EN`), secciones `Inicio → Qué Hago → Portafolio → Trayectoria → Contacto`, Micro-Apps Web y credencial Google Actívate (`FHL W57 T6K`). |
| `/ai-captions-studio.html` | **Proyecto Independiente: AI Captions Studio** | Aplicación web PWA de subtitulado sincronizado palabra por palabra, DSP Web Audio, quemado de video en navegador (`MediaRecorder`) y exportación `.ZIP` para CapCut y PowerDirector. |
| `/voktria.html` | **Proyecto Independiente: VOKTRIA OS·5.0** | Consola SaaS interactiva de 12 módulos en tiempo real (estética *Swiss Tactical × Hardware OS*, telemetría, CRM 360, Tickets SLA, Web Audio DSP y QA). |
| `/voktria/` | **Subsitio Comercial B2B VOKTRIA** | Hub comercial y arquitectura SEO Hub & Spoke separada del portafolio principal. |
| `/voktria/soluciones-*.html` | **5 Verticales Especializadas VOKTRIA** | Ventas y Retención, E-Commerce y Logística, B2B Bilingüe, CRM/Tickets SLA y Capacitación/QA. |
| `/voktria/contacto.html` | **Diagnóstico & Matriz de Madurez** | Flujo de contacto B2B y matriz transparente de capacidades. |
| `/404.html` | **Recuperación de Rutas (`noindex`)** | Navegación directa hacia el Portafolio Principal, AI Captions Studio o VOKTRIA. |

---

## Estructura Modular del Repositorio

```text
MYWEB/
├── index.html                        # Portafolio principal de Iván Osiris (ES / EN)
├── css/
│   ├── portfolio.css                 # Hoja modular exclusiva del portafolio principal
│   └── [reset, variables, layout...] # Hojas modulares compartidas por /voktria/ y 404.html
├── js/
│   ├── portfolio.js                  # Enrutador, i18n ES/EN, filtros, modales y Micro-Apps del portafolio
│   └── [main, navigation, forms...]  # Módulos JS del subsitio /voktria/
├── ai-captions-studio.html           # Web App independiente AI Captions Studio
├── ai-captions-sw.js                 # Service Worker con alcance acotado exclusivamente a AI Captions Studio
├── captions-pwa/                     # Manifiesto W3C e iconos PNG (192/512) + SVG para instalación Android PWA
│   ├── manifest.webmanifest
│   ├── icon.svg
│   ├── icon-192.png
│   ├── icon-512.png
│   └── sw.js
├── voktria.html                      # Consola interactiva independiente VOKTRIA OS·5.0 (12 módulos)
├── voktria/                          # Subsitio comercial independiente de VOKTRIA (7 páginas HTML)
├── assets/                           # Imágenes de portafolio, logotipos SVG, iconos y escenarios JSON
├── docs/                             # Documentación de arquitectura, SEO, despliegue y CHANGELOG
├── 404.html                          # Página de rescate 404 con acceso a los proyectos independientes
├── robots.txt                        # Directivas de rastreo para motores de búsqueda
└── sitemap.xml                       # 10 URLs canónicas activas en HTTPS
```

---

## Ejecución Local para Desarrollo

```bash
python3 -m http.server 8080
```

- Portafolio Principal: `http://localhost:8080/`
- AI Captions Studio: `http://localhost:8080/ai-captions-studio.html`
- VOKTRIA OS·5.0: `http://localhost:8080/voktria.html`
