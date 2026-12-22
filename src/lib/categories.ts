/** The sections of /research, in page order. To add one (a talk, a dataset), add a line here. */
export const categories = {
  paper: { label: "research paper", heading: "Research papers", color: "text-frost" },
  blog: { label: "technical note", heading: "Technical notes", color: "text-green" },
} as const;

export type Category = keyof typeof categories;
export const categoryNames = Object.keys(categories) as [Category, ...Category[]];
