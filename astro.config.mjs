// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';

import mdx from "@astrojs/mdx";

// https://astro.build/config
export default defineConfig({
  site: "https://kennylim.com",

  // Pages removed in the 2026-12 redesign keep working for old links.
  redirects: {
    "/experience": "/",
    "/what-i-do": "/",
    "/writing": "/research/",
    "/writing/the-2026-data-ai-stack": "/research/",
    "/writing/evolution-of-data-architectures": "/research/",
  },

  markdown: { shikiConfig: { theme: "nord" } },

  vite: {
    plugins: [tailwindcss()]
  },

  integrations: [mdx()]
});
