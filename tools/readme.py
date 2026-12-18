#!/usr/bin/env python3
"""Audit, synchronize, and capture README.md previews for jdsaire/designops.

Standard library only for --check and --sync.
Opt-in --screenshots requires Playwright (Python) and Pillow outside repo deps.

Split hygiene policy:
  - Patch releases (vX.Y.Z, Z > 0): check and sync Release badge (alt + URL),
    repo table row 1 version, Section 7 row cap/presence, and WebP previews.
    Structural counts (i18n keys, CSS/JS/WebP/HTML/MD, tool counts) emit
    non-fatal warnings unless --strict is passed.
  - Minor/major releases (vX.Y.0 / vX.0.0) or --force / --strict: check and
    sync both release markers and every structural count deterministically.

Usage from repository root:
  python3 tools/readme.py --check [--strict]
  python3 tools/readme.py --sync [--only-minor | --force]
  python3 tools/readme.py --screenshots
"""
from __future__ import annotations

import argparse
import functools
import hashlib
import http.server
import io
import json
import re
import socketserver
import sys
import threading
import urllib.parse
from dataclasses import dataclass
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MAX_PREVIEW_BYTES = 250 * 1024
PREVIEW_DESKTOP = Path("docs/media/preview-desktop.webp")
PREVIEW_MOBILE = Path("docs/media/preview-mobile.webp")

SEMVER_RE = re.compile(r"^v(\d+)\.(\d+)\.(\d+)$")
FOOTER_VER_RE = re.compile(r'<span class="footer__version">([^<]+)</span>')
SECTION7_HEADER_RE = re.compile(r"^## 7\. Latest Changes\b.*$", re.MULTILINE)
NEXT_SECTION_RE = re.compile(r"^## \d+\.", re.MULTILINE)
PR_ROW_RE = re.compile(r"^\| \[#\d+\]\(", re.MULTILINE)


@dataclass(frozen=True)
class SyncRule:
    rule_id: str
    pattern: re.Pattern[str]
    min_matches: int
    tier: str  # "release" or "structural"

    def render(self, facts: dict[str, str | int]) -> str:
        raise NotImplementedError


def parse_semver(ver: str) -> tuple[int, int, int] | None:
    m = SEMVER_RE.match(ver.strip())
    if not m:
        return None
    return (int(m.group(1)), int(m.group(2)), int(m.group(3)))


def _count_files(base: Path, pattern: str, exclude_dirs: tuple[str, ...] = (".git", "node_modules")) -> int:
    if not base.exists():
        return 0
    return sum(
        1
        for p in base.rglob(pattern)
        if p.is_file() and not any(part in exclude_dirs for part in p.parts)
    )


