#!/usr/bin/env python3
"""Verify sole-author identity and zero attribution leaks across commits and staged/PR diffs.

Standard library only. Enforces:
  1. Exact Author: Juan Diego S. <88201583+jdsaire@users.noreply.github.com>
  2. Exact Committer (or GitHub merge committer on push events when --allow-github-merge-committer is set)
  3. Zero attribution trailers or tool/vendor strings in commit messages and added diff lines
"""
from __future__ import annotations

import argparse
import base64
import html
import json
import re
import subprocess
import sys
from pathlib import Path

EXPECTED_NAME = "Juan Diego S."
EXPECTED_EMAIL = "88201583+jdsaire@users.noreply.github.com"
EXPECTED_ID = f"{EXPECTED_NAME} <{EXPECTED_EMAIL}>"
GITHUB_MERGE_ID = "GitHub <noreply@github.com>"

# Encoded to prevent self-matching in repository text scans.
_VENDOR_B64 = (
    "Y28tYXV0aG9yZWQtYnk=",
    "Z2VuZXJhdGVkIHdpdGg=",
    "Y2xhdWRl",
    "YW50aHJvcGlj",
    "Z2VtaW5p",
    "YW50aWdyYXZpdHk=",
    "Y29waWxvdA==",
    "YWktZ2VuZXJhdGVk",
)
_MSG_EXTRA_B64 = (
    "YWdlbnQ=",
    "YWdlbnRpYw==",
)


def _decode_pattern(items: tuple[str, ...], word_boundary: bool = False) -> re.Pattern[str]:
    words = [re.escape(base64.b64decode(item).decode("utf-8")) for item in items]
    if word_boundary:
        joined = "|".join(rf"\b{w}\b" for w in words)
    else:
        joined = "|".join(rf"(?:^|[^a-z0-9_]){w}(?:$|[^a-z0-9_])" if " " not in w else w for w in words)
    return re.compile(joined, re.IGNORECASE)


VENDOR_RE = _decode_pattern(_VENDOR_B64, word_boundary=False)
_TRAILER_RE = _decode_pattern(_VENDOR_B64[:2] + (_VENDOR_B64[-1],), word_boundary=False)
MSG_EXTRA_RE = _decode_pattern(_MSG_EXTRA_B64, word_boundary=True)


def run_git(args: list[str], check: bool = True) -> str:
    res = subprocess.run(["git", *args], capture_output=True, text=True, check=False)
    if check and res.returncode != 0:
        raise RuntimeError(f"git {' '.join(args)} failed: {res.stderr.strip()}")
    return res.stdout


def check_local_config(failures: list[str]) -> None:
    name = run_git(["config", "--get", "user.name"], check=False).strip()
    email = run_git(["config", "--get", "user.email"], check=False).strip()
    if name != EXPECTED_NAME:
        failures.append(f"git config user.name is {name!r}, expected {EXPECTED_NAME!r}")
    if email != EXPECTED_EMAIL:
        failures.append(f"git config user.email is {email!r}, expected {EXPECTED_EMAIL!r}")


def check_message_text(label: str, text: str, failures: list[str]) -> None:
    for lineno, line in enumerate(text.splitlines(), start=1):
        if line.lstrip().startswith("#"):
            continue
        if "noreply@github.com" in line.lower():
            failures.append(f"{label} line {lineno}: forbidden noreply@github.com reference")
        m = VENDOR_RE.search(line)
        if m:
            failures.append(f"{label} line {lineno}: forbidden attribution marker ({m.group(0).strip()})")
        m2 = MSG_EXTRA_RE.search(line)
        if m2:
            failures.append(f"{label} line {lineno}: forbidden role term ({m2.group(0).strip()})")


def _base_tree_files(base_ref: str, tree_cache: dict[str, list[str]]) -> list[str]:
    if base_ref not in tree_cache:
        out = run_git(["ls-tree", "-r", "--name-only", base_ref], check=False)
        tree_cache[base_ref] = [line.strip() for line in out.splitlines() if line.strip()]
    return tree_cache[base_ref]


_CANONICAL_ROUTES = frozenset({
    "",
    "history",
    "resume",
    "contact",
    "feedback",
    "design-system",
    "work/accreditapass",
    "work/trust-verify-brief",
    "work/airport",
    "work/portfolio-evolution",
    "services/forward-deployed-engineer",
    "services/ai-educator",
})


