#!/usr/bin/env python3
"""Deterministic static Spanish (/es/) mirror generator and SR-2 CSP / hreflang / JSON-LD verifier.

Usage from repository root:
  python3 tools/locale_es.py --write   # Generate/update all 12 es/**/index.html files
  python3 tools/locale_es.py --check   # Verify 0 drift, valid SR-2 CSP across 29 HTML files, hreflang, and JSON-LD

Standard library only. Zero duplicate CSS/JS/media/font/JSON copies.
"""
from __future__ import annotations

import argparse
import base64
import hashlib
import html
import json
import os
import re
import sys
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

G = ["assets/i18n/{lc}.json"]
R = ["assets/i18n/briefs/briefs-ui.{lc}.json", "assets/i18n/briefs/tags.{lc}.json"]

PAGES = [
    {"id": "main", "en": "index.html", "es": "es/index.html", "route": "", "depth": 0, "dicts": G + ["i18n/main.{lc}.json"]},
    {"id": "history", "en": "history/index.html", "es": "es/history/index.html", "route": "history/", "depth": 1, "dicts": G + ["history/i18n/history.{lc}.json"]},
    {"id": "resume", "en": "resume/index.html", "es": "es/resume/index.html", "route": "resume/", "depth": 1, "dicts": G + ["resume/i18n/resume.{lc}.json"]},
    {"id": "contact", "en": "contact/index.html", "es": "es/contact/index.html", "route": "contact/", "depth": 1, "dicts": G + ["contact/i18n/contact.{lc}.json"]},
    {"id": "feedback", "en": "feedback/index.html", "es": "es/feedback/index.html", "route": "feedback/", "depth": 1, "dicts": G + ["feedback/i18n/feedback.{lc}.json"]},
    {"id": "design-system", "en": "design-system/index.html", "es": "es/design-system/index.html", "route": "design-system/", "depth": 1, "dicts": G + ["assets/i18n/briefs/net.{lc}.json", "design-system/i18n/design-system.{lc}.json"]},
    {"id": "b01", "en": "work/accreditapass/index.html", "es": "es/work/accreditapass/index.html", "route": "work/accreditapass/", "depth": 2, "dicts": G + R + ["work/accreditapass/i18n/accreditapass.{lc}.json"]},
    {"id": "b02", "en": "work/trust-verify-brief/index.html", "es": "es/work/trust-verify-brief/index.html", "route": "work/trust-verify-brief/", "depth": 2, "dicts": G + R + ["work/trust-verify-brief/i18n/yape-trust-verify.{lc}.json"]},
    {"id": "b03", "en": "work/airport/index.html", "es": "es/work/airport/index.html", "route": "work/airport/", "depth": 2, "dicts": G + R + ["assets/i18n/briefs/net.{lc}.json", "work/airport/i18n/airport.{lc}.json"]},
    {"id": "b04", "en": "work/portfolio-evolution/index.html", "es": "es/work/portfolio-evolution/index.html", "route": "work/portfolio-evolution/", "depth": 2, "dicts": G + R + ["work/portfolio-evolution/i18n/designops.{lc}.json"]},
    {"id": "svc-fde", "en": "services/forward-deployed-engineer/index.html", "es": "es/services/forward-deployed-engineer/index.html", "route": "services/forward-deployed-engineer/", "depth": 2, "dicts": G + ["services/forward-deployed-engineer/i18n/fde.{lc}.json"]},
    {"id": "svc-edu", "en": "services/ai-educator/index.html", "es": "es/services/ai-educator/index.html", "route": "services/ai-educator/", "depth": 2, "dicts": G + ["services/ai-educator/i18n/educator.{lc}.json"]},
]

REDIRECT_STUBS = [
    "about/index.html",
    "report/index.html",
    "work/designops-system/index.html",
    "work/front-end-evolution/index.html",
    "work/yape-trust-verify-brief/index.html",
]

VOID_TAGS = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"}

