/* ==========================================================================
   OSIRIS DIGITAL — REGISTRO CENTRAL DE ARTÍCULOS DEL BLOG (blog/js/articles-data.js)
   ==========================================================================
   ¿CÓMO PUBLICAR UN ARTÍCULO NUEVO EN 3 PASOS?
   1. Duplica "blog/articles/plantilla-articulo.html" con el nombre de tu nuevo
      artículo, por ejemplo: "blog/articles/mi-nuevo-articulo.html".
   2. Escribe tu contenido dentro de ese archivo HTML.
   3. Agrega un nuevo bloque al inicio de la lista OSIRIS_BLOG_ARTICLES de abajo.
      ¡Listo! Aparecerá automáticamente en la portada del blog, en el buscador,
      en los filtros de categorías y en la sección "Artículos relacionados".
   ========================================================================== */

window.OSIRIS_BLOG_CATEGORIES = [
  "Inteligencia Artificial",
  "Automatización",
  "Desarrollo Web",
  "Software y Aplicaciones",
  "Customer Experience",
  "Tutoriales",
  "Tecnología"
];

window.OSIRIS_BLOG_ARTICLES = [
  {
    id: "art-01",
    slug: "ia-pequena-empresa",
    url: "articles/ia-pequena-empresa.html",
    title: "¿Cómo puede la inteligencia artificial ayudar realmente a una pequeña empresa?",
    subtitle: "Guía práctica para separar la moda tecnológica de las herramientas que sí ahorran horas operativas y mejoran la atención al cliente.",
    description: "Analizamos dónde aporta valor real la inteligencia artificial en una PyME —desde clasificación de consultas hasta asistentes internos— y cuándo conviene combinarla con reglas de negocio claras.",
    primaryCategory: "Inteligencia Artificial",
    categories: ["Inteligencia Artificial", "Tecnología"],
    tags: ["PyMEs", "Agentes de IA", "AURA", "Productividad", "Estrategia B2B"],
    dateISO: "2026-12-27",
    dateDisplay: "27 dic 2026",
    readTime: "7 min de lectura",
    author: "Iván Osiris",
    brand: "OSIRIS DIGITAL",
    coverImage: "images/cover-ia-pymes.svg",
    coverAlt: "Diagrama de inteligencia artificial aplicada a consultas, conocimiento y tareas operativas en una pequeña empresa",
    featured: true
  },
  {
    id: "art-02",
    slug: "automatizacion-empresarial-procesos",
    url: "articles/automatizacion-empresarial-procesos.html",
    title: "Automatización empresarial: cómo reducir tareas repetitivas y ahorrar tiempo",
    subtitle: "Cómo detectar cuellos de botella invisibles y conectar formularios, WhatsApp, correo y registros internos sin perder el trato humano.",
    description: "Un método paso a paso para identificar tareas manuales costosas, estructurar flujos confiables mediante validación y webhooks, y liberar tiempo operativo en equipos comerciales.",
    primaryCategory: "Automatización",
    categories: ["Automatización", "Software y Aplicaciones"],
    tags: ["Flujos de trabajo", "Webhooks", "APIs", "Operaciones", "Eficiencia"],
    dateISO: "2026-12-27",
    dateDisplay: "27 dic 2026",
    readTime: "6 min de lectura",
    author: "Iván Osiris",
    brand: "OSIRIS DIGITAL",
    coverImage: "images/cover-automatizacion.svg",
    coverAlt: "Esquema de cuatro etapas de automatización empresarial desde formulario web hasta CRM y WhatsApp",
    featured: false
  },
  {
    id: "art-03",
    slug: "pagina-web-bonita-vs-conseguir-clientes",
    url: "articles/pagina-web-bonita-vs-conseguir-clientes.html",
    title: "¿Por qué una página web bonita no siempre consigue clientes?",
    subtitle: "Las 5 fallas de arquitectura, mensaje y rendimiento móvil que frenan las ventas, y cómo transformar un sitio informativo en un canal comercial.",
    description: "Revisamos la diferencia entre diseño decorativo y arquitectura de conversión (CRO): claridad de propuesta en 5 segundos, velocidad en Android, pruebas reales y llamados a la acción conectados.",
    primaryCategory: "Desarrollo Web",
    categories: ["Desarrollo Web", "Tutoriales"],
    tags: ["CRO", "Landing Pages", "SEO Técnico", "Conversión B2B", "UX Móvil"],
    dateISO: "2026-12-26",
    dateDisplay: "26 dic 2026",
    readTime: "7 min de lectura",
    author: "Iván Osiris",
    brand: "OSIRIS DIGITAL",
    coverImage: "images/cover-web-conversion.svg",
    coverAlt: "Comparativa visual de arquitectura web orientada a conversión B2B, SEO técnico y experiencia móvil",
    featured: false
  },
  {
    id: "art-04",
    slug: "customer-experience-conocimiento-capacitacion",
    url: "articles/customer-experience-conocimiento-capacitacion.html",
    title: "Customer Experience: cómo organizar el conocimiento y la capacitación de un equipo",
    subtitle: "Lecciones reales desde la operación para centralizar políticas dispersas, acelerar el aprendizaje y evitar respuestas contradictorias.",
    description: "Cómo estructurar una base de conocimiento ágil con buscador instantáneo, árboles de decisión deterministas y guiones bilingües inspirada en sistemas reales de atención al cliente.",
    primaryCategory: "Customer Experience",
    categories: ["Customer Experience", "Software y Aplicaciones"],
    tags: ["Knowledge Base", "Capacitación", "Contact Center", "Soporte", "Sistemas Internos"],
    dateISO: "2026-12-25",
    dateDisplay: "25 dic 2026",
    readTime: "8 min de lectura",
    author: "Iván Osiris",
    brand: "OSIRIS DIGITAL",
    coverImage: "images/cover-cx-knowledge.svg",
    coverAlt: "Arquitectura de base de conocimiento centralizada, Mini-Agent Solver y capacitación estructurada en Customer Experience",
    featured: false
  },
  {
    id: "art-05",
    slug: "ia-subtitulado-automatico-contenido",
    url: "articles/ia-subtitulado-automatico-contenido.html",
    title: "Inteligencia artificial aplicada al subtitulado: nuevas posibilidades para la creación de contenido",
    subtitle: "Cómo funcionan los motores modernos de reconocimiento de voz en el navegador y por qué transforman la producción audiovisual y educativa.",
    description: "Exploramos la ingeniería detrás del subtitulado automático con Whisper ONNX y Web Workers en el navegador, formatos SRT/VTT/ASS y flujos prácticos con AI Captions Studio.",
    primaryCategory: "Tecnología",
    categories: ["Tecnología", "Inteligencia Artificial", "Tutoriales"],
    tags: ["Subtitulado IA", "AI Captions Studio", "Whisper ONNX", "Video Digital", "Accesibilidad"],
    dateISO: "2026-12-24",
    dateDisplay: "24 dic 2026",
    readTime: "7 min de lectura",
    author: "Iván Osiris",
    brand: "OSIRIS DIGITAL",
    coverImage: "images/cover-subtitulado-ia.svg",
    coverAlt: "Flujo técnico de audio en vivo procesado con Whisper ONNX en Web Worker hacia subtítulos sincronizados",
    featured: false
  }
];
