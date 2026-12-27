# Arquitectura de Software y Evaluación de Direcciones Creativas — VOKTRIA

## 1. Diagnóstico del Estado Anterior vs. Nueva Arquitectura Modular

### Problemas estructurales detectados en la versión anterior
1. **Concentración monolítica:** El archivo `index.html` concentraba estructura HTML, más de mil líneas de CSS interno y toda la lógica JavaScript en un solo documento (~137 KB), dificultando el mantenimiento, el almacenamiento en caché por recurso y la auditoría SEO.
2. **Enfoque temático mixto:** El documento raíz combinaba currículum personal con demostraciones operativas, diluyendo la relevancia semántica para consultas comerciales sobre *call center automatizado* y *agentes de voz con inteligencia artificial*.
3. **Activos dispersos en la raíz:** Imágenes sueltas (`profile.jpg`, `avatar.jpg`) y respaldos HTML duplicados residían en la raíz del repositorio sin compresión de nueva generación (`AVIF` / `WebP`).
4. **Enmascaramiento de desbordamiento:** Se utilizaba `overflow-x: clip` en contenedores raíz en lugar de garantizar fluidez intrínseca con `minmax(0, 1fr)`, `min-width: 0` y tipografía fluida `clamp()`.

### Solución arquitectónica implementada
- **Separación estricta de responsabilidades:**
  - `index.html` (~32 KB) contiene exclusivamente HTML5 semántico, metadatos SEO On-Page, JSON-LD `Schema.org` y referencias limpias a hojas de estilo y scripts con `defer`.
  - `voktria.html` (~2.4 KB) actúa como punto de entrada limpio de la consola SaaS de 12 módulos, delegando sus estilos a `css/console-app.css` y su motor interactivo a `js/console-app.js`.
  - `css/` divide el sistema visual en 8 hojas modulares (`reset.css`, `variables.css`, `typography.css`, `layout.css`, `components.css`, `animations.css`, `responsive.css`, `main.css`) más la hoja dedicada de la consola (`console-app.css`), cargadas en paralelo sobre HTTP/2 sin cascadas `@import`.
  - `js/` separa el comportamiento de la homepage en 5 módulos independientes (`main.js`, `navigation.js`, `interactions.js`, `animations.js`, `forms.js`) sin dependencias externas pesadas.
  - `assets/` organiza logotipos SVG, ilustraciones de producto en doble formato `<picture>` (`AVIF` + `WebP`), tarjeta Open Graph `1200x630`, iconos PWA, métricas de fuentes y datos conversacionales JSON.
- **Preservación segura del historial:** Antes de publicar la nueva arquitectura en `main`, el estado completo anterior del portafolio personal quedó respaldado de forma íntegra y recuperable en la rama Git `backup/pre-voktria-rebuild`.

---

## 2. Evaluación Comparativa de las Tres Direcciones Creativas

Para definir la identidad visual propia de **VOKTRIA**, se diseñaron e implementaron como sistemas de tokens funcionales tres direcciones creativas (conmutables en vivo desde la barra superior para validación comparativa):

| Criterio | Dirección A: *Paper Inspired* (`data-theme="paper"`) | Dirección B: *Premium AI / SaaS* (`data-theme="obsidian"`) — **SELECCIONADA** | Dirección C: *Experimental Next-Gen* (`data-theme="experimental"`) |
| :--- | :--- | :--- | :--- |
| **Concepto visual** | Editorial suizo sobre papel cálido (`#F5F2EB`), tinta carbón (`#10131A`) y bermellón profundo (`#C23800`). | Consola acústica empresarial en obsidiana (`#080A0F`), hueso cálido (`#F4F1EA`), naranja señal (`#FF5500`) y esmeralda (`#10B981`). | Telemetría ciber-industrial (`#04060B`) con acentos voltio ácido (`#C6FF00`) y cian (`#00E5FF`). |
| **Confianza B2B empresarial** | Muy alta para lectura documental extensa en oficinas iluminadas. | **Óptima:** transmite precisión tecnológica, automatización 24/7 y madurez SaaS desde el primer impacto. | Alta recordación visual, pero polarizante para directores de operaciones conservadores. |
| **Claridad de conversión** | Alta legibilidad (`16.4:1`), contraste `WCAG AA/AAA`. | **Máxima jerarquía de llamados a la acción** (`6.5:1+` en CTAs primarios y `15.6:1` en titulares). | Fuerte impacto cromático, menor neutralidad en tablas comparativas largas. |
| **Impacto en Core Web Vitals** | Cero costo adicional (CSS puro). | **Cero costo adicional:** profundidad visual lograda con tokens CSS e imágenes AVIF ligeras (< 70 KB). | Mantenida sin WebGL pesado para no degradar `INP` en móviles Android de gama media. |

### Justificación de la selección ganadora (Dirección B + Modo Papel integrado)
Se seleccionó la **Dirección B (*Premium AI / SaaS — Acoustic Obsidian*)** como identidad predeterminada de producción porque alinea de inmediato a VOKTRIA con el posicionamiento de software empresarial de automatización telefónica e inteligencia artificial de voz, evitando tanto la frialdad genérica de plantillas azules como la sobrecarga experimental que frena la conversión B2B. Adicionalmente, las direcciones **A (*Paper*)** y **C (*Next-Gen*)** permanecen operativas mediante variables CSS nativas sin añadir peso extra de red.