def measure_repo(root: Path = ROOT) -> dict[str, str | int | bool]:
    index_html = (root / "index.html").read_text(encoding="utf-8")
    ver_m = FOOTER_VER_RE.search(index_html)
    if not ver_m:
        raise RuntimeError('index.html is missing <span class="footer__version">')
    version = ver_m.group(1).strip()
    parsed = parse_semver(version)
    if not parsed:
        raise RuntimeError(f"Invalid canonical SemVer in index.html: {version!r}")
    major, minor, patch = parsed

    en_jsons = sorted(
        p
        for p in root.rglob("*.en.json")
        if p.is_file() and not any(part in (".git", "node_modules") for part in p.parts)
    )
    global_en = root / "assets/i18n/en.json"
    if not global_en.exists():
        raise RuntimeError("missing assets/i18n/en.json")
    all_en = en_jsons + [global_en]
    i18n_pairs = len(all_en)
    i18n_keys = sum(len(json.loads(p.read_text(encoding="utf-8"))) for p in all_en)
    main_en = root / "i18n/main.en.json"
    main_keys = len(json.loads(main_en.read_text(encoding="utf-8"))) if main_en.exists() else 0

    manifest_path = root / "assets/img/imagery-manifest.json"
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    manifest_assets = manifest.get("assets", [])
    manifest_entries = len(manifest_assets)
    manifest_files = sum(
        len(item.get("files", [])) if isinstance(item, dict) else 0
        for item in manifest_assets
    )

    css_files = _count_files(root / "assets/css", "*.css")
    js_files = _count_files(root / "assets/js", "*.js")
    og_pngs = len(list((root / "assets/img/og").glob("*.png"))) if (root / "assets/img/og").exists() else 0
    fonts_woff2 = _count_files(root / "assets/fonts", "*.woff2")
    pdfs = _count_files(root / "assets/docs", "*.pdf")

    sitemap_text = (root / "sitemap.xml").read_text(encoding="utf-8")
    sitemap_urls = len(re.findall(r"<loc>", sitemap_text))
    html_total = _count_files(root, "*.html")
    md_total = _count_files(root, "*.md")

    tools_dir = root / "tools"
    py_tools = len(list(tools_dir.glob("*.py"))) if tools_dir.exists() else 0
    mjs_tools = len(list(tools_dir.glob("*.mjs"))) if tools_dir.exists() else 0

    ci_yml = root / ".github/workflows/ci.yml"
    ci_py_checks = 0
    if ci_yml.exists():
        ci_text = ci_yml.read_text(encoding="utf-8")
        ci_py_checks = len(set(re.findall(r"python3\s+tools/([a-z0-9_]+\.py)", ci_text)))

    return {
        "version": version,
        "major": major,
        "minor": minor,
        "patch": patch,
        "is_minor_or_major": patch == 0,
        "i18n_pairs": i18n_pairs,
        "i18n_keys": i18n_keys,
        "i18n_keys_fmt": f"{i18n_keys:,}",
        "main_keys": main_keys,
        "manifest_entries": manifest_entries,
        "manifest_files": manifest_files,
        "css_files": css_files,
        "js_files": js_files,
        "og_pngs": og_pngs,
        "fonts_woff2": fonts_woff2,
        "pdfs": pdfs,
        "sitemap_urls": sitemap_urls,
        "html_total": html_total,
        "md_total": md_total,
        "py_tools": py_tools,
        "mjs_tools": mjs_tools,
        "ci_py_checks": ci_py_checks,
    }


