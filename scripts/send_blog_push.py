#!/usr/bin/env python3
"""Automatización de notificaciones Web Push del Blog OSIRIS DIGITAL vía OneSignal REST API."""
from __future__ import annotations

import argparse
import json
import os
import re
import subprocess
import sys
import time
import urllib.error
import urllib.request
import uuid
from pathlib import Path
from typing import Any

BLOG_BASE_URL = "https://ivanosiris.github.io/MYWEB/blog/"
ONESIGNAL_API_URL = "https://api.onesignal.com/notifications?c=push"

REPO_ROOT = Path(__file__).resolve().parent.parent
ARTICLES_DATA_PATH = REPO_ROOT / "blog" / "js" / "articles-data.js"
UUID_RE = re.compile(r"^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$", re.IGNORECASE)

JS_TOKEN_RE = re.compile(
    r'("(?:\\.|[^"\\])*")'
    r"|('(?:\\.|[^'\\])*')"
    r"|(/\*[\s\S]*?\*/|//[^\n]*)"
    r"|([A-Za-z_$][A-Za-z0-9_$]*)(\s*:)"
)
TRAILING_COMMA_RE = re.compile(r'("(?:\\.|[^"\\])*")|,\s*([}\]])')


def parse_articles_js(js_text: str) -> list[dict[str, Any]]:
    marker = "window.OSIRIS_BLOG_ARTICLES"
    idx = js_text.find(marker)
    if idx == -1:
        raise ValueError("No se encontró window.OSIRIS_BLOG_ARTICLES en articles-data.js")
    bracket_start = js_text.find("[", idx)
    if bracket_start == -1:
        raise ValueError("No se encontró '[' en OSIRIS_BLOG_ARTICLES")

    depth, in_str, quote_ch, escaped, bracket_end = 0, False, "", False, -1
    for pos in range(bracket_start, len(js_text)):
        ch = js_text[pos]
        if in_str:
            if escaped:
                escaped = False
            elif ch == "\\":
                escaped = True
            elif ch == quote_ch:
                in_str = False
        else:
            if ch in ('"', "'"):
                in_str, quote_ch = True, ch
            elif ch == "[":
                depth += 1
            elif ch == "]":
                depth -= 1
                if depth == 0:
                    bracket_end = pos
                    break
    if bracket_end == -1:
        raise ValueError("No se encontró cierre ']' en OSIRIS_BLOG_ARTICLES")

    raw_array = js_text[bracket_start : bracket_end + 1]

    def _replace_token(match: re.Match[str]) -> str:
        if match.group(1) is not None:
            return match.group(1)
        if match.group(2) is not None:
            inner = match.group(2)[1:-1].replace('\\"', '"').replace("\\'", "'")
            return json.dumps(inner, ensure_ascii=False)
        if match.group(3) is not None:
            return ""
        return f'"{match.group(4)}"{match.group(5)}'

    normalized = JS_TOKEN_RE.sub(_replace_token, raw_array)
    normalized = TRAILING_COMMA_RE.sub(lambda m: m.group(1) if m.group(1) is not None else m.group(2), normalized)
    return json.loads(normalized)


def load_articles_from_git(rev: str) -> list[dict[str, Any]]:
    if not rev or set(rev) == {"0"}:
        return []
    try:
        res = subprocess.run(
            ["git", "show", f"{rev}:blog/js/articles-data.js"],
            cwd=REPO_ROOT,
            capture_output=True,
            text=True,
            check=True,
        )
        return parse_articles_js(res.stdout)
    except subprocess.CalledProcessError:
        return []


def verify_article_html_indexable(article: dict[str, Any]) -> Path:
    rel_url = str(article.get("url", "")).lstrip("./")
    if not rel_url:
        raise ValueError(f"El artículo '{article.get('slug')}' no define campo 'url'.")
    html_path = REPO_ROOT / "blog" / rel_url
    if not html_path.is_file():
        raise FileNotFoundError(f"No existe el archivo HTML: {html_path}")
    head_text = html_path.read_text(encoding="utf-8", errors="ignore")[:5000]
    robots_m = re.search(r'<meta\s+name=["\']robots["\']\s+content=["\']([^"\']+)["\']', head_text, re.IGNORECASE)
    if robots_m and "noindex" in robots_m.group(1).lower():
        raise ValueError(f"El artículo '{rel_url}' contiene meta robots 'noindex'. Envío abortado.")
    return html_path


def resolve_article_urls(article: dict[str, Any]) -> tuple[str, str]:
    rel_url = str(article.get("url", "")).lstrip("./")
    article_url = BLOG_BASE_URL + rel_url
    cover = str(article.get("coverImage", "")).lstrip("./")
    default_banner = BLOG_BASE_URL + "images/osiris-blog-og.jpg"
    image_url = BLOG_BASE_URL + cover if cover.lower().endswith((".png", ".jpg", ".jpeg", ".webp")) else default_banner
    return article_url, image_url


def wait_until_url_live(url: str, timeout_sec: int = 180, interval_sec: int = 10) -> bool:
    deadline = time.time() + max(5, timeout_sec)
    headers = {"User-Agent": "OsirisDigitalBlogPushVerifier/1.0"}
    attempt = 0
    while time.time() < deadline:
        attempt += 1
        req = urllib.request.Request(url, method="GET", headers=headers)
        try:
            with urllib.request.urlopen(req, timeout=15) as resp:
                if 200 <= resp.status < 300:
                    print(f"[OK] URL publicada (HTTP {resp.status}) en intento {attempt}: {url}")
                    return True
        except Exception as e:
            print(f"[ESPERA] Intento {attempt}: {e}. Reintentando en {interval_sec}s...")
        time.sleep(interval_sec)
    return False


