# OSIRIS DIGITAL — Plataforma Comercial y Ecosistema de Proyectos (`MYWEB`)

**Software Development | AI Automation | Digital Solutions**  
Estudio tecnológico independiente fundado y dirigido por **Iván Osiris Olguín Becerra**.

> *"Transformamos ideas en soluciones digitales. Desarrollamos software, automatizamos procesos y construimos experiencias tecnológicas para empresas."*

- **Plataforma Comercial Principal:** `https://ivanosiris.github.io/MYWEB/`
- **Contacto Verificado:** `ivanolguin333@gmail.com` · WhatsApp `+52 56 5020 8544` · GitHub `@IvanOsiris` · YouTube `@osiris7998`

## Arquitectura de Rutas y Proyectos Independientes

Cada sistema mantiene su propia identidad, código y URL independiente sin interferir con la plataforma comercial principal:

| Ruta Publicada | Nombre del Sistema | Descripción Funcional |
| :--- | :--- | :--- |
| `/` (`index.html`) | **OSIRIS DIGITAL (Plataforma Comercial)** | Hero comercial, 4 categorías de servicios, 4 verticales por industria, proyectos demostrativos, caso de estudio documentado, 3 paquetes personalizables (`Digital Launch`, `Business Automation`, `Custom Software`), proceso en 5 etapas y sistema de solicitud de cotización B2B. |
| `/voktria.html` | **01 · AURA · VOKTRIA OS·5.0** | Consola interactiva de 12 módulos para Customer Experience (CRM 360, Tickets SLA, Softphone Web Audio DSP, Copiloto IA y Auditoría QA). |
| `/ai-captions-studio.html` | **02 · AI Captions Studio (`Captions Live v3.0`)** | PWA dual con motor neuronal Whisper ONNX en navegador (WebGPU/WASM), timestamps reales por palabra, traducción simultánea independiente y paquetes ZIP para CapCut y PowerDirector. |
| `/hot-topic-knowledge-base.html` | **03 · Hot Topic CS — Knowledge Base & Mini-Agent Solver** | Plataforma bilingüe 100% offline de gestión de conocimiento operativo, verificadores de devolución, calculadora de envíos 8×7 y guiones en 1 clic. |
| `/#micro-apps` | **04 · NEXUS CX — Suite de Micro-Apps & Simulador ROI** | Utilidades interactivas de generación de respuestas con voz (TTS ES/EN), mensajería SMS de seguimiento y modelado dinámico de ingresos recuperables. |
| `/voktria/` | **05 · VOKTRIA VOICE-OS — Portal de Soluciones Verticales CX** | Subsitio comercial B2B de 7 páginas especializado en automatización telefónica con voz IA, simulador en vivo, comparativa ROI y 5 soluciones verticales por industria. |
| `https://ivanosiris.github.io/shopping-intelligence/?hl=es-ES` | **06 · SHOPPING INTELLIGENCE** | Sexto proyecto oficial del ecosistema: plataforma inteligente de investigación, monitoreo automatizado cada 30 min, comparación multitienda GS1/modelo y análisis de productos en MXN (`PWA OSIRIS v3.1`). |
| `/blog/` | **Blog Oficial de OSIRIS DIGITAL** | Publicación editorial independiente con buscador instantáneo, filtros por especialidad, SEO técnico (`BlogPosting` JSON-LD) y arquitectura Web Push aislada. |
| `/Osiris-Digital-Manual-Comercial-y-Mantenimiento.pdf` | **Manual Técnico, de Mantenimiento y Comercial** | Documentación completa de arquitectura, guía paso a paso para editar servicios/proyectos/contactos y estrategia de adquisición de clientes. |

## Estructura Limpia de Archivos Principales

```text
MYWEB/
├── index.html                                           # Plataforma comercial OSIRIS DIGITAL (ES predeterminado + switch EN)
├── css/portfolio.css                                    # Sistema visual Swiss Editorial × B2B Precision (Dark/Light, 360px+)
├── js/portfolio.js                                      # Configuración central, prellenado CRO, formularios e interactividad
├── voktria.html                                         # Proyecto independiente 01: Consola AURA · VOKTRIA OS·5.0
├── voktria/                                             # Subsitio vertical B2B independiente (7 páginas)
├── ai-captions-studio.html                              # Proyecto independiente 02: Captions Live & Video Studio v3.0
├── captions-live/                                       # Módulos CSS/JS/Audio de Captions Live v3.0
├── ai-captions-sw.js                                    # Service Worker PWA aislado exclusivamente a Captions Live
├── hot-topic-knowledge-base.html                        # Proyecto independiente 03: Hot Topic CS KB & Mini-Agent Solver
├── Hot-Topic-KB-Technical-Case-Study.pdf                # Caso técnico PDF del proyecto Hot Topic CS
├── Captions-Live-Technical-Manual.pdf                   # Manual técnico PDF de Captions Live v3.0
├── Osiris-Digital-Manual-Comercial-y-Mantenimiento.pdf  # Manual integral de mantenimiento y ventas de OSIRIS DIGITAL
├── sitemap.xml                                          # Mapa XML con las 14 rutas canónicas indexables
├── robots.txt                                           # Directivas limpias de rastreo para motores de búsqueda
└── 404.html                                             # Página de recuperación con acceso directo a todos los sistemas
```

## Ejecución Local Rápida

```bash
python3 -m http.server 8080
# Abrir http://localhost:8080/index.html
```