def _build_rules(facts: dict[str, str | int | bool]) -> list[tuple[str, str, re.Pattern[str], str, int]]:
    """Return (rule_id, tier, regex, replacement, min_matches)."""
    ver = str(facts["version"])
    keys = str(facts["i18n_keys_fmt"])
    keys_url = urllib.parse.quote(f"{keys} keys EN/ES", safe="")
    pairs = int(facts["i18n_pairs"])
    main_keys = int(facts["main_keys"])
    m_files = int(facts["manifest_files"])
    m_entries = int(facts["manifest_entries"])
    css = int(facts["css_files"])
    js = int(facts["js_files"])
    og = int(facts["og_pngs"])
    fonts = int(facts["fonts_woff2"])
    pdfs = int(facts["pdfs"])
    sitemap = int(facts["sitemap_urls"])
    html_tot = int(facts["html_total"])
    md_tot = int(facts["md_total"])
    py_tot = int(facts["py_tools"])
    ci_py = int(facts["ci_py_checks"])

    return [
        # --- Release tier (always checked & synced, including patch bumps Z > 0) ---
        (
            "release_badge",
            "release",
            re.compile(
                r"\[!\[Release:\s*v\d+\.\d+\.\d+\]\(https://img\.shields\.io/badge/Release-v\d+\.\d+\.\d+-742c8a\.svg\)\]"
            ),
            f"[![Release: {ver}](https://img.shields.io/badge/Release-{ver}-742c8a.svg)]",
            1,
        ),
        (
            "designops_row_version",
            "release",
            re.compile(
                r"(\|\s*\*\*1\*\*\s*\|\s*\[`jdsaire/designops`\]\([^)]+\)\s*\|\s*`)v\d+\.\d+\.\d+(`\s*·\s*Active\s*\|)"
            ),
            rf"\g<1>{ver}\g<2>",
            1,
        ),
        (
            "brief04_source_ver",
            "release",
            re.compile(
                r"(Source repo:\s*\[`jdsaire/designops`\]\([^)]+\)\s*\(`)v\d+\.\d+\.\d+(`\))"
            ),
            rf"\g<1>{ver}\g<2>",
            1,
        ),
        # --- Structural tier (strict on vX.Y.0 / vX.0.0 or --strict / --force) ---
        (
            "i18n_badge",
            "structural",
            re.compile(
                r"\[!\[i18n:\s*[\d,]+\s+keys\s+EN/ES\]\(https://img\.shields\.io/badge/i18n-[^)]+-1D76DB\.svg\)\]"
            ),
            f"[![i18n: {keys} keys EN/ES](https://img.shields.io/badge/i18n-{keys_url}-1D76DB.svg)]",
            1,
        ),
        (
            "keys_backtick_hyphen",
            "structural",
            re.compile(r"`[\d,]+`-key"),
            f"`{keys}`-key",
            2,
        ),
        (
            "keys_plain_hyphen",
            "structural",
            re.compile(r"(\d+-pair / )[\d,]+(-key)"),
            rf"\g<1>{keys}\g<2>",
            1,
        ),
        (
            "keys_pair_count_tree",
            "structural",
            re.compile(r"(\b)\d+(-pair / [\d,]+-key)"),
            rf"\g<1>{pairs}\g<2>",
            1,
        ),
        (
            "keys_ascii_layer",
            "structural",
            re.compile(r"\d+( EN/ES dictionary pairs \()[\d,]+( keys per language)"),
            rf"{pairs}\g<1>{keys}\g<2>",
            1,
        ),
        (
            "keys_in_parens",
            "structural",
            re.compile(r"(\(`)[\d,]+(` keys\))"),
            rf"\g<1>{keys}\g<2>",
            1,
        ),
        (
            "keys_designops_scope",
            "structural",
            re.compile(r"(\(`)[\d,]+(` keys, `48`-cell Chromium CI\))"),
            rf"\g<1>{keys}\g<2>",
            1,
        ),
        (
            "keys_bilingual_engine",
            "structural",
            re.compile(r"`\d+` English/Spanish JSON pairs totaling `[\d,]+` keys"),
            f"`{pairs}` English/Spanish JSON pairs totaling `{keys}` keys",
            1,
        ),
        (
            "keys_step2_comment",
            "structural",
            re.compile(r"(# 2\. Run all )\d+( Python static-integrity gates \(authorship, )[\d,]+( EN/ES keys,)"),
            rf"\g<1>{ci_py}\g<2>{keys}\g<3>",
            1,
        ),
        (
            "main_keys_tree",
            "structural",
            re.compile(r"(Main landing page EN/ES dictionaries \()\d+( keys\))"),
            rf"\g<1>{main_keys}\g<2>",
            1,
        ),
        (
            "manifest_webp_ascii",
            "structural",
            re.compile(r"\b\d+( manifest-governed WebP files \()\d+( pairs\))"),
            rf"{m_files}\g<1>{m_entries}\g<2>",
            1,
        ),
        (
            "manifest_webp_scope",
            "structural",
            re.compile(r"`\d+` manifest-governed WebP files \(`\d+` pairs\)"),
            f"`{m_files}` manifest-governed WebP files (`{m_entries}` pairs)",
            1,
        ),
        (
            "og_png_ascii",
            "structural",
            re.compile(r"(\+ )\d+( OG PNG cards)"),
            rf"\g<1>{og}\g<2>",
            1,
        ),
        (
            "css_js_scope",
            "structural",
            re.compile(r"`\d+` CSS files"),
            f"`{css}` CSS files",
            1,
        ),
        (
            "js_scope",
            "structural",
            re.compile(r"`\d+` ES modules"),
            f"`{js}` ES modules",
            1,
        ),
        (
            "og_scope",
            "structural",
            re.compile(r"`\d+` Open Graph PNG cards"),
            f"`{og}` Open Graph PNG cards",
            1,
        ),
        (
            "fonts_scope",
            "structural",
            re.compile(r"`\d+` self-hosted Archivo WOFF2 fonts"),
            f"`{fonts}` self-hosted Archivo WOFF2 fonts",
            1,
        ),
        (
            "pdfs_scope",
            "structural",
            re.compile(r"`\d+` EN/ES PDF CVs"),
            f"`{pdfs}` EN/ES PDF CVs",
            1,
        ),
        (
            "assets_tree",
            "structural",
            re.compile(r"(CSS \()\d+(\), ES modules \()\d+(\))"),
            rf"\g<1>{css}\g<2>{js}\g<3>",
            1,
        ),
        (
            "html_total_scope",
            "structural",
            re.compile(r"`\d+` total HTML files"),
            f"`{html_tot}` total HTML files",
            1,
        ),
        (
            "md_total_scope",
            "structural",
            re.compile(r"`\d+` Markdown files"),
            f"`{md_tot}` Markdown files",
            1,
        ),
        (
            "sitemap_urls_scope",
            "structural",
            re.compile(r"`\d+` indexable URLs"),
            f"`{sitemap}` indexable URLs",
            1,
        ),
        (
            "ci_py_prose",
            "structural",
            re.compile(r"\b\d+ standard-library Python checks\b"),
            f"{ci_py} standard-library Python checks",
            1,
        ),
        (
            "ci_py_ascii",
            "structural",
            re.compile(r"\b\d+ Python validators \(authorship,"),
            f"{ci_py} Python validators (authorship,",
            1,
        ),
        (
            "ci_py_scope",
            "structural",
            re.compile(r"`\d+` standard-library Python validators"),
            f"`{ci_py}` standard-library Python validators",
            1,
        ),
        (
            "tools_tree",
            "structural",
            re.compile(r"(# )\d+( Python scripts \()\d+( CI checks \+ pr_issues\.py\))"),
            rf"\g<1>{py_tot}\g<2>{ci_py}\g<3>",
            1,
        ),
        (
            "step2_heading",
            "structural",
            re.compile(r"(Requires \*\*Python 3\.12\+\*\* \(standard library only for all )\d+( CI Python validators\))"),
            rf"\g<1>{ci_py}\g<2>",
            1,
        ),
    ]