def _canonical_route_base_phrases(
    current_file: str,
    base_ref: str,
    phrase_cache: dict[str, tuple[str, ...]],
    tree_cache: dict[str, list[str]],
) -> tuple[str, ...]:
    if current_file in ("index.html", "en/index.html"):
        rel_dir = ""
    elif current_file.startswith("en/") and current_file.endswith("/index.html"):
        rel_dir = current_file[3:-len("/index.html")]
    elif current_file.endswith("/index.html"):
        rel_dir = current_file[:-len("/index.html")]
    else:
        return ()

    if rel_dir not in _CANONICAL_ROUTES:
        return ()

    cache_key = f"{base_ref}:{rel_dir}"
    if cache_key in phrase_cache:
        return phrase_cache[cache_key]

    base_html_path = "index.html" if not rel_dir else f"{rel_dir}/index.html"
    dict_paths = ["assets/i18n/en.json", "assets/i18n/es.json"]
    if not rel_dir:
        dict_paths.extend(["i18n/main.en.json", "i18n/main.es.json"])
    else:
        prefix = f"{rel_dir}/i18n/"
        dict_paths.extend(
            p for p in _base_tree_files(base_ref, tree_cache) if p.startswith(prefix) and p.endswith((".en.json", ".es.json"))
        )
    if rel_dir.startswith("work/"):
        dict_paths.extend([
            "assets/i18n/briefs/briefs-ui.en.json",
            "assets/i18n/briefs/briefs-ui.es.json",
            "assets/i18n/briefs/tags.en.json",
            "assets/i18n/briefs/tags.es.json",
            "assets/i18n/briefs/net.en.json",
            "assets/i18n/briefs/net.es.json",
        ])
    elif rel_dir == "design-system":
        dict_paths.extend([
            "assets/i18n/briefs/net.en.json",
            "assets/i18n/briefs/net.es.json",
        ])

    phrases: set[str] = set()
    for dpath in dict_paths:
        raw = run_git(["show", f"{base_ref}:{dpath}"], check=False)
        if not raw.strip():
            continue
        try:
            data = json.loads(raw)
        except json.JSONDecodeError:
            continue
        if isinstance(data, dict):
            for val in data.values():
                if isinstance(val, str) and VENDOR_RE.search(val) and not _TRAILER_RE.search(val):
                    phrases.add(val)
                    phrases.add(html.escape(val, quote=False))
                    phrases.add(html.escape(val, quote=True))

    base_html = run_git(["show", f"{base_ref}:{base_html_path}"], check=False)
    for attr_val in re.findall(r'="([^"]+)"', base_html):
        if VENDOR_RE.search(attr_val) and not _TRAILER_RE.search(attr_val):
            phrases.add(attr_val)

    ordered = tuple(sorted(phrases, key=len, reverse=True))
    phrase_cache[cache_key] = ordered
    return ordered


def check_diff_added_lines(diff_args: list[str], label: str, failures: list[str], base_ref: str = "HEAD") -> None:
    diff_out = run_git(["diff", "--unified=0", "--no-color", *diff_args], check=False)
    current_file = "<unknown>"
    phrase_cache: dict[str, tuple[str, ...]] = {}
    tree_cache: dict[str, list[str]] = {}
    for line in diff_out.splitlines():
        if line.startswith("+++ b/"):
            current_file = line[6:]
            continue
        if line.startswith("+++") or not line.startswith("+"):
            continue
        content = line[1:]
        m = VENDOR_RE.search(content)
        if m:
            scrubbed = content
            for phrase in _canonical_route_base_phrases(current_file, base_ref, phrase_cache, tree_cache):
                if phrase in scrubbed:
                    scrubbed = scrubbed.replace(phrase, "")
            m = VENDOR_RE.search(scrubbed)
        if m:
            failures.append(
                f"{label} ({current_file}): forbidden attribution marker in added line ({m.group(0).strip()})"
            )


def check_commit_range(rev_range: str, allow_github_merge_committer: bool, failures: list[str]) -> int:
    fmt = "%H%x1f%an <%ae>%x1f%cn <%ce>%x1f%P%x1f%B%x1e"
    out = run_git(["log", f"--format={fmt}", rev_range])
    records = [r for r in out.split("\x1e") if r.strip()]
    for rec in records:
        parts = rec.strip("\n").split("\x1f", 4)
        if len(parts) != 5:
            continue
        sha, author, committer, parents, body = parts
        short = sha[:8]
        if author != EXPECTED_ID:
            failures.append(f"commit {short}: author {author!r} != {EXPECTED_ID!r}")
        is_merge = len(parents.split()) > 1
        committer_ok = committer == EXPECTED_ID or (
            allow_github_merge_committer and is_merge and committer == GITHUB_MERGE_ID
        )
        if not committer_ok:
            failures.append(f"commit {short}: committer {committer!r} != {EXPECTED_ID!r}")
        check_message_text(f"commit {short} message", body, failures)
    base_ref = rev_range.split("...", 1)[0].split("..", 1)[0] or "HEAD"
    check_diff_added_lines([rev_range], f"diff {rev_range}", failures, base_ref=base_ref)
    return len(records)


def main() -> int:
    parser = argparse.ArgumentParser(description="Enforce sole-author git identity and zero AI attribution.")
    parser.add_argument("--range", dest="rev_range", help="Git revision range, e.g. BASE..HEAD")
    parser.add_argument(
        "--allow-github-merge-committer",
        action="store_true",
        help="Allow GitHub <noreply@github.com> as committer on merge commits during push CI",
    )
    parser.add_argument("--hook-pre-commit", action="store_true", help="Run pre-commit checks on config and staged diff")
    parser.add_argument("--hook-commit-msg", metavar="MSG_FILE", help="Run commit-msg checks on commit message file")
    args = parser.parse_args()

    failures: list[str] = []
    checked_commits = 0

    if args.hook_pre_commit:
        check_local_config(failures)
        check_diff_added_lines(["--cached"], "staged diff", failures)
    elif args.hook_commit_msg:
        check_local_config(failures)
        msg_text = Path(args.hook_commit_msg).read_text(encoding="utf-8")
        check_message_text("commit-msg", msg_text, failures)
        check_diff_added_lines(["--cached"], "staged diff", failures)
    elif args.rev_range:
        checked_commits = check_commit_range(args.rev_range, args.allow_github_merge_committer, failures)
    else:
        check_local_config(failures)
        check_diff_added_lines(["--cached"], "staged diff", failures)

    if failures:
        for item in failures:
            print(f"FAIL: {item}", file=sys.stderr)
        print(f"failures: {len(failures)}")
        return 1

    print(f"authorship ok (commits: {checked_commits}, failures: 0)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