BRIEF_CASE_NAMES = {
    "b01": ("AccreditaPass", "Caso AccreditaPass"),
    "b02": ("Trust & Verify", "Caso Trust & Verify"),
    "b03": ("TUUA Transfer", "Caso TUUA Transfer"),
    "b04": ("Portafolio", "Caso Portfolio Evolution"),
}


def load_merged_dict(dict_patterns: list[str], lc: str) -> dict:
    merged: dict = {}
    for pat in dict_patterns:
        p = ROOT / pat.format(lc=lc)
        merged.update(json.loads(p.read_text(encoding="utf-8")))
    return merged


def line_offsets(src: str) -> list[int]:
    offs = [0]
    for m in re.finditer("\n", src):
        offs.append(m.end())
    return offs


def strip_tags_plain(s: str) -> str:
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", "", s))).strip()


def render_links_html(text: str, link_words: str, data_href: str | None, legal_target: str | None) -> str:
    at = text.find(link_words) if link_words else -1
    if at == -1:
        return html.escape(text, quote=False)
    pre = html.escape(text[:at], quote=False)
    post = html.escape(text[at + len(link_words):], quote=False)
    words_esc = html.escape(link_words, quote=False)
    if legal_target:
        mid = f'<button type="button" class="legal__inline" data-legal-open="{html.escape(legal_target, quote=True)}" aria-haspopup="dialog">{words_esc}</button>'
    else:
        mid = f'<a href="{html.escape(data_href or "", quote=True)}">{words_esc}</a>'
    return pre + mid + post


def render_lists_html(text: str) -> str:
    out: list[str] = []
    in_list = False
    for line in text.split("\n"):
        if line.startswith("• "):
            if not in_list:
                out.append("<ul>")
                in_list = True
            out.append(f"<li>{html.escape(line[2:], quote=False)}</li>")
        else:
            if in_list:
                out.append("</ul>")
                in_list = False
            out.append(f"<p>{html.escape(line, quote=False)}</p>")
    if in_list:
        out.append("</ul>")
    return "".join(out)


