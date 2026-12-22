import { getCollection } from "astro:content";

/** Published entries, newest first. Every page uses this, so a draft can never be built or listed. */
export async function published() {
  const entries = await getCollection("research", ({ data }) => !data.draft);
  return entries.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}
