import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const research = defineCollection({
  loader: glob({ base: './src/content/research', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    // notebook: also needs src/content/notebooks/<slug>.html, written by `npm run notebook`
    type: z.enum(['paper', 'post', 'notebook']).default('post'),
    authors: z.array(z.string()).nonempty().default(['Ken Lim']),
    abstract: z.string().optional(),
    pdf: z.string().optional(),
    code: z.string().url().optional(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

export const collections = { research };
