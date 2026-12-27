# Estrategia SEO Integral y Posicionamiento Orgánico — VOKTRIA

## 1. Investigación de Palabras Clave e Intención Comercial

La arquitectura semántica de VOKTRIA fue estructurada alrededor de los grupos de búsqueda reales con mayor intención comercial y de evaluación B2B en el mercado hispanohablante (México, Latinoamérica y operaciones bilingües EE. UU.):

| Clúster Semántico | Palabras Clave Objetivo | Intención de Búsqueda | Sección en `index.html` que Responde la Intención |
| :--- | :--- | :--- | :--- |
| **Producto Principal** | `call center automatizado`, `sistema de call center automatizado` | Transaccional / Comercial directa | `<h1>` Hero principal, `<title>`, meta description y JSON-LD `SoftwareApplication` |
| **Voz Conversacional** | `agentes de voz con inteligencia artificial`, `atención telefónica automatizada` | Investigación comercial B2B | Sección `#capacidades` (Tarjeta 01) + `#simulador` interactivo en navegador |
| **Operación Telefónica** | `automatización de llamadas`, `software de call center` | Comparativa de plataforma | Sección `#capacidades` (`<h2>`), `#comparativa` (Tabla vs. IVR y Call Center Manual) |
| **Ecosistema Corporativo** | `sistemas de comunicación empresarial`, `automatización de atención al cliente` | Evaluación técnica / CTO & Operaciones | Sección `#arquitectura` (CTI, CRM 360, SLA, QA 4-Ejes, RBAC) y `#preguntas-frecuentes` |

---

## 2. Implementación SEO On-Page y Técnica Verificada

1. **Metadatos principales:**
   - `<title>` único de 60 caracteres con palabra clave transaccional al inicio.
   - `<meta name="description">` de 156 caracteres orientada a clic (CTR) con beneficios verificables.
   - `<link rel="canonical" href="https://ivanosiris.github.io/MYWEB/">` en la portada y canónica propia en `voktria.html` para prevenir duplicidad por parámetros UTM o barras finales.
   - Declaración regional `lang="es-MX"` y codificación `UTF-8`.
2. **Jerarquía de encabezados limpia:**
   - Exactamente **un `<h1>`** en `index.html`.
   - Encabezados `<h2>` distribuidos por etapa del embudo de decisión (Capacidades → Simulador en Vivo → Arquitectura → Calculadora/Comparativa → FAQ → Solicitud de Demo).
   - Subtemas `<h3>` para módulos específicos y preguntas de negocio.
3. **Datos estructurados `Schema.org` (JSON-LD `@graph`):**
   - Entidades validadas: `Organization`, `WebSite`, `WebPage`, `SoftwareApplication`, `Service` y `FAQPage`.
   - Teléfono oficial unificado en formato internacional E.164: `+525650208544`.
   - **Ética y cumplimiento Google Search Essentials:** Cero reseñas ficticias (`AggregateRating`), cero certificaciones inventadas y cero afirmaciones comerciales no verificadas.
4. **Rastreo e indexación:**
   - `robots.txt` en raíz permitiendo el rastreo completo del sitio público, excluyendo `/docs/` para no indexar archivos Markdown internos, y declarando el `Sitemap` absoluto.
   - `sitemap.xml` válido bajo el esquema `sitemaps.org/schemas/sitemap/0.9`.

---

## 3. Hoja de Ruta Realista para Competir por Primeras Posiciones en Google

Tener un SEO técnico impecable, Core Web Vitals rápidos y contenido alineado a intención comercial es la **base indispensable**, pero el posicionamiento orgánico real en consultas competitivas B2B depende además de señales externas y autoridad de dominio que deben ejecutarse de forma continua:

1. **Dominio propio comercial (Alta prioridad):** Conectar un dominio dedicado (ej. `voktria.mx` o `voktria-voice.com`) a GitHub Pages mediante registro DNS `A`/`CNAME` y HTTPS automático, configurando redirección 301 cuando aplique. Un dominio propio multiplica la autoridad de marca frente a un subdominio compartido `github.io`.
2. **Alta en Google Search Console:**
   - Registrar la propiedad URL `https://ivanosiris.github.io/MYWEB/` (o el dominio propio).
   - Verificar mediante etiqueta HTML `<meta name="google-site-verification" content="..." />` o DNS TXT.
   - Enviar `https://ivanosiris.github.io/MYWEB/sitemap.xml` e inspeccionar indexación de `/` y `/voktria.html`.
3. **Páginas verticales por industria (Expansión semántica):** Crear páginas específicas bajo `/soluciones/` para sectores de alta conversión (*ventas, prospección y retención*, *logística y e-commerce*, *despachos y cobranza preventiva*, *soporte bilingüe nearshoring*).
4. **Perfil de Negocio en Google y autoridad externa:** Vincular el número oficial `+52 56 5020 8544` en Google Business Profile, directorios de software B2B en México (Capterra MX, ComparaSoftware) y demostraciones en video en YouTube enlazando hacia la URL canónica.
