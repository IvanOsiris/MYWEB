# Roadmap Comercial y Evolución a Producto SaaS (Fase 4) — VOKTRIA

Este documento establece la hoja de ruta técnica y comercial para llevar **VOKTRIA** desde su presencia comercial de alta conversión y demostración sandbox actual hasta una plataforma productiva multiempresa lista para ventas recurrentes B2B.

---

## 1. Estado Actual Consolidado (Al cierre de Fase 3)
- **Presencia comercial y SEO Hub & Spoke:** 8 URLs canónicas indexables cubriendo producto central, 5 verticales de alta intención comercial, página de diagnóstico B2B/madurez técnica y consola demostrativa de 12 módulos (`voktria.html`), además de recuperación `404.html`.
- **Conversión y medición:** Canal directo telefónico y WhatsApp `+52 56 5020 8544`, formularios accesibles con validación local y arquitectura `window.dataLayer` con consentimiento explícito (*Consent Mode v2*).
- **Transparencia:** Separación explícita entre simulación sandbox en navegador y conectores de servidor dedicado.

---

## 2. Objetivos Técnicos de la Fase 4 (Producto Vendible con Backend Real)

| Hito de Ingeniería | Alcance Técnico Verificable | Criterio de Aceptación Comercial |
| :--- | :--- | :--- |
| **4.1 Dominio Propio & TLS** | Conectar dominio comercial dedicado (ej. `voktria.mx`) a la capa web y subdominio API (`api.voktria.mx`). | Redirección limpia HTTPS, verificación de Dominio por DNS en Search Console y correo corporativo `@voktria.mx`. |
| **4.2 Backend API & Base de Datos** | Desplegar servidor Node.js/Express + TypeScript + Prisma ORM sobre PostgreSQL gestionado (ej. Neon, Supabase o Railway/Cloud Run). | Persistencia real de usuarios, organizaciones (*multi-tenant*), contactos CRM, tickets SLA y evaluaciones QA. |
| **4.3 Autenticación & Roles RBAC Reales** | Inicio de sesión JWT con rotación segura, hash `bcrypt`/`argon2`, sesiones auditables y aislamiento por rol (`ADMIN`, `SUPERVISOR`, `AGENT`, `QA`). | Posibilidad de entregar a un prospecto empresarial credenciales temporales aisladas para prueba real de 7 o 14 días. |
| **4.4 Motor de IA y Telefonía Piloto** | Integrar un número telefónico real mexicano (`+52`) mediante troncal SIP/Twilio Voice + motor LLM/voz neuronal de baja latencia con webhooks firmados. | Un director de operaciones puede llamar desde su celular a una línea piloto de VOKTRIA, conversar con el agente de voz y ver aparecer el ticket real en PostgreSQL en vivo. |
| **4.5 Recepción Persistente de Leads** | Conectar los formularios de `index.html` y `contacto.html` al endpoint `/api/leads` del backend propio (manteniendo WhatsApp inmediato como acelerador comercial). | Cada solicitud web crea automáticamente un registro de prospecto dentro del propio CRM de VOKTRIA y dispara alerta al equipo comercial. |

---

## 3. Estrategia Comercial y Autoridad Externa (Off-Page)
1. **Verificación en Google Search Console y envío de `sitemap.xml`** siguiendo [`docs/search-console.md`](./search-console.md).
2. **Activación de contenedor real GTM / GA4** para medir qué landing vertical (`ventas-retencion`, `ecommerce`, `b2b-bilingue`, `crm-tickets`, `capacitacion-qa`) genera mayor tasa de clics a WhatsApp y solicitudes de piloto.
3. **Alta en directorios de software B2B y Google Business Profile** vinculando consistentemente el nombre **VOKTRIA**, la URL canónica y el teléfono oficial `+52 56 5020 8544`.
