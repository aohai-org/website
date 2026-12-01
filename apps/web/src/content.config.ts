import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

/**
 * News posts live in src/content/news/<locale>/<slug>.md.
 * Set `draft: true` to keep a post off the site.
 */
const news = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/news' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    summary: z.string(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { news };
