# Research site design

Approved by Ken on 2026-12-22.

**Goal:** kennylim.com becomes one intro page plus one neutral page for papers and articles on any topic.
**Not a goal:** a résumé, a light theme, or notebooks that readers can re-run.

## Approaches

| Option | Trade-off |
|---|---|
| One dated list with type tags (Transformer Circuits). **Picked.** | Looks complete with few entries; needs a tag to tell papers from posts |
| Separate publications and blog (al-folio, Karpathy) | Familiar to academics; looks empty until there are many papers |
| Interactive marimo (WASM) pages | Readers can re-run code; slow to load, and not every package works |

## Design

- `/`: animated mascot, short intro, latest research, contact links (no phone number).
- `/research`: one list of papers and articles, with venue or status, topics, a one-line summary and a link row
  (PDF, DOI, code, notebook). Filters by type and topic appear once there is something to filter.
- `/research/<slug>`: abstract, contents, body or notebook, BibTeX citation with a copy button.
- `npm run notebook -- file.py`: static marimo export plus a draft listing. Drafts are never built.
- `/experience` and `/what-i-do` redirect to `/`; `/writing` and the old essay links redirect to `/research`.
- Dark Nord only. Colors come from proplens `notebooks/paper.css` and `theme.py`.
- Mascot: Ken as an engineer with a database for a head. Raw data runs through pipes and a server rack to his desk,
  trains a model and comes out as an AI product; between acts he thinks. SVG and CSS, can be paused, and stays still
  under `prefers-reduced-motion`.
- The two existing essays stay as drafts.

## Learned from award-winning academic sites (Best Personal Academic Websites Contest, 2025 and 2026)

- A plain summary on every entry (Kamšek, Myrvoll-Nilsen, Garms), not a bare citation.
- Status or venue on every paper, and links to code beside it (Garms, Kamšek).
- Filters by field with counts, and a copyable BibTeX citation (Garms).
- Papers and articles in one list with type labels (Distill).
- Animation that can be paused (Garms). Judges marked down small text, emoji in sentences and text inside images.
