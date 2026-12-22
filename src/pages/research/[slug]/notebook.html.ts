import { readFile } from "node:fs/promises";
import type { APIRoute } from "astro";
import { published } from "../../../lib/research";

// Serves the marimo export through a route, not from public/, so a draft's notebook is never deployed.
export async function getStaticPaths() {
  return (await published()).filter((e) => e.data.type === "notebook").map((e) => ({ params: { slug: e.id } }));
}

export const GET: APIRoute = async ({ params }) =>
  new Response(await readFile(`src/content/notebooks/${params.slug}.html`), { headers: { "Content-Type": "text/html" } });