def localize_jsonld(raw_json: str, pid: str, route: str, es_dict: dict) -> str:
    m_lead = re.match(r"^(\s*)", raw_json)
    m_trail = re.search(r"(\s*)$", raw_json)
    lead = m_lead.group(1) if m_lead else ""
    trail = m_trail.group(1) if m_trail else ""
    base_indent = "  " if "\n  {" in raw_json else ""

    data = json.loads(raw_json)
    es_url = f"https://jdsaire.com/es/{route}"
    es_root = "https://jdsaire.com/es/"

    for node in data.get("@graph", []):
        ntype = node.get("@type")
        if ntype in ("Person", "WebSite"):
            continue
        if ntype == "BreadcrumbList":
            node["@id"] = f"{es_url}#breadcrumb"
            for item in node.get("itemListElement", []):
                pos = item.get("position")
                if pos == 1:
                    item["name"] = es_dict.get("nav_home", "Inicio")
                    item["item"] = es_root
                elif pos == 2:
                    raw_item = item.get("item", "")
                    if raw_item.endswith("#work"):
                        item["name"] = es_dict.get("nav_briefs", "Casos")
                        item["item"] = f"{es_root}#work"
                    elif raw_item.endswith("#services"):
                        item["name"] = es_dict.get("nav_services", "Servicios")
                        item["item"] = f"{es_root}#services"
                    elif raw_item.endswith("/history/"):
                        item["name"] = es_dict.get("nav_evolution", "Historia")
                        item["item"] = es_url
                elif pos == 3:
                    item["item"] = es_url
                    if pid in BRIEF_CASE_NAMES:
                        item["name"] = BRIEF_CASE_NAMES[pid][0]
                    elif pid == "svc-fde":
                        item["name"] = "Forward Deployed Engineer"
                    elif pid == "svc-edu":
                        item["name"] = "Marca a Código en el Aula"
        elif ntype == "ProfilePage":
            node["@id"] = f"{es_url}#webpage"
            node["url"] = es_url
            node["name"] = es_dict["page_title"]
            node["description"] = es_dict["page_description"]
            node["inLanguage"] = "es"
            if isinstance(node.get("breadcrumb"), dict):
                node["breadcrumb"]["@id"] = f"{es_url}#breadcrumb"
        elif ntype == "Article":
            node["@id"] = f"{es_url}#article"
            node["headline"] = es_dict["page_title"]
            if pid in BRIEF_CASE_NAMES:
                node["name"] = BRIEF_CASE_NAMES[pid][1]
            node["description"] = es_dict["page_description"]
            node["url"] = es_url
            node["mainEntityOfPage"] = es_url
            node["inLanguage"] = "es"
        elif ntype == "Service":
            node["@id"] = f"{es_url}#service"
            node["url"] = es_url
            node["description"] = es_dict["page_description"]
            if pid == "svc-edu":
                node["name"] = es_dict["page_title"].split(" · ")[0]
                node["alternateName"] = "AI Educator: Brand to Code Courses"
            elif pid == "svc-fde":
                node["name"] = es_dict["page_title"].split(" · ")[0]
        elif ntype == "WebPage":
            node["@id"] = f"{es_url}#webpage"
            node["url"] = es_url
            node["name"] = es_dict["page_title"]
            node["description"] = es_dict["page_description"]
            node["inLanguage"] = "es"
            if isinstance(node.get("about"), dict):
                node["about"]["@id"] = f"{es_url}#service"
            if isinstance(node.get("breadcrumb"), dict):
                node["breadcrumb"]["@id"] = f"{es_url}#breadcrumb"
            if isinstance(node.get("mainEntity"), dict):
                node["mainEntity"]["@id"] = f"{es_url}#faq"
        elif ntype == "FAQPage":
            node["@id"] = f"{es_url}#faq"
            pfx = "fde" if pid == "svc-fde" else "edu"
            faq_entities = []
            for idx in range(1, 6):
                q_key = f"{pfx}_faq_q{idx}"
                a_key = f"{pfx}_faq_a{idx}"
                faq_entities.append({
                    "@type": "Question",
                    "name": strip_tags_plain(es_dict[q_key]),
                    "acceptedAnswer": {
                        "@type": "Answer",
                        "text": strip_tags_plain(es_dict[a_key]),
                    },
                })
            node["mainEntity"] = faq_entities

    dumped = json.dumps(data, ensure_ascii=False, indent=2)
    if base_indent:
        dumped = "\n".join((base_indent + ln) if ln else ln for ln in dumped.splitlines())
    return lead + dumped + trail


class PassA(HTMLParser):
    """Collect exact inner-body replacement spans (data-i18n*, JSON-LD, inline module imports, langLabel)."""

    def __init__(self, src: str, pid: str, route: str, es_dict: dict):
        super().__init__(convert_charrefs=False)
        self.src = src
        self.pid = pid
        self.route = route
        self.es_dict = es_dict
        self.offs = line_offsets(src)
        self.stack: list[tuple[str, dict, int]] = []
        self.edits: list[tuple[int, int, str]] = []

    def off(self) -> int:
        ln, col = self.getpos()
        return self.offs[ln - 1] + col

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        if tag in VOID_TAGS:
            return
        start = self.off()
        raw = self.get_starttag_text()
        if raw is None:
            raise RuntimeError(f"Missing starttag text at {start}")
        end = start + len(raw)
        d = dict(attrs)
        self.stack.append((tag, d, end))

    def handle_endtag(self, tag: str) -> None:
        if tag in VOID_TAGS:
            return
        end_start = self.off()
        while self.stack:
            t, d, inner_start = self.stack.pop()
            if t != tag:
                continue
            inner = self.src[inner_start:end_start]
            if tag == "script":
                stype = (d.get("type") or "").lower()
                if stype == "application/ld+json":
                    self.edits.append((inner_start, end_start, localize_jsonld(inner, self.pid, self.route, self.es_dict)))
                elif stype == "module" and "src" not in d and "../../assets/" in inner:
                    self.edits.append((inner_start, end_start, inner.replace("../../assets/", "../../../assets/")))
            elif d.get("id") in ("langLabel", "overlayLangLabel"):
                self.edits.append((inner_start, end_start, "ES"))
            elif "data-i18n-html" in d:
                k = d["data-i18n-html"]
                if k in self.es_dict:
                    self.edits.append((inner_start, end_start, self.es_dict[k]))
            elif "data-i18n" in d:
                k = d["data-i18n"]
                if k in self.es_dict:
                    self.edits.append((inner_start, end_start, html.escape(self.es_dict[k], quote=False)))
            elif "data-i18n-link" in d:
                text_k, link_k = d["data-i18n-link"].split("|", 1)
                if text_k in self.es_dict and link_k in self.es_dict:
                    self.edits.append(
                        (
                            inner_start,
                            end_start,
                            render_links_html(
                                self.es_dict[text_k],
                                self.es_dict[link_k],
                                d.get("data-href"),
                                d.get("data-legal-target"),
                            ),
                        )
                    )
            elif "data-i18n-list" in d:
                k = d["data-i18n-list"]
                if k in self.es_dict:
                    self.edits.append((inner_start, end_start, render_lists_html(self.es_dict[k])))
            break