def build_onesignal_payload(app_id: str, article: dict[str, Any], segment: str, is_test: bool = False) -> dict[str, Any]:
    if is_test:
        target_url = BLOG_BASE_URL
        title = "Prueba Web Push · Blog OSIRIS DIGITAL"
        body = "Integración verificada: Service Worker, suscripción y enlace al blog operativos."
        slug = "test-push-verification"
        image_url = BLOG_BASE_URL + "images/osiris-blog-og.jpg"
        idem_key = str(uuid.uuid4())
    else:
        verify_article_html_indexable(article)
        target_url, image_url = resolve_article_urls(article)
        slug = str(article.get("slug", "nuevo-articulo")).strip()
        category = str(article.get("primaryCategory", "Nuevo artículo")).strip()
        raw_title = str(article.get("title", "")).strip()
        raw_desc = str(article.get("subtitle") or article.get("description") or "").strip()
        title = f"Nuevo en OSIRIS Blog · {category}"
        body = f"{raw_title} — {raw_desc}" if raw_desc else raw_title
        if len(body) > 175:
            body = body[:172].rstrip() + "..."
        idem_key = str(uuid.uuid5(uuid.NAMESPACE_URL, f"{target_url}::{segment}"))

    return {
        "app_id": app_id,
        "target_channel": "push",
        "included_segments": [segment],
        "name": f"OSIRIS Blog: {slug}"[:128],
        "headings": {"en": title, "es": title},
        "contents": {"en": body, "es": body},
        "url": target_url,
        "chrome_web_image": image_url,
        "big_picture": image_url,
        "web_push_topic": f"osiris-blog-{slug}",
        "isAnyWeb": True,
        "idempotency_key": idem_key,
    }


def dispatch_onesignal_notification(payload: dict[str, Any], auth_val: str) -> dict[str, Any]:
    data_bytes = json.dumps(payload, ensure_ascii=False).encode("utf-8")
    req = urllib.request.Request(
        ONESIGNAL_API_URL,
        data=data_bytes,
        method="POST",
        headers={
            "Content-Type": "application/json; charset=utf-8",
            "Accept": "application/json",
            "Authorization": f"Key {auth_val}",
            "User-Agent": "OsirisDigitalBlogPushSender/1.0",
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=25) as resp:
            raw = resp.read().decode("utf-8", errors="replace")
            return {"http_status": resp.status, "body": json.loads(raw) if raw else {}}
    except urllib.error.HTTPError as err:
        err_body = err.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"OneSignal API error (HTTP {err.code}): {err_body}") from err


def main() -> int:
    parser = argparse.ArgumentParser(description="Envío automático Web Push del blog vía OneSignal API.")
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("--diff-before", metavar="GIT_SHA")
    group.add_argument("--slug", metavar="ARTICLE_SLUG")
    group.add_argument("--latest", action="store_true")
    group.add_argument("--test", action="store_true")
    parser.add_argument("--segment", default="Subscribed Users")
    parser.add_argument("--wait-live", action="store_true")
    parser.add_argument("--wait-timeout", type=int, default=180)
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()

    app_id = os.environ.get("ONESIGNAL_APP_ID", "").strip()
    api_cred = os.environ.get("ONESIGNAL_REST_API_KEY", "").strip()

    if args.dry_run and not app_id:
        app_id = "00000000-0000-4000-8000-000000000000"
    if not UUID_RE.match(app_id):
        print("[ERROR] ONESIGNAL_APP_ID ausente o inválido.", file=sys.stderr)
        return 1
    if not args.dry_run and not api_cred:
        print("[ERROR] Variable requerida ausente en entorno seguro.", file=sys.stderr)
        return 1

    current_articles = parse_articles_js(ARTICLES_DATA_PATH.read_text(encoding="utf-8"))
    targets: list[dict[str, Any]] = []
    if args.test:
        targets = [{}]
    elif args.latest:
        targets = [current_articles[0]]
    elif args.slug:
        matched = [a for a in current_articles if a.get("slug") == args.slug]
        if not matched:
            print(f"[ERROR] Slug '{args.slug}' no encontrado.", file=sys.stderr)
            return 1
        targets = [matched[0]]
    elif args.diff_before is not None:
        prev_slugs = {str(a.get("slug", "")).strip() for a in load_articles_from_git(args.diff_before) if a.get("slug")}
        if not prev_slugs:
            print("[INFO] Sin línea base previa; no se envían alertas retrospectivas.")
            return 0
        targets = [a for a in current_articles if str(a.get("slug", "")).strip() not in prev_slugs]
        if not targets:
            print("[INFO] Sin artículos nuevos en este commit.")
            return 0

    for art in targets:
        payload = build_onesignal_payload(app_id=app_id, article=art, segment=args.segment, is_test=args.test)
        if args.dry_run:
            print(json.dumps(payload, indent=2, ensure_ascii=False))
            continue
        if args.wait_live and not wait_until_url_live(payload["url"], timeout_sec=args.wait_timeout):
            print(f"[ERROR] {payload['url']} no respondió HTTP 200.", file=sys.stderr)
            return 1
        result = dispatch_onesignal_notification(payload, auth_val=api_cred)
        notif_id = result["body"].get("id")
        print(f"[RESULTADO] HTTP {result['http_status']} · ID={notif_id or '(sin suscriptores en segmento)'} -> {payload['url']}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
