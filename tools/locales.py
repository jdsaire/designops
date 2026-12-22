#!/usr/bin/env python3
"""Deterministic bilingual compiler and SR-2 CSP / hreflang / JSON-LD verifier.

Source root pages (/) are canonical Spanish (`es`); English mirrors live under `/en/`;
former `/es/` routes compile to lightweight `noindex, follow` redirect stubs.

Usage from repository root:
  python3 tools/locales.py --write   # Sync 12 root ES pages, 12 en/ EN pages, and 12 es/ redirect stubs
  python3 tools/locales.py --check   # Verify 0 drift, SR-2 CSP hashes across 41 HTML files, hreflang, and JSON-LD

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
R = ["assets/i18n/briefs/briefs-ui.{lc}.json"]

PAGES = [
    {"id": "main", "root": "index.html", "en": "en/index.html", "es_stub": "es/index.html", "route": "", "depth": 0, "dicts": G + ["i18n/main.{lc}.json"]},
    {"id": "history", "root": "history/index.html", "en": "en/history/index.html", "es_stub": "es/history/index.html", "route": "history/", "depth": 1, "dicts": G + ["history/i18n/history.{lc}.json"]},
    {"id": "resume", "root": "resume/index.html", "en": "en/resume/index.html", "es_stub": "es/resume/index.html", "route": "resume/", "depth": 1, "dicts": G + ["resume/i18n/resume.{lc}.json"]},
    {"id": "contact", "root": "contact/index.html", "en": "en/contact/index.html", "es_stub": "es/contact/index.html", "route": "contact/", "depth": 1, "dicts": G + ["contact/i18n/contact.{lc}.json"]},
    {"id": "feedback", "root": "feedback/index.html", "en": "en/feedback/index.html", "es_stub": "es/feedback/index.html", "route": "feedback/", "depth": 1, "dicts": G + ["feedback/i18n/feedback.{lc}.json"]},
    {"id": "design-system", "root": "design-system/index.html", "en": "en/design-system/index.html", "es_stub": "es/design-system/index.html", "route": "design-system/", "depth": 1, "dicts": G + ["assets/i18n/briefs/net.{lc}.json", "design-system/i18n/design-system.{lc}.json"]},
    {"id": "b01", "root": "work/accreditapass/index.html", "en": "en/work/accreditapass/index.html", "es_stub": "es/work/accreditapass/index.html", "route": "work/accreditapass/", "depth": 2, "dicts": G + R + ["work/accreditapass/i18n/accreditapass.{lc}.json"]},
    {"id": "b02", "root": "work/trust-verify-brief/index.html", "en": "en/work/trust-verify-brief/index.html", "es_stub": "es/work/trust-verify-brief/index.html", "route": "work/trust-verify-brief/", "depth": 2, "dicts": G + R + ["work/trust-verify-brief/i18n/yape-trust-verify.{lc}.json"]},
    {"id": "b03", "root": "work/airport/index.html", "en": "en/work/airport/index.html", "es_stub": "es/work/airport/index.html", "route": "work/airport/", "depth": 2, "dicts": G + R + ["assets/i18n/briefs/net.{lc}.json", "work/airport/i18n/airport.{lc}.json"]},
    {"id": "b04", "root": "work/portfolio-evolution/index.html", "en": "en/work/portfolio-evolution/index.html", "es_stub": "es/work/portfolio-evolution/index.html", "route": "work/portfolio-evolution/", "depth": 2, "dicts": G + R + ["work/portfolio-evolution/i18n/designops.{lc}.json"]},
    {"id": "svc-fde", "root": "services/forward-deployed-engineer/index.html", "en": "en/services/forward-deployed-engineer/index.html", "es_stub": "es/services/forward-deployed-engineer/index.html", "route": "services/forward-deployed-engineer/", "depth": 2, "dicts": G + ["services/forward-deployed-engineer/i18n/fde.{lc}.json"]},
    {"id": "svc-edu", "root": "services/ai-educator/index.html", "en": "en/services/ai-educator/index.html", "es_stub": "es/services/ai-educator/index.html", "route": "services/ai-educator/", "depth": 2, "dicts": G + ["services/ai-educator/i18n/educator.{lc}.json"]},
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
    "es": {
        "b01": ("AccreditaPass", "Caso AccreditaPass"),
        "b02": ("Trust & Verify", "Caso Trust & Verify"),
        "b03": ("TUUA Transfer", "Caso TUUA Transfer"),
        "b04": ("Portafolio", "Caso Portfolio Evolution"),
    },
    "en": {
        "b01": ("AccreditaPass", "AccreditaPass Case Study"),
        "b02": ("Trust & Verify", "Trust & Verify Case Study"),
        "b03": ("TUUA Transfer", "TUUA Transfer Case Study"),
        "b04": ("Portfolio", "Portfolio Evolution Case Study"),
    },
}

BRIEF_AUDIO_META = {
    "b01": {
        "slug": "accreditapass",
        "es": {"duration": "PT1M51S", "bytes": "1772589"},
        "en": {"duration": "PT1M50S", "bytes": "1759149"},
    },
    "b02": {
        "slug": "trust-verify-brief",
        "es": {"duration": "PT1M48S", "bytes": "1725741"},
        "en": {"duration": "PT1M42S", "bytes": "1630893"},
    },
    "b03": {
        "slug": "airport",
        "es": {"duration": "PT1M33S", "bytes": "1491501"},
        "en": {"duration": "PT1M40S", "bytes": "1600557"},
    },
    "b04": {
        "slug": "portfolio-evolution",
        "es": {"duration": "PT1M38S", "bytes": "1571373"},
        "en": {"duration": "PT1M34S", "bytes": "1506477"},
    },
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


def localize_jsonld(raw_json: str, pid: str, route: str, lang_dict: dict, lc: str) -> str:
    m_lead = re.match(r"^(\n?)([ \t]*)(?=\{)", raw_json)
    lead = m_lead.group(1) if m_lead else ""
    base_indent = m_lead.group(2) if m_lead else ""
    m_trail = re.search(r"(\n[ \t]*)$", raw_json)
    trail = m_trail.group(1) if m_trail else ""

    data = json.loads(raw_json)
    is_es = lc == "es"
    home_url = "https://jdsaire.com/" if is_es else "https://jdsaire.com/en/"
    page_url = f"{home_url}{route}"

    for node in data.get("@graph", []):
        ntype = node.get("@type")
        if ntype in ("Person", "WebSite"):
            continue
        if ntype == "BreadcrumbList":
            node["@id"] = f"{page_url}#breadcrumb"
            for item in node.get("itemListElement", []):
                pos = item.get("position")
                if pos == 1:
                    item["name"] = lang_dict.get("nav_home", "Inicio" if is_es else "Home")
                    item["item"] = home_url
                elif pos == 2:
                    raw_item = item.get("item", "")
                    if raw_item.endswith("#work"):
                        item["name"] = lang_dict.get("nav_briefs", "Casos" if is_es else "Work")
                        item["item"] = f"{home_url}#work"
                    elif raw_item.endswith("#services"):
                        item["name"] = lang_dict.get("nav_services", "Servicios" if is_es else "Services")
                        item["item"] = f"{home_url}#services"
                    elif raw_item.endswith("/history/"):
                        item["name"] = lang_dict.get("nav_evolution", "Historia" if is_es else "History")
                        item["item"] = page_url
                    elif raw_item.endswith("/design-system/"):
                        item["name"] = lang_dict.get("nav_design_system", "Design System")
                        item["item"] = page_url
                elif pos == 3:
                    item["item"] = page_url
                    if pid in BRIEF_CASE_NAMES[lc]:
                        item["name"] = BRIEF_CASE_NAMES[lc][pid][0]
                    elif pid == "svc-fde":
                        item["name"] = "Forward Deployed Engineer"
                    elif pid == "svc-edu":
                        item["name"] = "Marca a Código en el Aula" if is_es else "Brand to Code Courses"
        elif ntype == "ProfilePage":
            node["@id"] = f"{page_url}#webpage"
            node["url"] = page_url
            node["name"] = lang_dict["page_title"]
            node["description"] = lang_dict["page_description"]
            node["inLanguage"] = lc
            if isinstance(node.get("breadcrumb"), dict):
                node["breadcrumb"]["@id"] = f"{page_url}#breadcrumb"
        elif ntype == "CreativeWork":
            node["@id"] = f"{page_url}#system"
            node["url"] = page_url
            node["name"] = lang_dict["page_title"].split(" · ")[0]
            node["description"] = lang_dict["page_description"]
            node["inLanguage"] = lc
        elif ntype == "Article":
            node["@id"] = f"{page_url}#article"
            node["headline"] = lang_dict["page_title"]
            if pid in BRIEF_CASE_NAMES[lc]:
                node["name"] = BRIEF_CASE_NAMES[lc][pid][1]
            node["description"] = lang_dict["page_description"]
            node["url"] = page_url
            node["mainEntityOfPage"] = page_url
            node["inLanguage"] = lc
        elif ntype == "Service":
            node["@id"] = f"{page_url}#service"
            node["url"] = page_url
            node["description"] = lang_dict["page_description"]
            if pid == "svc-edu":
                node["name"] = lang_dict["page_title"].split(" · ")[0]
                node["alternateName"] = "AI Educator: Brand to Code Courses" if is_es else "Cursos de IA: Marca a Código"
            elif pid == "svc-fde":
                node["name"] = lang_dict["page_title"].split(" · ")[0]
        elif ntype == "WebPage":
            node["@id"] = f"{page_url}#webpage"
            node["url"] = page_url
            node["name"] = lang_dict["page_title"]
            node["description"] = lang_dict["page_description"]
            node["inLanguage"] = lc
            if isinstance(node.get("about"), dict):
                node["about"]["@id"] = f"{page_url}#system" if pid == "design-system" else f"{page_url}#service"
            if isinstance(node.get("breadcrumb"), dict):
                node["breadcrumb"]["@id"] = f"{page_url}#breadcrumb"
            if isinstance(node.get("mainEntity"), dict):
                node["mainEntity"]["@id"] = f"{page_url}#faq"
        elif ntype == "FAQPage":
            node["@id"] = f"{page_url}#faq"
            if pid == "svc-fde":
                q_pfx, a_pfx = "fde_faq_q", "fde_faq_a"
            elif pid == "svc-edu":
                q_pfx, a_pfx = "edu_faq_q", "edu_faq_a"
            elif pid == "design-system":
                q_pfx, a_pfx = "ds_faq_q", "ds_faq_a"
            elif "act6_faq_q1" in lang_dict and "act6_faq_a1" in lang_dict:
                q_pfx, a_pfx = "act6_faq_q", "act6_faq_a"
            else:
                q_pfx, a_pfx = "faq_q", "faq_a"
            faq_entities = []
            idx = 1
            while f"{q_pfx}{idx}" in lang_dict and f"{a_pfx}{idx}" in lang_dict:
                faq_entities.append({
                    "@type": "Question",
                    "name": strip_tags_plain(lang_dict[f"{q_pfx}{idx}"]),
                    "acceptedAnswer": {
                        "@type": "Answer",
                        "text": strip_tags_plain(lang_dict[f"{a_pfx}{idx}"]),
                    },
                })
                idx += 1
            node["mainEntity"] = faq_entities
        elif ntype == "PodcastEpisode":
            meta = BRIEF_AUDIO_META.get(pid)
            node["@id"] = f"{page_url}#audio"
            node["url"] = f"{page_url}#deep-dive-audio"
            node["inLanguage"] = lc
            if "audio_title" in lang_dict:
                node["name"] = lang_dict["audio_title"]
            if "audio_desc" in lang_dict:
                node["description"] = lang_dict["audio_desc"]
            if meta:
                am = meta[lc]
                node["duration"] = am["duration"]
                media = node.get("associatedMedia")
                if isinstance(media, dict):
                    media["contentUrl"] = f"https://jdsaire.com/assets/audio/briefs/{meta['slug']}-{lc}.mp3"
                    media["duration"] = am["duration"]
                    media["contentSize"] = am["bytes"]
                    media["inLanguage"] = lc
                    if "audio_title" in lang_dict:
                        media["name"] = lang_dict["audio_title"]
                    if "audio_desc" in lang_dict:
                        media["description"] = lang_dict["audio_desc"]
        elif ntype == "AudioObject":
            meta = BRIEF_AUDIO_META.get(pid)
            node["inLanguage"] = lc
            if "audio_title" in lang_dict:
                node["name"] = lang_dict["audio_title"]
            if "audio_desc" in lang_dict:
                node["description"] = lang_dict["audio_desc"]
            if meta:
                am = meta[lc]
                node["contentUrl"] = f"https://jdsaire.com/assets/audio/briefs/{meta['slug']}-{lc}.mp3"
                node["duration"] = am["duration"]
                node["contentSize"] = am["bytes"]

    dumped = json.dumps(data, ensure_ascii=False, indent=2)
    if base_indent:
        dumped = "\n".join((base_indent + ln) if ln else ln for ln in dumped.splitlines())
    return lead + dumped + trail


class PassA(HTMLParser):
    """Collect exact inner-body replacement spans (data-i18n*, JSON-LD, inline module imports, langLabel)."""

    def __init__(self, src: str, pid: str, route: str, lang_dict: dict, lc: str, rebase_from_root: bool):
        super().__init__(convert_charrefs=False)
        self.src = src
        self.pid = pid
        self.route = route
        self.lang_dict = lang_dict
        self.lc = lc
        self.rebase_from_root = rebase_from_root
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
                    self.edits.append((inner_start, end_start, localize_jsonld(inner, self.pid, self.route, self.lang_dict, self.lc)))
                elif self.rebase_from_root and stype == "module" and "src" not in d and "../../assets/" in inner:
                    self.edits.append((inner_start, end_start, inner.replace("../../assets/", "../../../assets/")))
            elif d.get("id") in ("langLabel", "overlayLangLabel"):
                self.edits.append((inner_start, end_start, self.lc.upper()))
            elif "data-i18n-html" in d:
                k = d["data-i18n-html"]
                if k in self.lang_dict:
                    self.edits.append((inner_start, end_start, self.lang_dict[k]))
            elif "data-i18n" in d:
                k = d["data-i18n"]
                if k in self.lang_dict:
                    self.edits.append((inner_start, end_start, html.escape(self.lang_dict[k], quote=False)))
            elif "data-i18n-link" in d:
                text_k, link_k = d["data-i18n-link"].split("|", 1)
                if text_k in self.lang_dict and link_k in self.lang_dict:
                    self.edits.append(
                        (
                            inner_start,
                            end_start,
                            render_links_html(
                                self.lang_dict[text_k],
                                self.lang_dict[link_k],
                                d.get("data-href"),
                                d.get("data-legal-target"),
                            ),
                        )
                    )
            elif "data-i18n-list" in d:
                k = d["data-i18n-list"]
                if k in self.lang_dict:
                    self.edits.append((inner_start, end_start, render_lists_html(self.lang_dict[k])))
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

    def __init__(self, src: str, pid: str, route: str, depth: int, lang_dict: dict, lc: str, rebase_from_root: bool):
        super().__init__(convert_charrefs=False)
        self.src = src
        self.pid = pid
        self.route = route
        self.depth = depth
        self.lang_dict = lang_dict
        self.lc = lc
        self.rebase_from_root = rebase_from_root
        self.offs = line_offsets(src)
        self.edits: list[tuple[int, int, str]] = []
        self.es_rel = ("../" * (depth + 1)) + route
        self.en_rel = ("../" * depth) + "en/" + route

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

        is_es = self.lc == "es"
        es_url = f"https://jdsaire.com/{self.route}"
        en_url = f"https://jdsaire.com/en/{self.route}"
        canon_url = es_url if is_es else en_url
        nav_depth = self.depth + (1 if self.rebase_from_root else 0)

        if tag == "html":
            set_attr("lang", "es" if is_es else "en")
            set_attr("data-lang", "ES" if is_es else "EN")
            set_attr("data-nav-depth", str(nav_depth))
        elif tag == "link" and d.get("rel") == "canonical":
            set_attr("href", canon_url)
        elif tag == "link" and d.get("rel") == "alternate" and d.get("hreflang") in ("en", "es", "x-default"):
            hl = d.get("hreflang")
            set_attr("href", es_url if hl == "es" else en_url)
        elif tag == "meta" and d.get("property") == "og:url":
            set_attr("content", canon_url)
        elif tag == "meta" and d.get("property") == "og:locale":
            set_attr("content", "es_ES" if is_es else "en_US")
        elif tag == "meta" and d.get("property") == "og:locale:alternate":
            set_attr("content", "en_US" if is_es else "es_ES")
        elif tag == "a" and ("nav__lang-option" in (d.get("class") or "") or "nav__overlay-lang-option" in (d.get("class") or "")):
            is_overlay = "nav__overlay-lang-option" in (d.get("class") or "")
            base_cls = "nav__overlay-lang-option nav__util-row" if is_overlay else "nav__lang-option nav__util-row"
            active_cls = "nav__overlay-lang-option--active" if is_overlay else "nav__lang-option--active"
            target_lang = d.get("data-lang")
            if (is_es and target_lang == "ES") or (not is_es and target_lang == "EN"):
                set_attr("class", f"{base_cls} {active_cls}")
                set_attr("href", "./")
                set_attr("aria-current", "page")
            elif target_lang == "EN":
                set_attr("class", base_cls)
                set_attr("href", self.en_rel)
                del_attr("aria-current")
            elif target_lang == "ES":
                set_attr("class", base_cls)
                set_attr("href", self.es_rel)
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
            if k and k in self.lang_dict:
                set_attr(target_attr, self.lang_dict[k])

        # Relative asset rebasing (skip canonical/alternate/meta/language-switcher)
        is_lang_link = tag == "a" and "data-lang" in d
        if not is_lang_link and not (tag == "link" and d.get("rel") in ("canonical", "alternate")) and tag != "meta":
            if self.pid == "resume" and "data-cv-href" in d and "resume_cv_href" in self.lang_dict:
                cv_href = self.lang_dict["resume_cv_href"]
                set_attr("href", ("../" + cv_href) if self.rebase_from_root else cv_href)
            elif self.rebase_from_root:
                is_locale_media = "data-locale-media" in d
                for attr_name in ("href", "src", "poster", "data-src", "data-video-src"):
                    val = d.get(attr_name)
                    if val is not None:
                        rebased = rebase_asset_url(val, self.route)
                        if is_locale_media and "-es.webp" in rebased:
                            rebased = rebased.replace("-es.webp", "-en.webp")
                        if is_locale_media and "-es.mp3" in rebased:
                            rebased = rebased.replace("-es.mp3", "-en.mp3")
                        if rebased != val:
                            set_attr(attr_name, rebased)
                for attr_name in ("srcset", "data-srcset"):
                    val = d.get(attr_name)
                    if val is not None:
                        rebased = rebase_srcset(val, self.route)
                        if is_locale_media and "-es.webp" in rebased:
                            rebased = rebased.replace("-es.webp", "-en.webp")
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
            if sc.scripts and non_hash == ["'none'"]:
                non_hash = ["'self'"]
            self_tok = [p for p in non_hash if p == "'self'"]
            other_tok = [p for p in non_hash if p != "'self'"]
            out_dirs.append(" ".join(["script-src", *self_tok, *sc.scripts, *other_tok]))
        elif name == "style-src-elem":
            non_hash = [p for p in parts[1:] if not p.startswith("'sha256-")]
            out_dirs.append(" ".join(["style-src-elem", *non_hash, *sc.styles]))
        else:
            out_dirs.append(d)
    return html_text[:m.start(2)] + "; ".join(out_dirs) + html_text[m.end(2):]


def render_canonical_page(src_html: str, cfg: dict, lc: str, rebase_from_root: bool) -> str:
    lang_dict = load_merged_dict(cfg["dicts"], lc)

    pass_a = PassA(src_html, cfg["id"], cfg["route"], lang_dict, lc, rebase_from_root)
    pass_a.feed(src_html)
    mid_src = apply_edits(src_html, pass_a.edits)

    pass_b = PassB(mid_src, cfg["id"], cfg["route"], cfg["depth"], lang_dict, lc, rebase_from_root)
    pass_b.feed(mid_src)
    final_src = apply_edits(mid_src, pass_b.edits)

    return recompute_csp(final_src)


def render_es_redirect_stub(cfg: dict) -> str:
    rel_target = ("../" * (cfg["depth"] + 1)) + cfg["route"]
    canon_url = f"https://jdsaire.com/{cfg['route']}"
    target_attr = html.escape(rel_target, quote=True)
    target_js = json.dumps(rel_target)
    depth_str = str(cfg["depth"] + 1)

    stub = f"""<!DOCTYPE html>
