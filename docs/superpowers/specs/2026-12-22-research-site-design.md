# Research site design

Approved by Ken on 2026-12-22.

**Goal:** kennylim.com becomes one intro page plus one research page that marimo notebooks publish to.
**Not a goal:** a résumé, a light theme, or notebooks that readers can re-run.

## Approaches

| Option | Trade-off |
|---|---|
| One dated list with type tags (Transformer Circuits). **Picked.** | Looks complete with few entries; needs a tag to tell papers from posts |
| Separate publications and blog (al-folio, Karpathy) | Familiar to academics; looks empty until there are many papers |
| Interactive marimo (WASM) pages | Readers can re-run code; slow to load, and not every package works |

## Design

- `/`: animated mascot, short intro, latest research, contact links (no phone number).
- `/research`: one list tagged `paper`, `post` or `notebook`, with a link row (PDF, code, notebook).
- `/research/<slug>`: abstract, contents, body or notebook, BibTeX citation with a copy button.
- `npm run notebook -- file.py`: static marimo export plus a draft listing. Drafts are never built.
- `/experience` and `/what-i-do` redirect to `/`; `/writing` and the old essay links redirect to `/research`.
- Dark Nord only. Colors come from proplens `notebooks/paper.css` and `theme.py`.
- Mascot: a database cylinder in glasses who swallows messy data and turns it into a tiny AI robot (Ken: about being a
  data and AI person). It is SVG and CSS, can be paused, and stays still under `prefers-reduced-motion`.
- The two existing essays stay as drafts.
