# kenlim.site

Personal site + blog: **Astro 7 (TypeScript, strict) + Tailwind v4**, fully static, built for GitHub Pages. Two pages: About (`/`) and Research (`/research`: research papers and a technical blog, one section each). Dark Nord theme only.

**Code location:** `/Users/kenlim/dev/kenlim-site` on your Mac.

## Daily commands

```bash
cd ~/dev/kenlim-site
npm run dev -- --port 4321 --background   # local preview (astro dev status/stop/logs to manage)
npm run build                          # static output in dist/
npm test                               # exporter, citation and build checks (also run before each deploy)
```

## Publish a new post

```bash
npm run post -- "The title of my piece"
```

That creates `src/content/research/<slug>.mdx` from the template with today's date, in **draft mode** (hidden from the site). Write it, set `draft: false`, push (below). MDX notes: tables are plain markdown; avoid a raw `<` character (write "under" instead); reusable diagrams are components — `PhaseDiagram`, `EvolutionTimeline`, `StartupStackDiagram` — see `src/content/research/_template.mdx` for usage.

Every entry needs `type` (`paper` or `blog`; add categories in `src/lib/categories.ts`) and `draft`. Optional: `authors`, `abstract`, `venue` ("Under review", "NeurIPS 2027"), `doi`, `pdf` (put the file in `public/papers/` and write `/papers/x.pdf`), `code` (a URL), `tags` (topics).

## Publish a marimo notebook

```bash
npm run notebook -- ~/path/to/notebook.py          # add --code to show the Python too
```

This runs the notebook, saves a static page in `src/content/notebooks/`, and creates a draft entry in `src/content/research/`. Edit the entry, set `draft: false`, then deploy. Run it again to refresh the page; your entry is kept. The notebook needs a `# /// script` header that lists its packages. To attach a notebook to an entry you already have, give the file the same name and add `notebook: "project/folder/file.py"` to the entry first. Everything the notebook displays becomes public, and drafts are visible in this public repo even though the site does not show them.

Then deploy:

```bash
git add -A && git commit -m "post: the title of my piece" && git push
```

## One-time deploy to GitHub Pages

The live site deploys from **https://github.com/kennylim/kennylim.github.io** (public, custom domain kennylim.com via `public/CNAME`). `site: "https://kennylim.com"` is already set in `astro.config.mjs`; no `base` needed.

Pushing to `main` there triggers `.github/workflows/deploy.yml` (GitHub Actions Pages). The kennylim/kennylim-site repo is the private working mirror.

## Edit copy

- About page: `src/pages/index.astro`
- Mascot: `src/components/Mascot.astro` and `MascotOrbit.astro` (to remove it, delete both files and the two mascot lines in `index.astro`)
- Layout and nav: `src/layouts/Layout.astro`; colors: `src/styles/global.css`
- Diagrams: `src/components/*.astro`
- Posts: `src/content/research/`
