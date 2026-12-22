interface Work { slug: string; title: string; authors: string[]; date: Date; url: string }

const SPECIAL: Record<string, string> = { "\\": "\\textbackslash{}", "~": "\\textasciitilde{}", "^": "\\textasciicircum{}" };
const escape = (s: string) => s.replace(/[\\~^&%$#_{}]/g, (c) => SPECIAL[c] ?? `\\${c}`);

/** A BibTeX entry for a page on this site. The title gets double braces so BibTeX keeps its capitals. */
export function bibtex({ slug, title, authors, date, url }: Work): string {
  const surname = authors[0].trim().split(/\s+/).at(-1)!.toLowerCase().replace(/[^a-z]/g, "");
  const year = date.getUTCFullYear();
  return `@misc{${surname}${year}-${slug},
  title  = {{${escape(title)}}},
  author = {${authors.map(escape).join(" and ")}},
  year   = {${year}},
  url    = {${url}}
}`;
}
