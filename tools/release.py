#!/usr/bin/env python3
"""Verify, bump, and generate GitHub Release notes for jdsaire/designops.

Standard library only. Source of truth is canonical index.html's
`<span class="footer__version">vX.Y.Z</span>`.

Usage from repository root:
  python3 tools/release.py --check
  python3 tools/release.py --version
  python3 tools/release.py --bump vX.Y.Z
  python3 tools/release.py --title [--since vX.Y.Z]
  python3 tools/release.py --notes [--since vX.Y.Z] [--out FILE]
"""
from __future__ import annotations

import argparse
import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
REPO_BLOB = "https://github.com/jdsaire/designops/blob/main/"

EN_PAGES = [
    "index.html",
    "history/index.html",
    "resume/index.html",
    "contact/index.html",
    "feedback/index.html",
    "design-system/index.html",
    "work/accreditapass/index.html",
    "work/trust-verify-brief/index.html",
    "work/airport/index.html",
    "work/portfolio-evolution/index.html",
    "services/forward-deployed-engineer/index.html",
    "services/ai-educator/index.html",
]

ES_PAGES = ["es/index.html" if p == "index.html" else f"es/{p}" for p in EN_PAGES]
ALL_CANONICAL_HTML = EN_PAGES + ES_PAGES

SEMVER_RE = re.compile(r"^v(\d+)\.(\d+)\.(\d+)$")
FOOTER_VER_RE = re.compile(r'<span class="footer__version">([^<]+)</span>')
ASSET_VER_RE = re.compile(r'(?:href|src)="[^"]*?\.(?:css|js)\?v=(\d+\.\d+\.\d+)"')
BADGE_RE = re.compile(r"Release-v(\d+\.\d+\.\d+)")
MD_LINK_RE = re.compile(r"\[([^\]]+)\]\(([^)]+)\)")


def parse_semver(ver: str) -> tuple[int, int, int] | None:
    m = SEMVER_RE.match(ver.strip())
    if not m:
        return None
    return (int(m.group(1)), int(m.group(2)), int(m.group(3)))


def read_canonical_version() -> str:
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    m = FOOTER_VER_RE.search(html)
    if not m:
        raise RuntimeError('index.html is missing <span class="footer__version">')
    return m.group(1).strip()


def detect_previous_tag(target_ver: str) -> str | None:
    target_tuple = parse_semver(target_ver)
    if not target_tuple:
        return None
    res = subprocess.run(
        ["git", "tag", "--list", "v*"],
        cwd=ROOT,
        capture_output=True,
        text=True,
        check=False,
    )
    if res.returncode != 0:
        return None
    candidates: list[tuple[tuple[int, int, int], str]] = []
    for line in res.stdout.splitlines():
        tag = line.strip()
        parsed = parse_semver(tag)
        if parsed and parsed < target_tuple:
            candidates.append((parsed, tag))
    if not candidates:
        return None
    candidates.sort(key=lambda item: item[0], reverse=True)
    return candidates[0][1]


def split_md_row(line: str) -> list[str] | None:
    stripped = line.strip()
    if not (stripped.startswith("|") and stripped.endswith("|")):
        return None
    parts = re.split(r"(?<!\\)\|", stripped[1:-1])
    if len(parts) != 5:
        return None
    return [p.strip().replace(r"\|", "|") for p in parts]


def parse_changelog_rows() -> list[dict[str, str]]:
    rows: list[dict[str, str]] = []
    text = (ROOT / "CHANGELOG.md").read_text(encoding="utf-8")
    for line in text.splitlines():
        cols = split_md_row(line)
        if not cols:
            continue
        pr_cell, ver, merged, summary, docs_cell = cols
        if not SEMVER_RE.match(ver):
            continue
        rows.append(
            {
                "pr_cell": pr_cell,
                "version": ver,
                "merged": merged,
                "summary": summary,
                "docs_cell": docs_cell,
            }
        )
    return rows


def extract_pr_label(pr_cell: str) -> str:
    m = MD_LINK_RE.search(pr_cell)
    return m.group(1) if m else pr_cell


def extract_report_path(docs_cell: str) -> str | None:
    for label, target in MD_LINK_RE.findall(docs_cell):
        if label.lower() == "report":
            return target
    return None


def report_headline(report_rel: str | None) -> str | None:
    if not report_rel:
        return None
    p = ROOT / report_rel
    if not p.exists():
        return None
    first = p.read_text(encoding="utf-8").splitlines()[0].lstrip("#").strip()
    parts = [part.strip() for part in first.split("·") if part.strip()]
    if parts and parts[0].lower() in {"completion report", "report"}:
        parts = parts[1:]
    if parts and SEMVER_RE.match(parts[0]):
        parts = parts[1:]
    title = " · ".join(parts)
    title = re.sub(r"\s*\(v\d+\.\d+\.\d+\)$", "", title).strip()
    return title or first