def _extract_section7(text: str) -> str:
    m = SECTION7_HEADER_RE.search(text)
    if not m:
        return ""
    rest = text[m.end() :]
    nxt = NEXT_SECTION_RE.search(rest)
    return rest[: nxt.start()] if nxt else rest


def _apply_rules(
    text: str,
    facts: dict[str, str | int | bool],
    tiers: set[str],
) -> tuple[str, list[str], list[str]]:
    """Apply rules for selected tiers. Returns (updated_text, changed_ids, missing_ids)."""
    updated = text
    changed: list[str] = []
    missing: list[str] = []
    for rule_id, tier, pattern, repl, min_matches in _build_rules(facts):
        if tier not in tiers:
            continue
        found = list(pattern.finditer(updated))
        if len(found) < min_matches:
            missing.append(f"{rule_id}: expected >= {min_matches} match(es), found {len(found)}")
            continue
        next_text = pattern.sub(repl, updated)
        if next_text != updated:
            changed.append(rule_id)
            updated = next_text
    return updated, changed, missing


def run_check(root: Path = ROOT, strict: bool = False) -> int:
    facts = measure_repo(root)
    readme_path = root / "README.md"
    readme_text = readme_path.read_text(encoding="utf-8")
    ver = str(facts["version"])
    enforce_structural = bool(facts["is_minor_or_major"]) or strict

    failures: list[str] = []
    warnings: list[str] = []

    _, rel_changed, rel_missing = _apply_rules(readme_text, facts, {"release"})
    for item in rel_missing:
        failures.append(f"README.md missing release slot ({item})")
    for rid in rel_changed:
        failures.append(f"README.md release marker out of sync: {rid} (expected {ver})")

    sec7 = _extract_section7(readme_text)
    if not sec7:
        failures.append("README.md missing Section 7 (Latest Changes)")
    else:
        pr_rows = PR_ROW_RE.findall(sec7)
        if not (1 <= len(pr_rows) <= 5):
            failures.append(f"README.md Section 7 PR row count {len(pr_rows)} outside 1..5 cap")
        if f"| {ver} |" not in sec7:
            failures.append(f"README.md Section 7 missing row for {ver}")

    for preview in (PREVIEW_DESKTOP, PREVIEW_MOBILE):
        p = root / preview
        if not p.exists():
            failures.append(f"missing preview image: {preview}")
        elif p.stat().st_size > MAX_PREVIEW_BYTES:
            failures.append(
                f"{preview}: {p.stat().st_size} bytes exceeds {MAX_PREVIEW_BYTES} byte budget"
            )

    _, struct_changed, struct_missing = _apply_rules(readme_text, facts, {"structural"})
    struct_issues = [f"README.md missing structural slot ({m})" for m in struct_missing] + [
        f"README.md structural metric out of sync: {rid}" for rid in struct_changed
    ]
    if enforce_structural:
        failures.extend(struct_issues)
    else:
        warnings.extend(struct_issues)

    summary = {
        "version": ver,
        "mode": "strict" if enforce_structural else "patch-relaxed",
        "i18n_keys": facts["i18n_keys"],
        "manifest_files": facts["manifest_files"],
        "css_files": facts["css_files"],
        "js_files": facts["js_files"],
        "ci_py_checks": facts["ci_py_checks"],
        "py_tools": facts["py_tools"],
        "warnings": len(warnings),
        "failures": len(failures),
    }
    print(json.dumps(summary))
    for w in warnings:
        print(f"WARN: {w}", file=sys.stderr)
    for f in failures:
        print(f"FAIL: {f}", file=sys.stderr)
    print(f"failures: {len(failures)}")
    return 1 if failures else 0