<html lang="es" data-nav-depth="{depth_str}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; style-src-elem 'self'; style-src-attr 'unsafe-inline'; img-src 'self'; font-src 'self'; connect-src 'self'; form-action 'none'; base-uri 'none'">
<title>Redirigiendo a la versión en español</title>
<meta http-equiv="refresh" content="0; url={target_attr}">
<link rel="canonical" href="{html.escape(canon_url, quote=True)}">
<meta name="robots" content="noindex, follow">
<style>
  :root{{color-scheme:dark;}}
  html{{background:#000;}}
  body{{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;
       padding:2rem;background:#000;color:rgba(255,255,255,0.72);
       font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Helvetica,Arial,sans-serif;
       font-size:1rem;line-height:1.6;text-align:center;}}
  a{{color:#fff;border-bottom:1px solid #A100FF;text-decoration:none;padding-bottom:1px;}}
  a:hover,a:focus-visible{{color:#A100FF;}}
  a:focus-visible{{outline:2px solid #A100FF;outline-offset:3px;}}
</style>
<script>location.replace({target_js}+location.search+location.hash);</script>
</head>
<body>
  <p>Esta ruta ahora vive en la raíz en español. <a href="{target_attr}">Continuar</a>.</p>
</body>
</html>
"""
    return recompute_csp(stub)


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
    script_toks = dirs.get("script-src", [])
    style_toks = dirs.get("style-src-elem", [])
    if sc.scripts and "'none'" in script_toks:
        fail.append(f"{rel_path}: script-src combines 'none' with inline script hashes")
    script_hashes = [t for t in script_toks if t.startswith("'sha256-")]
    style_hashes = [t for t in style_toks if t.startswith("'sha256-")]
    if set(script_hashes) != set(sc.scripts) or len(script_hashes) != len(sc.scripts):
        fail.append(f"{rel_path}: script-src SHA-256 mismatch (csp={script_hashes}, actual={sc.scripts})")
    if set(style_hashes) != set(sc.styles) or len(style_hashes) != len(sc.styles):
        fail.append(f"{rel_path}: style-src-elem SHA-256 mismatch (csp={style_hashes}, actual={sc.styles})")


def verify_head_and_schema(rel_path: str, src: str, route: str, lc: str, expected_depth: int, fail: list[str]) -> None:
    is_es = lc == "es"
    exp_canon = f"https://jdsaire.com/{'' if is_es else 'en/'}{route}"
    exp_es = f"https://jdsaire.com/{route}"
    exp_en = f"https://jdsaire.com/en/{route}"

    html_m = re.search(r"<html\b[^>]*>", src)
    html_tag = html_m.group(0) if html_m else ""
    if f'lang="{lc}"' not in html_tag or f'data-lang="{lc.upper()}"' not in html_tag or f'data-nav-depth="{expected_depth}"' not in html_tag:
        fail.append(f"{rel_path}: <html> attributes mismatch ({html_tag})")

    canon = re.search(r'<link\s+rel="canonical"\s+href="([^"]+)">', src)
    if not canon or canon.group(1) != exp_canon:
        fail.append(f"{rel_path}: canonical mismatch ({canon.group(1) if canon else None} != {exp_canon})")

    alts = dict(re.findall(r'<link\s+rel="alternate"\s+hreflang="([^"]+)"\s+href="([^"]+)">', src))
    if alts != {"es": exp_es, "en": exp_en, "x-default": exp_en}:
        fail.append(f"{rel_path}: reciprocal hreflang mismatch ({alts})")

    og_url = re.search(r'<meta\s+property="og:url"\s+content="([^"]+)">', src)
    if not og_url or og_url.group(1) != exp_canon:
        fail.append(f"{rel_path}: og:url mismatch ({og_url.group(1) if og_url else None} != {exp_canon})")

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
            exp_home = "https://jdsaire.com/" if is_es else "https://jdsaire.com/en/"
            for node in graph:
                if node.get("@type") in ("Article", "WebPage", "ProfilePage") and node.get("inLanguage") != lc:
                    fail.append(f"{rel_path}: JSON-LD {node.get('@type')} inLanguage={node.get('inLanguage')!r} != {lc!r}")
                if node.get("@type") == "BreadcrumbList":
                    items = node.get("itemListElement", [])
                    if items and items[0].get("item") != exp_home:
                        fail.append(f"{rel_path}: BreadcrumbList[0].item={items[0].get('item')!r} != {exp_home!r}")
        except json.JSONDecodeError as exc:
            fail.append(f"{rel_path}: invalid JSON-LD ({exc})")


def cmd_write() -> int:
    os.chdir(ROOT)
    root_written = 0
    en_written = 0
    stub_written = 0
    for cfg in PAGES:
        root_path = ROOT / cfg["root"]
        root_src = root_path.read_text(encoding="utf-8")
        rendered_root = render_canonical_page(root_src, cfg, "es", rebase_from_root=False)
        root_path.write_text(rendered_root, encoding="utf-8")
        root_written += 1

        en_path = ROOT / cfg["en"]
        en_path.parent.mkdir(parents=True, exist_ok=True)
        rendered_en = render_canonical_page(rendered_root, cfg, "en", rebase_from_root=True)
        en_path.write_text(rendered_en, encoding="utf-8")
        en_written += 1

        stub_path = ROOT / cfg["es_stub"]
        stub_path.parent.mkdir(parents=True, exist_ok=True)
        stub_path.write_text(render_es_redirect_stub(cfg), encoding="utf-8")
        stub_written += 1

    print(json.dumps({"root_es": root_written, "en_mirrors": en_written, "es_stubs": stub_written, "failures": 0}))
    return 0


def cmd_check() -> int:
    os.chdir(ROOT)
    fail: list[str] = []
    checked_root = 0
    checked_en = 0
    checked_es_stubs = 0
    checked_legacy_stubs = 0

    for cfg in PAGES:
        root_rel = cfg["root"]
        en_rel = cfg["en"]
        stub_rel = cfg["es_stub"]
        root_path = ROOT / root_rel
        en_path = ROOT / en_rel
        stub_path = ROOT / stub_rel

        root_src = root_path.read_text(encoding="utf-8")
        checked_root += 1
        expected_root = render_canonical_page(root_src, cfg, "es", rebase_from_root=False)
        if root_src != expected_root:
            fail.append(f"{root_rel}: out of sync with ES dictionaries/meta (run python3 tools/locales.py --write)")
        verify_csp(root_rel, root_src, fail)
        verify_head_and_schema(root_rel, root_src, cfg["route"], "es", cfg["depth"], fail)

        if not en_path.exists():
            fail.append(f"{en_rel}: missing generated EN mirror (run python3 tools/locales.py --write)")
        else:
            en_src = en_path.read_text(encoding="utf-8")
            checked_en += 1
            expected_en = render_canonical_page(root_src, cfg, "en", rebase_from_root=True)
            if en_src != expected_en:
                fail.append(f"{en_rel}: out of sync with {root_rel} / EN dictionaries (run python3 tools/locales.py --write)")
            verify_csp(en_rel, en_src, fail)
            verify_head_and_schema(en_rel, en_src, cfg["route"], "en", cfg["depth"] + 1, fail)

        if not stub_path.exists():
            fail.append(f"{stub_rel}: missing generated /es/ redirect stub (run python3 tools/locales.py --write)")
        else:
            stub_src = stub_path.read_text(encoding="utf-8")
            checked_es_stubs += 1
            expected_stub = render_es_redirect_stub(cfg)
            if stub_src != expected_stub:
                fail.append(f"{stub_rel}: redirect stub out of sync (run python3 tools/locales.py --write)")
            if 'content="noindex, follow"' not in stub_src:
                fail.append(f"{stub_rel}: missing noindex, follow directive")
            exp_canon = f'href="https://jdsaire.com/{cfg["route"]}"'
            if exp_canon not in stub_src:
                fail.append(f"{stub_rel}: missing canonical link {exp_canon}")
            verify_csp(stub_rel, stub_src, fail)

    for legacy_rel in REDIRECT_STUBS:
        stub_src = (ROOT / legacy_rel).read_text(encoding="utf-8")
        checked_legacy_stubs += 1
        verify_csp(legacy_rel, stub_src, fail)

    total_csp = checked_root + checked_en + checked_es_stubs + checked_legacy_stubs
    for msg in fail:
        print(f"  {msg}")
    print(json.dumps({
        "root_es_pages": checked_root,
        "en_pages": checked_en,
        "es_redirect_stubs": checked_es_stubs,
        "legacy_redirect_stubs": checked_legacy_stubs,
        "csp_files_verified": total_csp,
        "failures": len(fail),
    }))
    print(f"failures: {len(fail)}")
    return 1 if fail else 0


def main() -> int:
    parser = argparse.ArgumentParser(description="Compile and verify canonical / (ES), /en/ (EN), and /es/ redirect stubs.")
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("--write", action="store_true", help="Compile all 12 root ES pages, 12 en/ EN pages, and 12 es/ redirect stubs.")
    mode.add_argument("--check", action="store_true", help="Verify 0 drift, SR-2 CSP hashes across 41 HTML files, hreflang, and JSON-LD.")
    args = parser.parse_args()
    return cmd_write() if args.write else cmd_check()


if __name__ == "__main__":
    raise SystemExit(main())
