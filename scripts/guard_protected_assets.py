#!/usr/bin/env python3
"""Fail CI if protected production assets are destroyed or replaced by stubs."""
from __future__ import annotations

import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

# path -> minimum acceptable size in bytes
MIN_SIZES = {
    "index.html": 150_000,
    "assets/notes.css": 6_000,
    "resume.pdf": 70_000,
    "resume_en.pdf": 60_000,
    "photo-avatar-240.png": 40_000,
    "photo-avatar.png": 80_000,
    "photo-full.jpg": 80_000,
    "og-image.jpg": 20_000,
    "devops/devops-all-commands-ru.html": 30_000,
    "postgresql/postgresql-guide.html": 10_000,
    "windows/k8s-windows.html": 8_000,
}

FORBIDDEN_MARKERS = (
    "PLACEHOLDER_ALLINONE",
    "PLACEHOLDER_",
    "<placeholder>",
)


def git_show(path: str):
    try:
        return subprocess.check_output(
            ["git", "show", f"HEAD:{path}"],
            cwd=ROOT,
            stderr=subprocess.DEVNULL,
        )
    except subprocess.CalledProcessError:
        return None


def main() -> int:
    errors = []

    for rel, minimum in MIN_SIZES.items():
        path = ROOT / rel
        if not path.is_file():
            errors.append(f"MISSING protected file: {rel}")
            continue
        size = path.stat().st_size
        if size < minimum:
            errors.append(f"TOO SMALL {rel}: {size} bytes (min {minimum})")
        prev = git_show(rel)
        if prev is not None and len(prev) > 0:
            if size < int(len(prev) * 0.4):
                errors.append(
                    f"SHRUNK {rel}: {size} bytes now vs {len(prev)} previously "
                    f"(<40% — likely accidental overwrite)"
                )

    for html in ROOT.rglob("*.html"):
        rel = str(html.relative_to(ROOT)).replace("\\", "/")
        if any(
            rel.startswith(p)
            for p in ("new/", "archive/", "backups/", "kimi/", "v4/", "build/", ".github/")
        ):
            continue
        try:
            text = html.read_text(encoding="utf-8", errors="ignore")
        except OSError:
            continue
        for marker in FORBIDDEN_MARKERS:
            if marker in text:
                errors.append(f"FORBIDDEN marker {marker!r} in {rel}")

    index = ROOT / "index.html"
    if index.is_file():
        t = index.read_text(encoding="utf-8", errors="ignore")
        for needle in ("resume-carousel", "magnetic", "spotlight", "hero-title"):
            if needle not in t:
                errors.append(f"index.html missing feature marker: {needle}")

    notes = ROOT / "assets" / "notes.css"
    if notes.is_file():
        t = notes.read_text(encoding="utf-8", errors="ignore")
        for needle in (".lead", "pre", "table", ".toc", "td.cmd", "sticky-toc", "notes-progress"):
            if needle not in t:
                errors.append(f"assets/notes.css missing style: {needle}")

    if errors:
        print("PROTECTED ASSET GUARD FAILED:")
        for e in errors:
            print(" -", e)
        return 1

    notes_js = ROOT / "assets" / "notes.js"
    if not notes_js.is_file():
        errors.append("MISSING assets/notes.js (TOC scroll-spy)")
    print("Protected asset guard OK")
    return 0


if __name__ == "__main__":
    sys.exit(main())