def run_sync(root: Path = ROOT, only_minor: bool = False, force: bool = False) -> int:
    facts = measure_repo(root)
    readme_path = root / "README.md"
    orig = readme_path.read_text(encoding="utf-8")

    do_structural = force or (not only_minor) or bool(facts["is_minor_or_major"])
    tiers = {"release", "structural"} if do_structural else {"release"}
    updated, changed, missing = _apply_rules(orig, facts, tiers)

    if missing:
        for item in missing:
            print(f"FAIL: README.md missing sync slot ({item})", file=sys.stderr)
        print(f"failures: {len(missing)}")
        return 1

    if updated != orig:
        readme_path.write_text(updated, encoding="utf-8")

    mode = "full" if do_structural else "patch-only"
    result: dict[str, object] = {
        "version": facts["version"],
        "mode": mode,
        "skipped_structural": not do_structural,
        "changed_rules": changed,
        "written": updated != orig,
    }
    if do_structural:
        result["note"] = "If Main/hero UI changed, run: python3 tools/readme.py --screenshots"
    print(json.dumps(result))
    return 0


class _QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format: str, *args: object) -> None:  # noqa: A002
        return


def _encode_webp_under_budget(png_bytes: bytes, dest: Path, budget: int = MAX_PREVIEW_BYTES) -> tuple[int, int, int]:
    from PIL import Image

    with Image.open(io.BytesIO(png_bytes)) as img:
        rgb = img.convert("RGB")
        width, height = rgb.size
        for quality in (88, 84, 80, 76, 72):
            buf = io.BytesIO()
            rgb.save(buf, format="WEBP", quality=quality, method=6)
            data = buf.getvalue()
            if len(data) <= budget:
                dest.parent.mkdir(parents=True, exist_ok=True)
                dest.write_bytes(data)
                return width, height, len(data)
        raise RuntimeError(f"{dest}: could not compress WebP under {budget} bytes")


