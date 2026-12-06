# Protected assets — DO NOT overwrite in CI or bulk scripts

These files define the live production site. Automated workflows must not
regenerate, shrink, or replace them without explicit human approval.

## Core site
- `index.html` — full homepage (PDF carousel, animations, tiles, effects)
- `assets/notes.css` — unified notes theme (article styles + TOC + cards)
- `assets/site.css`, `assets/site.js` (if present)

## Resumes (manual only)
- `resume.pdf` — full 4-page RU
- `resume_en.pdf` — full 4-page EN
- Source of truth is the uploaded PDF, never reportlab/auto-build

## Avatar (locked)
- `photo-avatar-240.png` — circular thumb from `photo-full.jpg`
- `photo-avatar.png` — larger square
- `photo-full.jpg` — studio portrait source
- See also `AVATAR_LOCKED.txt`

## Notes content
- All note HTML under linux/, docker/, k8s/, git/, devops/, ai-ml/,
  microservices/, postgresql/, windows/
- Especially `devops/devops-all-commands-ru.html` (must never be PLACEHOLDER)

## OG / social
- `og-image.jpg`, `og-image.png`

## Rules for agents and CI
1. Never commit a file that is dramatically smaller than the previous version
   for any path listed above (see `scripts/guard_protected_assets.py`).
2. Never write PLACEHOLDER_* into HTML notes.
3. Workflows that mutate these paths must be workflow_dispatch-only and require
   an explicit ENABLE confirmation input.
4. To update resumes or avatar: replace files manually, then commit — do not
   re-enable build-resumes / avatar regen bots.

## Notes chrome (locked design)
- `assets/notes.css` — sticky TOC sidebar + article typography
- `assets/notes.js` — reading progress bar + TOC scroll-spy (`is-active`)
- Every notes page: single `.wrap`, `body.notes-article`, `.toc.sticky-toc` as direct child of `.wrap`
- Never leave PLACEHOLDER or multi-wrap layouts on note pages