def format_tag(tag: str, attrs: list[tuple[str, str | None]], self_closing: bool) -> str:
    parts = [f"<{tag}"]
    for k, v in attrs:
        if v is None:
            parts.append(f" {k}")
        else:
            parts.append(f' {k}="{html.escape(v, quote=True)}"')
    parts.append(" />" if self_closing else ">")
    return "".join(parts)


def rebase_asset_url(val: str, route: str) -> str:
    if val.startswith(("assets/", "../assets/", "../../assets/")):
        return "../" + val
    if route.startswith("work/") and val.startswith("img/"):
        return f"../../../{route}{val}"
    return val


def rebase_srcset(val: str, route: str) -> str:
    items = [item.strip() for item in val.split(",")]
    out = []
    for item in items:
        if not item:
            continue
        segs = item.split(None, 1)
        url = rebase_asset_url(segs[0], route)
        out.append(url if len(segs) == 1 else f"{url} {segs[1]}")
    return ", ".join(out)


class PassB(HTMLParser):
    """Collect exact start-tag attribute replacement spans."""

    def __init__(self, src: str, pid: str, route: str, depth: int, es_dict: dict):
        super().__init__(convert_charrefs=False)
        self.src = src
        self.pid = pid
        self.route = route
        self.depth = depth
        self.es_dict = es_dict
        self.offs = line_offsets(src)
        self.edits: list[tuple[int, int, str]] = []
        self.en_rel = ("../" * (depth + 1)) + route

    def off(self) -> int:
        ln, col = self.getpos()
        return self.offs[ln - 1] + col

    def process_tag(self, tag: str, attrs: list[tuple[str, str | None]], self_closing: bool) -> None:
        start = self.off()
        raw = self.get_starttag_text()
        if raw is None:
            return
        end = start + len(raw)
        d = dict(attrs)
        changed = False
        new_attrs = list(attrs)

        def set_attr(name: str, val: str | None) -> None:
            nonlocal changed, new_attrs
            for i, (k, old_v) in enumerate(new_attrs):
                if k == name:
                    if old_v != val:
                        new_attrs[i] = (name, val)
                        changed = True
                    return
            new_attrs.append((name, val))
            changed = True

        def del_attr(name: str) -> None:
            nonlocal changed, new_attrs
            filtered = [(k, v) for k, v in new_attrs if k != name]
            if len(filtered) != len(new_attrs):
                new_attrs = filtered
                changed = True

        es_url = f"https://jdsaire.com/es/{self.route}"

        if tag == "html":
            set_attr("lang", "es")
            set_attr("data-lang", "ES")
            set_attr("data-nav-depth", str(self.depth + 1))
        elif tag == "link" and d.get("rel") == "canonical":
            set_attr("href", es_url)
        elif tag == "meta" and d.get("property") == "og:url":
            set_attr("content", es_url)
        elif tag == "meta" and d.get("property") == "og:locale":
            set_attr("content", "es_ES")
        elif tag == "meta" and d.get("property") == "og:locale:alternate":
            set_attr("content", "en_US")
        elif tag == "a" and ("nav__lang-option" in (d.get("class") or "") or "nav__overlay-lang-option" in (d.get("class") or "")):
            is_overlay = "nav__overlay-lang-option" in (d.get("class") or "")
            base_cls = "nav__overlay-lang-option nav__util-row" if is_overlay else "nav__lang-option nav__util-row"
            active_cls = "nav__overlay-lang-option--active" if is_overlay else "nav__lang-option--active"
            if d.get("data-lang") == "ES":
                set_attr("class", f"{base_cls} {active_cls}")
                set_attr("href", "./")
                set_attr("aria-current", "page")
            elif d.get("data-lang") == "EN":
                set_attr("class", base_cls)
                set_attr("href", self.en_rel)
                del_attr("aria-current")

        # Keyed attribute translations
        for i18n_attr, target_attr in (
            ("data-i18n-content", "content"),
            ("data-i18n-alt", "alt"),
            ("data-i18n-aria", "aria-label"),
            ("data-i18n-title", "title"),
            ("data-i18n-placeholder", "placeholder"),
        ):
            k = d.get(i18n_attr)
            if k and k in self.es_dict:
                set_attr(target_attr, self.es_dict[k])

        # Relative asset rebasing (skip canonical/alternate/meta/language-switcher)
        is_lang_link = tag == "a" and "data-lang" in d
        if not is_lang_link and not (tag == "link" and d.get("rel") in ("canonical", "alternate")) and tag != "meta":
            if self.pid == "resume" and "data-cv-href" in d and "resume_cv_href" in self.es_dict:
                set_attr("href", "../" + self.es_dict["resume_cv_href"])
            else:
                for attr_name in ("href", "src", "poster", "data-src", "data-video-src"):
                    val = d.get(attr_name)
                    if val is not None:
                        rebased = rebase_asset_url(val, self.route)
                        if rebased != val:
                            set_attr(attr_name, rebased)
                for attr_name in ("srcset", "data-srcset"):
                    val = d.get(attr_name)
                    if val is not None:
                        rebased = rebase_srcset(val, self.route)
                        if rebased != val:
                            set_attr(attr_name, rebased)

        if changed:
            self.edits.append((start, end, format_tag(tag, new_attrs, self_closing)))

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        self.process_tag(tag, attrs, False)

    def handle_startendtag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        self.process_tag(tag, attrs, True)


