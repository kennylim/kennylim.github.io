# Research site design

Approved by Ken on 2026-12-22.

**Goal:** kennylim.com becomes one intro page plus one page for research papers and technical notes, on any topic.
**Not a goal:** a résumé, a light theme, or notebooks that readers can re-run.

## Approaches

| Option | Trade-off |
|---|---|
| One page, one section per category. **Picked by Ken.** | Papers and posts are easy to tell apart on one page; a section can start empty |
| Separate publications and blog pages (al-folio) | Familiar to academics; looks empty until there are many papers |
| Interactive marimo (WASM) pages | Readers can re-run code; slow to load, and not every package works |

## Design

- `/`: animated mascot, short intro with an email link (no phone number), latest work.
- `/research`, labelled "Writing" (the URL stays so links keep working): one section per category (research papers, technical notes; more can be added), each entry with venue or
  status, a plain summary, topics and a link row (PDF, DOI, code, notebook).
- `/research/<slug>`: abstract, contents, body or notebook, BibTeX citation with a copy button.
- `npm run notebook -- file.py`: static marimo export plus a draft listing. Drafts are never built.
- `/experience` and `/what-i-do` redirect to `/`; `/writing` and the old essay links redirect to `/research`.
- Dark Nord only. Colors come from proplens `notebooks/paper.css` and `theme.py`.
- Mascot: a small manga-style drawing of Ken beside the intro, drawn from his photo (the photo is not in the repo).
  In a hoodie, khakis and sneakers he takes an idea to a product: notes it down, researches it, sketches it, builds it on
  a laptop, then shows the finished app and celebrates. SVG and CSS. It opens as a still, waving
  picture and only moves after the play button is pressed.
- Type is small: 14px body, 24px page titles, one scale in `global.css`.
- First paper: https://doi.org/10.5281/zenodo.25429303
- The two existing essays stay as drafts.

## Learned from award-winning academic sites (Best Personal Academic Websites Contest, 2025 and 2026)

- A plain summary on every entry (Kamšek, Myrvoll-Nilsen, Garms), not a bare citation.
- Status or venue on every paper, and links to code beside it (Garms, Kamšek).
- A copyable BibTeX citation (Garms).
- Animation that can be paused (Garms). Judges marked down small text, emoji in sentences and text inside images.