def absolutize_links(text: str) -> str:
    def _repl(m: re.Match[str]) -> str:
        label, target = m.group(1), m.group(2)
        if target.startswith(("http://", "https://", "#")):
            return m.group(0)
        return f"[{label}]({REPO_BLOB}{target.removeprefix('./')})"

    return MD_LINK_RE.sub(_repl, text)


def _split_top_level_semicolons(text: str) -> list[str]:
    clauses: list[str] = []
    start = 0
    depth = 0
    i = 0
    while i < len(text):
        ch = text[i]
        if ch in "([":
            depth += 1
        elif ch in ")]" and depth > 0:
            depth -= 1
        elif depth == 0 and text.startswith("; ", i):
            clauses.append(text[start:i].strip())
            start = i + 2
            i += 2
            continue
        i += 1
    tail = text[start:].strip()
    if tail:
        clauses.append(tail)
    return clauses


def summarize_clauses(summary: str, max_len: int = 340) -> str:
    clauses = _split_top_level_semicolons(summary)
    picked: list[str] = []
    cur = 0
    for cl in clauses:
        add = len(cl) + (2 if picked else 0)
        if picked and cur + add > max_len:
            break
        picked.append(cl)
        cur += add
    text = "; ".join(picked) if picked else summary
    return absolutize_links(text)


def release_title(target_ver: str, rows: list[dict[str, str]]) -> str:
    target_rows = [r for r in rows if r["version"] == target_ver]
    if target_rows:
        headline = report_headline(extract_report_path(target_rows[-1]["docs_cell"]))
        if headline:
            return f"{target_ver} · {headline}"
    return f"Release {target_ver}"


def build_release_notes(target_ver: str, since_tag: str | None) -> str:
    rows = parse_changelog_rows()
    target_tuple = parse_semver(target_ver)
    if not target_tuple:
        raise RuntimeError(f"Invalid canonical SemVer: {target_ver!r}")
    since_tuple = parse_semver(since_tag) if since_tag else None

    included = [
        r
        for r in rows
        if (vt := parse_semver(r["version"])) is not None
        and vt <= target_tuple
        and (since_tuple is None or vt > since_tuple)
    ]

    if not included:
        raise RuntimeError(f"No CHANGELOG.md rows found for {target_ver} (since={since_tag or 'none'})")

    pr_labels = [extract_pr_label(r["pr_cell"]) for r in included]
    first_pr, last_pr = pr_labels[0], pr_labels[-1]
    pr_span = first_pr if first_pr == last_pr else f"{first_pr}–{last_pr}"
    if since_tag:
        lead = f"Highlights live on `main` since `{since_tag}` ({pr_span}):"
    else:
        lead = f"Highlights live on `main` for `{target_ver}` ({pr_span}):"

    lines = [lead, ""]
    latest_report = extract_report_path(included[-1]["docs_cell"])

    for idx, row in enumerate(included):
        pr_disp = row["pr_cell"]
        report_rel = extract_report_path(row["docs_cell"])
        headline = report_headline(report_rel)
        prefix = f"**{headline or row['version']} (`{row['version']}`, {pr_disp}):**"
        is_latest = idx == len(included) - 1
        body = absolutize_links(row["summary"]) if is_latest else summarize_clauses(row["summary"])
        lines.append(f"- {prefix} {body}")

    lines.append("")
    footer_links = f"[`CHANGELOG.md`]({REPO_BLOB}CHANGELOG.md)"
    if latest_report:
        footer_links += f" · [`{Path(latest_report).name}`]({REPO_BLOB}{latest_report})"
    lines.append(f"Full ledger in {footer_links}.")
    return "\n".join(lines) + "\n"


