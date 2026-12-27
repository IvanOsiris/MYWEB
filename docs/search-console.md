# Guía Exacta de Incorporación en Google Search Console — VOKTRIA (`Bloque 1`)

## 1. Propiedad Correcta para `ivanosiris.github.io/MYWEB/`

Debido a que el sitio se aloja actualmente bajo el dominio compartido de GitHub Pages (`ivanosiris.github.io/MYWEB/`):

- **Tipo de propiedad obligatorio:** **Prefijo de la URL** (*URL Prefix*)
- **Valor exacto a registrar:** `https://ivanosiris.github.io/MYWEB/` *(incluyendo `https://` y la barra diagonal final `/`)*
- **Por qué NO usar "Propiedad de dominio" todavía:** La opción *Dominio* (`github.io` o `ivanosiris.github.io`) exige crear un registro DNS `TXT` sobre la zona DNS raíz de GitHub, la cual pertenece a GitHub Inc. Cuando conectes un dominio propio comercial (ej. `voktria.mx`) en la Fase 4, entonces sí podrás verificar una *Propiedad de dominio* por DNS.

---

## 2. Estado de Preparación Técnica Verificado antes del Alta

1. **`robots.txt` accesible (`HTTP 200`):** `https://ivanosiris.github.io/MYWEB/robots.txt` permite `Allow: /` a `Googlebot`, protege `/docs/` de indexar archivos Markdown internos y declara `Sitemap: https://ivanosiris.github.io/MYWEB/sitemap.xml`.
2. **`sitemap.xml` actualizado con 8 URLs canónicas (`HTTP 200`):**
   - `https://ivanosiris.github.io/MYWEB/`
   - `https://ivanosiris.github.io/MYWEB/voktria/soluciones-ventas-retencion.html`
   - `https://ivanosiris.github.io/MYWEB/voktria/soluciones-ecommerce-logistica.html`
   - `https://ivanosiris.github.io/MYWEB/voktria/soluciones-b2b-bilingue.html`
   - `https://ivanosiris.github.io/MYWEB/voktria/soluciones-crm-tickets-sla.html`
   - `https://ivanosiris.github.io/MYWEB/voktria/soluciones-capacitacion-qa-agentes.html`
   - `https://ivanosiris.github.io/MYWEB/voktria/contacto.html`
   - `https://ivanosiris.github.io/MYWEB/voktria.html`
3. **Eliminación de URLs duplicadas internas:** Todos los enlaces internos hacia la portada apuntan a `./` (`https://ivanosiris.github.io/MYWEB/`) en lugar de `./index.html`, coincidiendo al 100% con `<link rel="canonical" href="https://ivanosiris.github.io/MYWEB/" />`.
4. **Página `404.html` protegida:** Incluye `<meta name="robots" content="noindex, follow" />` para no contaminar el índice con rutas inexistentes.

---

## 3. Pasos Exactos que Requieren tu Autorización Humana (3 minutos)

1. Inicia sesión con tu cuenta de Google en `https://search.google.com/search-console/welcome?hl=es-419`.
2. En la tarjeta derecha (**Prefijo de la URL**), pega exactamente:
   ```text
   https://ivanosiris.github.io/MYWEB/
   ```
   y pulsa **Continuar**.
3. Despliega **Otros métodos de verificación → Etiqueta HTML** (*HTML tag*) — o bien descarga el **Archivo HTML** (`googleXXXXXXXXXXXX.html`):
   - **Opción A (Archivo HTML — sin editar código):** Sube el archivo `googleXXXXXXXXXXXX.html` tal cual a la raíz de `IvanOsiris/MYWEB` (`main`), espera 45 segundos a que cargue en `https://ivanosiris.github.io/MYWEB/googleXXXXXXXXXXXX.html` y haz clic en **Verificar**.
   - **Opción B (Etiqueta Meta HTML):** Copia la etiqueta `<meta name="google-site-verification" content="TU_TOKEN_REAL" />` y pégala justo debajo del comentario reservado en la línea 10 del `<head>` de `index.html`, confirma el commit en `main`, espera 45 segundos y haz clic en **Verificar**.
4. Una vez verificada la propiedad:
   - En el menú izquierdo abre **Sitemaps**, escribe `sitemap.xml` tras el prefijo `https://ivanosiris.github.io/MYWEB/` y pulsa **Enviar**.
   - En la barra superior (**Inspeccionar cualquier URL**), pega una por una las **URLs prioritarias** en este orden y pulsa **Solicitar indexación**:
     1. `https://ivanosiris.github.io/MYWEB/`
     2. `https://ivanosiris.github.io/MYWEB/voktria/contacto.html`
     3. `https://ivanosiris.github.io/MYWEB/voktria/soluciones-ventas-retencion.html`
     4. `https://ivanosiris.github.io/MYWEB/voktria/soluciones-ecommerce-logistica.html`
     5. `https://ivanosiris.github.io/MYWEB/voktria/soluciones-b2b-bilingue.html`
     6. `https://ivanosiris.github.io/MYWEB/voktria/soluciones-crm-tickets-sla.html`
     7. `https://ivanosiris.github.io/MYWEB/voktria/soluciones-capacitacion-qa-agentes.html`
     8. `https://ivanosiris.github.io/MYWEB/voktria.html`

> **Nota técnica importante:** Que una URL devuelva `HTTP 200` y tenga un `sitemap.xml` válido garantiza que es **rastreable e indexable**, pero Google decide de forma autónoma cuándo rastrear e incorporar cada página a su índice tras tu solicitud en Search Console.
