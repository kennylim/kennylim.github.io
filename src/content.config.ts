import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { categoryNames } from './lib/categories';

const research = defineCollection({
  loader: glob({ base: './src/content/research', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    type: z.enum(categoryNames),
    authors: z.array(z.string()).nonempty().default(['Ken Lim']),
    abstract: z.string().optional(),
    venue: z.string().optional(), // where it appeared, or its status: "Under review"
    doi: z.string().startsWith('10.').optional(),
    pdf: z.string().optional(),
    code: z.string().url().optional(),
    // the notebook's project/folder/file.py; its page is src/content/notebooks/<slug>.html, written by `npm run notebook`
    notebook: z.string().optional(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean() // required, so forgetting it fails the build instead of publishing,
  }),
});

export const collections = { research };