class InlineScan(HTMLParser):
    """Collect exact SHA-256 hashes of active inline executable <script> and <style> blocks."""

    def __init__(self):
        super().__init__(convert_charrefs=False)
        self.cap: str | None = None
        self.buf: list[str] = []
        self.scripts: list[str] = []
        self.styles: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        d = dict(attrs)
        if tag == "script" and "src" not in d and (d.get("type") or "").lower() != "application/ld+json":
            self.cap = "script"
            self.buf = []
        elif tag == "style":
            self.cap = "style"
            self.buf = []

    def handle_data(self, data: str) -> None:
        if self.cap:
            self.buf.append(data)

    def handle_entityref(self, name: str) -> None:
        if self.cap:
            self.buf.append(f"&{name};")

    def handle_charref(self, name: str) -> None:
        if self.cap:
            self.buf.append(f"&#{name};")

    def handle_endtag(self, tag: str) -> None:
        if self.cap == tag:
            txt = "".join(self.buf)
            digest = base64.b64encode(hashlib.sha256(txt.encode("utf-8")).digest()).decode("ascii")
            token = f"'sha256-{digest}'"
            if tag == "script" and token not in self.scripts:
                self.scripts.append(token)
            elif tag == "style" and token not in self.styles:
                self.styles.append(token)
            self.cap = None