def run_screenshots(root: Path = ROOT) -> int:
    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        print(
            "FAIL: playwright (Python) is required for --screenshots "
            "(install outside repo: pip install playwright pillow)",
            file=sys.stderr,
        )
        return 1
    try:
        import PIL.Image  # noqa: F401
    except ImportError:
        print(
            "FAIL: Pillow is required for --screenshots (install outside repo: pip install pillow)",
            file=sys.stderr,
        )
        return 1

    handler = functools.partial(_QuietHandler, directory=str(root))
    socketserver.TCPServer.allow_reuse_address = True
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    port = server.server_address[1]
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()

    chrome_path = Path("/usr/bin/google-chrome")
    launch_kwargs: dict[str, object] = {"headless": True}
    if chrome_path.exists():
        launch_kwargs["executable_path"] = str(chrome_path)

    captures = [
        (PREVIEW_DESKTOP, {"width": 1440, "height": 900}, False),
        (PREVIEW_MOBILE, {"width": 390, "height": 844}, True),
    ]
    results: list[dict[str, object]] = []
    failures: list[str] = []

    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(**launch_kwargs)
            try:
                for rel_out, viewport, is_mobile in captures:
                    ctx_kwargs: dict[str, object] = {
                        "viewport": viewport,
                        "device_scale_factor": 1,
                        "color_scheme": "dark",
                    }
                    if is_mobile:
                        ctx_kwargs["is_mobile"] = True
                        ctx_kwargs["has_touch"] = True
                    context = browser.new_context(**ctx_kwargs)
                    page = context.new_page()
                    console_errors: list[str] = []
                    page_errors: list[str] = []
                    page.on(
                        "console",
                        lambda msg, bucket=console_errors: bucket.append(msg.text)
                        if msg.type == "error"
                        else None,
                    )
                    page.on("pageerror", lambda err, bucket=page_errors: bucket.append(str(err)))

                    url = f"http://127.0.0.1:{port}/en/"
                    page.goto(url, wait_until="networkidle")
                    page.evaluate(
                        """async () => {
                            try { localStorage.setItem('theme', 'dark'); } catch (_) {}
                            if (document.documentElement.getAttribute('data-theme') !== 'dark') {
                                document.documentElement.setAttribute('data-theme', 'dark');
                            }
                            if (document.fonts && document.fonts.ready) {
                                await document.fonts.ready;
                            }
                            await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
                        }"""
                    )
                    page.wait_for_timeout(1800)

                    metrics = page.evaluate(
                        """() => ({
                            theme: document.documentElement.getAttribute('data-theme') || '',
                            lang: document.documentElement.getAttribute('lang') || '',
                            h1: (document.querySelector('h1')?.innerText || '').replace(/\\s+/g, ' ').trim(),
                            overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth
                        })"""
                    )
                    if metrics["theme"] != "dark":
                        failures.append(f"{rel_out}: expected dark theme, got {metrics['theme']!r}")
                    if metrics["overflow"] > 0:
                        failures.append(f"{rel_out}: horizontal overflow {metrics['overflow']}px")
                    if console_errors:
                        failures.append(f"{rel_out}: console errors: {console_errors}")
                    if page_errors:
                        failures.append(f"{rel_out}: page errors: {page_errors}")

                    png_bytes = page.screenshot(full_page=False, type="png")
                    width, height, nbytes = _encode_webp_under_budget(png_bytes, root / rel_out)
                    digest = hashlib.sha256((root / rel_out).read_bytes()).hexdigest()[:12]
                    results.append(
                        {
                            "file": str(rel_out),
                            "width": width,
                            "height": height,
                            "bytes": nbytes,
                            "sha256_12": digest,
                            "lang": metrics["lang"],
                            "theme": metrics["theme"],
                            "h1": metrics["h1"],
                            "overflow_px": metrics["overflow"],
                            "console_errors": len(console_errors),
                            "page_errors": len(page_errors),
                        }
                    )
                    context.close()
            finally:
                browser.close()
    finally:
        server.shutdown()
        server.server_close()

    print(json.dumps({"captures": results, "failures": len(failures)}))
    for item in failures:
        print(f"FAIL: {item}", file=sys.stderr)
    print(f"failures: {len(failures)}")
    return 1 if failures else 0


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Audit, synchronize, and capture README.md previews for jdsaire/designops."
    )
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("--check", action="store_true", help="Verify README release markers, previews, and (on vX.Y.0 or --strict) structural counts")
    group.add_argument("--sync", action="store_true", help="Synchronize README metrics straight from disk")
    group.add_argument("--screenshots", action="store_true", help="Capture EN dark-mode 1440x900 and 390x844 WebP previews")
    parser.add_argument("--strict", action="store_true", help="Enforce structural counts even on patch versions (Z > 0)")
    parser.add_argument("--only-minor", action="store_true", help="With --sync, update structural counts only when patch == 0")
    parser.add_argument("--force", action="store_true", help="With --sync, update structural counts even when patch > 0")
    parser.add_argument("--root", type=Path, default=ROOT, help="Repository root (default: parent of tools/)")
    args = parser.parse_args()

    root = args.root.resolve()
    if args.check:
        return run_check(root=root, strict=args.strict)
    if args.sync:
        return run_sync(root=root, only_minor=args.only_minor, force=args.force)
    return run_screenshots(root=root)


if __name__ == "__main__":
    raise SystemExit(main())
