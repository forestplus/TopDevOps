#!/usr/bin/env python3
"""Rewrite all knowledge-base HTML pages to use shared dark theme + sticky nav."""
from pathlib import Path
import re

ROOT = Path(".")
SKIP_PREFIXES = ("new/", "archive/", "backups/", "kimi/", "v4/", "build/", "scripts/")
SKIP_NAMES = {"index.html", "404.html", "CV_ParamonovD.html", "hh5.html",
              "resume_slides_en.html"}

NAV = '''<nav class="notes-topnav" aria-label="Site">
  <a href="https://t.me/TopDevOps" class="brand brand-tg" target="_blank" rel="noopener noreferrer" aria-label="Telegram @TopDevOps"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" width="18" height="18"><path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.15 1.568-.769 5.36-1.087 7.11-.134.78-.397 1.043-.66 1.07-.569.063-1.001-.375-1.552-.735-.864-.563-1.353-.912-2.192-1.46-1.027-.67-.361-1.038.225-1.64.153-.159 2.812-2.577 2.865-2.798.006-.027.013-.125-.047-.177-.06-.052-.148-.034-.212-.02-.091.024-1.532.972-4.324 2.857-.409.28-.778.418-1.108.411-.364-.009-1.064-.206-1.585-.375-.638-.208-1.145-.318-1.101-.674.023-.185.283-.374.778-.567 3.043-1.323 5.074-2.194 6.093-2.616 2.91-1.207 3.513-1.417 3.905-1.425z"/></svg>@TopDevOps</a>
  <div class="notes-topnav-links">
    <a href="/#about">Обо мне</a>
    <a href="/#experience">Опыт</a>
    <a href="/#notes">Заметки</a>
    <a href="/#contacts">Контакты</a>
    <a href="/resume.pdf">Резюме</a>
  </div>
</nav>
'''

FOOTER = '''<div class="notes-footer">
  <a href="/#notes">← Все заметки</a> ·
  <a href="/">topdevops.pro</a> ·
  Дмитрий Парамонов
</div>
'''

STYLE_RE = re.compile(r"<style\b[^>]*>.*?</style>", re.I | re.S)
BODY_OPEN_RE = re.compile(r"<body\b[^>]*>", re.I)


def should_process(path: Path) -> bool:
    rel = path.as_posix()
    if not rel.endswith(".html"):
        return False
    if path.name in SKIP_NAMES:
        return False
    if "/" not in rel:
        return False
    if any(rel.startswith(p) for p in SKIP_PREFIXES):
        return False
    return True


def transform(html: str, rel: str) -> str:
    html2, n = STYLE_RE.subn("", html, count=1)

    if "assets/notes.css" not in html2:
        depth = rel.count("/")
        rel_css = "../" * depth + "assets/notes.css"
        link = f'<link rel="stylesheet" href="{rel_css}">\n'
        if "</head>" in html2:
            html2 = html2.replace("</head>", link + "</head>", 1)
        else:
            html2 = link + html2

    if "notes-topnav" not in html2:
        m = BODY_OPEN_RE.search(html2)
        if m:
            html2 = html2[: m.end()] + "\n" + NAV + html2[m.end() :]

    if "notes-footer" not in html2:
        if "</div>\n\n</body>" in html2:
            html2 = html2.replace("</div>\n\n</body>", FOOTER + "</div>\n\n</body>", 1)
        elif "</body>" in html2:
            html2 = html2.replace("</body>", FOOTER + "\n</body>", 1)

    html2 = re.sub(
        r"(<body[^>]*)\s+style=\"[^\"]*\"",
        r"\1",
        html2,
        count=1,
        flags=re.I,
    )

    if 'name="theme-color"' not in html2:
        html2 = html2.replace(
            "</head>",
            '<meta name="theme-color" content="#050508">\n</head>',
            1,
        )

    return html2


def main() -> None:
    files = sorted(p for p in ROOT.rglob("*.html") if should_process(p))
    print(f"candidates: {len(files)}")
    changed = 0
    for p in files:
        rel = p.as_posix()
        original = p.read_text(encoding="utf-8", errors="replace")
        updated = transform(original, rel)
        if updated != original:
            p.write_text(updated, encoding="utf-8")
            changed += 1
            print("updated", rel)
        else:
            print("skip", rel)
    print(f"done: {changed}/{len(files)} updated")


if __name__ == "__main__":
    main()