def apply_edits(src: str, edits: list[tuple[int, int, str]]) -> str:
    # Verify non-overlapping spans and apply in reverse source order
    ordered = sorted(edits, key=lambda x: (x[0], x[1]))
    for idx in range(1, len(ordered)):
        if ordered[idx][0] < ordered[idx - 1][1]:
            raise RuntimeError(f"Overlapping edit spans: {ordered[idx - 1][:2]} vs {ordered[idx][:2]}")
    out = src
    for start, end, repl in reversed(ordered):
        out = out[:start] + repl + out[end:]
    return out


def recompute_csp(html_text: str) -> str:
    sc = InlineScan()
    sc.feed(html_text)
    m = re.search(r'(<meta\s+http-equiv="Content-Security-Policy"\s+content=")([^"]+)(")', html_text)
    if not m:
        raise RuntimeError("Missing Content-Security-Policy meta tag")
    directives = [d.strip() for d in m.group(2).split(";") if d.strip()]
    out_dirs = []
    for d in directives:
        parts = d.split()
        name = parts[0]
        if name == "script-src":
            non_hash = [p for p in parts[1:] if not p.startswith("'sha256-")]
            self_tok = [p for p in non_hash if p == "'self'"]
            other_tok = [p for p in non_hash if p != "'self'"]
            out_dirs.append(" ".join(["script-src", *self_tok, *sc.scripts, *other_tok]))
        elif name == "style-src-elem":
            non_hash = [p for p in parts[1:] if not p.startswith("'sha256-")]
            out_dirs.append(" ".join(["style-src-elem", *non_hash, *sc.styles]))
        else:
            out_dirs.append(d)
    return html_text[:m.start(2)] + "; ".join(out_dirs) + html_text[m.end(2):]


def render_es_page(cfg: dict) -> str:
    en_src = (ROOT / cfg["en"]).read_text(encoding="utf-8")
    es_dict = load_merged_dict(cfg["dicts"], "es")

    pass_a = PassA(en_src, cfg["id"], cfg["route"], es_dict)
    pass_a.feed(en_src)
    mid_src = apply_edits(en_src, pass_a.edits)

    pass_b = PassB(mid_src, cfg["id"], cfg["route"], cfg["depth"], es_dict)
    pass_b.feed(mid_src)
    final_src = apply_edits(mid_src, pass_b.edits)

    return recompute_csp(final_src)


def verify_csp(rel_path: str, src: str, fail: list[str]) -> None:
    sc = InlineScan()
    sc.feed(src)
    m = re.search(r'<meta\s+http-equiv="Content-Security-Policy"\s+content="([^"]+)">', src)
    if not m:
        fail.append(f"{rel_path}: missing CSP meta tag")
        return
    dirs = {}
    for d in m.group(1).split(";"):
        parts = d.strip().split()
        if parts:
            dirs[parts[0]] = parts[1:]
    script_hashes = [t for t in dirs.get("script-src", []) if t.startswith("'sha256-")]
    style_hashes = [t for t in dirs.get("style-src-elem", []) if t.startswith("'sha256-")]
    if set(script_hashes) != set(sc.scripts) or len(script_hashes) != len(sc.scripts):
        fail.append(f"{rel_path}: script-src SHA-256 mismatch (csp={script_hashes}, actual={sc.scripts})")
    if set(style_hashes) != set(sc.styles) or len(style_hashes) != len(sc.styles):
        fail.append(f"{rel_path}: style-src-elem SHA-256 mismatch (csp={style_hashes}, actual={sc.styles})")


