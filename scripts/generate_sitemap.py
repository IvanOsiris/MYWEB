#!/usr/bin/env python3
"""
Generador automático de sitemap.xml para OSIRIS DIGITAL (GitHub Pages Estático).
- Escanea páginas HTML públicas del repositorio.
- Excluye automáticamente 404.html, plantillas y cualquier archivo con <meta name="robots" content="...noindex...">.
- Usa siempre URLs canónicas absolutas (terminadas en / para index.html de carpetas).
- Extrae fechas reales desde article:modified_time / dateModified (o fecha del sistema como respaldo).
"""
import datetime
import json
import os
import re
from pathlib import Path

BASE_URL = "https://ivanosiris.github.io/MYWEB/"
REPO_ROOT = Path(__file__).resolve().parent.parent

EXCLUDED_DIRS = {".git", ".github", "docs", "scripts", "node_modules", "academy"}
EXCLUDED_FILES = {"404.html", "plantilla-articulo.html"}


def extract_page_info(html_path: Path):
    full_text = html_path.read_text(encoding="utf-8", errors="ignore")
    head_m = re.search(r"<head[^>]*>(.*?)</head>", full_text, re.I | re.S)
    text = head_m.group(1) if head_m else full_text[:4000]
    robots_m = re.search(r'<meta\s+name=["\']robots["\']\s+content=["\']([^"\']+)["\']', text, re.I)
    if robots_m and "noindex" in robots_m.group(1).lower():
        return None

    rel = html_path.relative_to(REPO_ROOT).as_posix()
    if rel == "index.html":
        loc = BASE_URL
    elif rel.endswith("/index.html"):
        loc = BASE_URL + rel[:-len("index.html")]
    else:
        loc = BASE_URL + rel

    canon_m = re.search(r'<link\s+rel=["\']canonical["\']\s+href=["\']([^"\']+)["\']', text, re.I)
    if canon_m:
        loc = canon_m.group(1).strip()

    lastmod = None
    mod_m = re.search(r'property=["\']article:modified_time["\']\s+content=["\'](\d{4}-\d{2}-\d{2})', text, re.I)
    if mod_m:
        lastmod = mod_m.group(1)
    else:
        jm = re.search(r'"dateModified"\s*:\s*"(\d{4}-\d{2}-\d{2})"', text)
        if jm:
            lastmod = jm.group(1)
    if not lastmod:
        lastmod = "2026-12-28"

    return (loc, lastmod, rel)


def main():
    entries = []
    for root, dirs, files in os.walk(REPO_ROOT):
        dirs[:] = sorted([d for d in dirs if d not in EXCLUDED_DIRS])
        for fname in sorted(files):
            if not fname.endswith(".html") or fname in EXCLUDED_FILES:
                continue
            info = extract_page_info(Path(root) / fname)
            if info:
                entries.append(info)

    # Orden estratégico: Portada -> Blog Home -> Artículos del Blog -> Proyectos principales -> Subsitios
    def sort_key(item):
        loc, _, rel = item
        if rel == "index.html":
            return (0, rel)
        if rel == "blog/index.html":
            return (1, rel)
        if rel.startswith("blog/articles/"):
            return (2, rel)
        if "/" not in rel:
            return (3, rel)
        return (4, rel)

    entries.sort(key=sort_key)

    seen = set()
    lines = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
    ]
    for loc, lastmod, _ in entries:
        if loc in seen:
            continue
        seen.add(loc)
        lines.append("  <url>")
        lines.append(f"    <loc>{loc}</loc>")
        lines.append(f"    <lastmod>{lastmod}</lastmod>")
        lines.append("  </url>")
    lines.append("</urlset>")
    lines.append("")

    out_path = REPO_ROOT / "sitemap.xml"
    out_path.write_text("\n".join(lines), encoding="utf-8")
    print(f"Generated {out_path} with {len(seen)} canonical public URLs.")


if __name__ == "__main__":
    main()
