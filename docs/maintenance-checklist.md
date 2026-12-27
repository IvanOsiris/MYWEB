# Checklist de Mantenimiento Técnico, SEO y Calidad — VOKTRIA

Utiliza esta lista operativa cada vez que edites contenido, agregues una nueva solución vertical o actualices módulos en `IvanOsiris/MYWEB`.

---

## 1. Control Pre-Commit (Antes de subir cambios a GitHub)
- [ ] **Cero secretos o credenciales:** Verificar con `git diff` que ningún archivo contenga claves API, tokens `.env`, contraseñas ni identificadores privados.
- [ ] **Reutilización modular:** Confirmar que cualquier nueva página enlace las hojas existentes en `./css/` y los scripts en `./js/` con `defer`, sin incrustar bloques masivos `<style>` o `<script>`.
- [ ] **Teléfono comercial unificado:** Comprobar que todos los enlaces `tel:` usen `tel:+525650208544` y los enlaces de WhatsApp usen `https://wa.me/525650208544`.
- [ ] **Enlaces internos canónicos:** Apuntar siempre a `./` para la página principal (nunca a `./index.html`) para conservar una sola URL canónica.
- [ ] **Imágenes optimizadas:** Incluir atributos `width`, `height`, `alt` descriptivo, `srcset`/`sizes` para móvil y escritorio, y `loading="lazy"` fuera del primer pantallazo.

---

## 2. Control SEO al Crear una Nueva Página Comercial
- [ ] `<title>` único de 50 a 65 caracteres con intención comercial clara.
- [ ] `<meta name="description">` única de 140 a 160 caracteres.
- [ ] `<link rel="canonical" href="https://ivanosiris.github.io/MYWEB/nombre-pagina.html" />`.
- [ ] Etiquetas Open Graph (`og:*`) y Twitter Cards (`twitter:*`) completas.
- [ ] Exactamente **un `<h1>`** y jerarquía lógica `H1 → H2 → H3`.
- [ ] Bloque JSON-LD válido (`BreadcrumbList` + `Service` y `FAQPage` si incluye preguntas frecuentes visibles).
- [ ] Enlaces entrantes desde `index.html`, pie de página y páginas hermanas.
- [ ] Nueva URL añadida en `sitemap.xml` con fecha `<lastmod>` actualizada.

---

## 3. Verificación Post-Despliegue (Mensual o tras cada Pull Request)
- [ ] Comprobar que el workflow `pages build and deployment` en GitHub Actions finalice en `success`.
- [ ] Confirmar respuesta `HTTP 200` en todas las URLs listadas en `sitemap.xml`.
- [ ] Probar en móvil real (`360px–390px`) y escritorio (`1440px`) navegación, menú móvil, formulario de diagnóstico y botones de WhatsApp.
- [ ] Ejecutar auditoría Lighthouse móvil verificando `CLS <= 0.1`, `LCP <= 2.5s`, `Accessibility = 100` y `SEO = 100`.
- [ ] Revisar en Google Search Console el informe de *Páginas / Indexación* y *Experiencia en la página* para detectar cualquier advertencia de rastreo.