def verify_head_and_schema(rel_path: str, src: str, route: str, is_es: bool, fail: list[str]) -> None:
    exp_canon = f"https://jdsaire.com/{'es/' if is_es else ''}{route}"
    exp_en = f"https://jdsaire.com/{route}"
    exp_es = f"https://jdsaire.com/es/{route}"

    canon = re.search(r'<link\s+rel="canonical"\s+href="([^"]+)">', src)
    if not canon or canon.group(1) != exp_canon:
        fail.append(f"{rel_path}: canonical mismatch ({canon.group(1) if canon else None} != {exp_canon})")

    alts = dict(re.findall(r'<link\s+rel="alternate"\s+hreflang="([^"]+)"\s+href="([^"]+)">', src))
    if alts != {"en": exp_en, "es": exp_es, "x-default": exp_en}:
        fail.append(f"{rel_path}: reciprocal hreflang mismatch ({alts})")

    og_loc = re.search(r'<meta\s+property="og:locale"\s+content="([^"]+)">', src)
    og_alt = re.search(r'<meta\s+property="og:locale:alternate"\s+content="([^"]+)">', src)
    exp_loc = ("es_ES", "en_US") if is_es else ("en_US", "es_ES")
    if (og_loc.group(1) if og_loc else None, og_alt.group(1) if og_alt else None) != exp_loc:
        fail.append(f"{rel_path}: og:locale/alternate mismatch")

    m_ld = re.search(r'<script\s+type="application/ld\+json">([\s\S]*?)</script>', src)
    if m_ld:
        try:
            ld = json.loads(m_ld.group(1))
            graph = ld.get("@graph", [])
            if not graph:
                fail.append(f"{rel_path}: JSON-LD missing @graph")
            exp_lang = "es" if is_es else "en"
            for node in graph:
                if node.get("@type") in ("Article", "WebPage", "ProfilePage") and node.get("inLanguage") != exp_lang:
                    fail.append(f"{rel_path}: JSON-LD {node.get('@type')} inLanguage={node.get('inLanguage')!r} != {exp_lang!r}")
        except json.JSONDecodeError as exc:
            fail.append(f"{rel_path}: invalid JSON-LD ({exc})")


def cmd_write() -> int:
    os.chdir(ROOT)
    written = 0
    for cfg in PAGES:
        out_path = ROOT / cfg["es"]
        out_path.parent.mkdir(parents=True, exist_ok=True)
        rendered = render_es_page(cfg)
        out_path.write_text(rendered, encoding="utf-8")
        written += 1
    print(json.dumps({"written": written, "failures": 0}))
    return 0


def cmd_check() -> int:
    os.chdir(ROOT)
    fail: list[str] = []
    checked_en = 0
    checked_es = 0
    checked_stubs = 0

    for cfg in PAGES:
        en_rel = cfg["en"]
        es_rel = cfg["es"]
        en_path = ROOT / en_rel
        es_path = ROOT / es_rel

        en_src = en_path.read_text(encoding="utf-8")
        checked_en += 1
        verify_csp(en_rel, en_src, fail)
        verify_head_and_schema(en_rel, en_src, cfg["route"], False, fail)

        if not es_path.exists():
            fail.append(f"{es_rel}: missing generated file (run python3 tools/locale_es.py --write)")
            continue
        es_src = es_path.read_text(encoding="utf-8")
        checked_es += 1
        expected = render_es_page(cfg)
        if es_src != expected:
            fail.append(f"{es_rel}: out of sync with {en_rel} / ES dictionaries (run python3 tools/locale_es.py --write)")
        verify_csp(es_rel, es_src, fail)
        verify_head_and_schema(es_rel, es_src, cfg["route"], True, fail)

    for stub_rel in REDIRECT_STUBS:
        stub_src = (ROOT / stub_rel).read_text(encoding="utf-8")
        checked_stubs += 1
        verify_csp(stub_rel, stub_src, fail)

    for msg in fail:
        print(f"  {msg}")
    print(json.dumps({
        "en_pages": checked_en,
        "es_pages": checked_es,
        "redirect_stubs": checked_stubs,
        "csp_files_verified": checked_en + checked_es + checked_stubs,
        "failures": len(fail),
    }))
    print(f"failures: {len(fail)}")
    return 1 if fail else 0


def main() -> int:
    parser = argparse.ArgumentParser(description="Generate or verify static /es/ locale mirrors and SR-2 CSP hashes.")
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("--write", action="store_true", help="Generate all 12 es/**/index.html pages deterministically.")
    mode.add_argument("--check", action="store_true", help="Verify zero ES drift, SR-2 CSP hashes, hreflang, and JSON-LD.")
    args = parser.parse_args()
    return cmd_write() if args.write else cmd_check()


if __name__ == "__main__":
    raise SystemExit(main())
