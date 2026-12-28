# Guía de Conexión e Indexación en Google Search Console — OSIRIS DIGITAL & Blog Oficial

## 1. Propiedad Exacta que Debes Registrar
Como tu sitio está alojado en GitHub Pages bajo una subcarpeta de `github.io`:
- **Tipo de propiedad:** **Prefijo de la URL** (*URL Prefix*)
- **URL exacta a registrar:** `https://ivanosiris.github.io/MYWEB/` *(con `https://` y la diagonal final `/`)*

> **Nota importante:** Al registrar `https://ivanosiris.github.io/MYWEB/`, esa misma propiedad cubre automáticamente tu portafolio principal, `https://ivanosiris.github.io/MYWEB/blog/` y todos los artículos dentro de `/blog/articles/`. No uses "Propiedad de dominio" porque `github.io` pertenece a GitHub Inc. y no permite registros DNS TXT propios.

## 2. Verificación en 2 Minutos (Elige 1 método)
1. Entra a `https://search.google.com/search-console/welcome?hl=es-419`.
2. En **Prefijo de la URL**, escribe `https://ivanosiris.github.io/MYWEB/` y haz clic en **Continuar**.
3. Elige uno de estos dos métodos compatibles con GitHub Pages:
   - **Método A — Archivo HTML (Recomendado):** Descarga el archivo `googleXXXXXXXXXXXX.html` que te entrega Search Console, súbelo a la raíz del repositorio `IvanOsiris/MYWEB` (junto a `index.html`), espera 60 segundos a que GitHub Pages termine de desplegar y pulsa **Verificar**.
   - **Método B — Etiqueta HTML:** Copia la etiqueta `<meta name="google-site-verification" content="..." />` y pégala en la línea 12 de `index.html` (debajo del comentario reservado), guarda el commit en `main`, espera 60 segundos y pulsa **Verificar**.

## 3. Envío del Sitemap y Solicitud de Indexación Prioritaria
1. En el menú lateral izquierdo de Search Console, abre **Sitemaps**.
2. En el campo junto a `https://ivanosiris.github.io/MYWEB/`, escribe `sitemap.xml` y haz clic en **Enviar**.
3. Usa la barra superior **Inspeccionar cualquier URL de https://ivanosiris.github.io/MYWEB/** y pulsa **Solicitar indexación** en este orden:
   1. `https://ivanosiris.github.io/MYWEB/blog/`
   2. `https://ivanosiris.github.io/MYWEB/blog/articles/ia-pequena-empresa.html`
   3. `https://ivanosiris.github.io/MYWEB/blog/articles/automatizacion-empresarial-procesos.html`
   4. `https://ivanosiris.github.io/MYWEB/blog/articles/pagina-web-bonita-vs-conseguir-clientes.html`
   5. `https://ivanosiris.github.io/MYWEB/blog/articles/customer-experience-conocimiento-capacitacion.html`
   6. `https://ivanosiris.github.io/MYWEB/blog/articles/ia-subtitulado-automatico-contenido.html`
   7. `https://ivanosiris.github.io/MYWEB/`