def run_check() -> int:
    failures: list[str] = []
    canonical_ver = read_canonical_version()
    canonical_tuple = parse_semver(canonical_ver)
    if not canonical_tuple:
        failures.append(f"canonical index.html .footer__version invalid: {canonical_ver!r}")

    checked_pages = 0
    for rel in ALL_CANONICAL_HTML:
        path = ROOT / rel
        if not path.exists():
            failures.append(f"missing HTML surface: {rel}")
            continue
        checked_pages += 1
        text = path.read_text(encoding="utf-8")
        m = FOOTER_VER_RE.search(text)
        if not m:
            failures.append(f'{rel}: missing <span class="footer__version">')
        elif m.group(1).strip() != canonical_ver:
            failures.append(f"{rel}: .footer__version {m.group(1).strip()!r} != {canonical_ver!r}")

        if canonical_tuple:
            for qv in ASSET_VER_RE.findall(text):
                parsed = parse_semver(f"v{qv}")
                if not parsed or parsed < canonical_tuple:
                    failures.append(f"{rel}: stale CSS/JS query ?v={qv} < {canonical_ver}")

    readme_text = (ROOT / "README.md").read_text(encoding="utf-8")
    badge_m = BADGE_RE.search(readme_text)
    if not badge_m:
        failures.append("README.md: missing Release-vX.Y.Z badge")
    elif f"v{badge_m.group(1)}" != canonical_ver:
        failures.append(f"README.md: Release badge v{badge_m.group(1)} != {canonical_ver}")

    if f"| {canonical_ver} |" not in readme_text:
        failures.append(f"README.md: Section 7 Latest Changes missing row for {canonical_ver}")

    rows = parse_changelog_rows()
    if not any(r["version"] == canonical_ver for r in rows):
        failures.append(f"CHANGELOG.md: missing row for {canonical_ver}")

    summary = {
        "version": canonical_ver,
        "en_pages": len(EN_PAGES),
        "es_pages": len(ES_PAGES),
        "checked_pages": checked_pages,
        "failures": len(failures),
    }
    print(json.dumps(summary))
    for item in failures:
        print(f"FAIL: {item}", file=sys.stderr)
    print(f"failures: {len(failures)}")
    return 1 if failures else 0


def run_bump(new_ver: str) -> int:
    parsed = parse_semver(new_ver)
    if not parsed:
        print(f"FAIL: invalid SemVer {new_ver!r}; expected vX.Y.Z", file=sys.stderr)
        return 1
    bare_ver = new_ver.lstrip("v")
    old_ver = read_canonical_version()

    updated: list[str] = []
    for rel in EN_PAGES:
        path = ROOT / rel
        orig = path.read_text(encoding="utf-8")
        text = FOOTER_VER_RE.sub(f'<span class="footer__version">{new_ver}</span>', orig)
        text = re.sub(r'(\.(?:css|js)\?v=)\d+\.\d+\.\d+"', rf'\g<1>{bare_ver}"', text)
        if text != orig:
            path.write_text(text, encoding="utf-8")
            updated.append(rel)

    readme_path = ROOT / "README.md"
    readme_orig = readme_path.read_text(encoding="utf-8")
    readme_new = BADGE_RE.sub(f"Release-{new_ver}", readme_orig)
    readme_new = readme_new.replace(f"(`{old_ver}`)", f"(`{new_ver}`)")
    readme_new = readme_new.replace(f"| `{old_ver} · Active` |", f"| `{new_ver} · Active` |")
    if readme_new != readme_orig:
        readme_path.write_text(readme_new, encoding="utf-8")
        updated.append("README.md")

    res = subprocess.run([sys.executable, str(ROOT / "tools/locale_es.py"), "--write"], cwd=ROOT, check=False)
    if res.returncode != 0:
        return res.returncode

    print(
        json.dumps(
            {
                "bumped_from": old_ver,
                "bumped_to": new_ver,
                "updated_files": len(updated) + len(ES_PAGES),
                "next": [
                    f"Update CHANGELOG.md row and README.md Section 7 for {new_ver}",
                    "Archive Plan and Completion Report under docs/v4/ and run python3 tools/release.py --check",
                ],
            }
        )
    )
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="Verify, bump, and format release notes for jdsaire/designops.")
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("--check", action="store_true", help="Verify footer__version, cache-bust ?v=, README, and CHANGELOG parity")
    group.add_argument("--version", action="store_true", help="Print canonical index.html .footer__version")
    group.add_argument("--bump", metavar="vX.Y.Z", help="Bump footer__version, CSS/JS ?v=, README badge, and regenerate es/ mirrors")
    group.add_argument("--title", action="store_true", help="Print suggested GitHub Release title for canonical version")
    group.add_argument("--notes", action="store_true", help="Generate Markdown GitHub Release notes since previous tag")
    parser.add_argument("--since", metavar="vX.Y.Z", help="Previous release tag (auto-detected from git tags when omitted)")
    parser.add_argument("--out", metavar="FILE", help="Write release notes to FILE instead of stdout")
    args = parser.parse_args()

    if args.check:
        return run_check()
    if args.version:
        print(read_canonical_version())
        return 0
    if args.bump:
        return run_bump(args.bump)

    target_ver = read_canonical_version()
    rows = parse_changelog_rows()
    if args.title:
        print(release_title(target_ver, rows))
        return 0

    since = args.since or detect_previous_tag(target_ver)
    notes = build_release_notes(target_ver, since)
    if args.out:
        Path(args.out).write_text(notes, encoding="utf-8")
    else:
        sys.stdout.write(notes)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
