import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

// Notable hikes: a curated set, no dates. Each has a line in src/content/hikes/<slug>.geojson.
const hikes = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/hikes' }),
  schema: ({ image }) => z.object({
    name: z.string(),
    area: z.string(),
    kind: z.enum(['hike', 'scramble', 'climb']),
    led: z.boolean().default(false),
    trailWork: z.boolean().default(false),
    featured: z.boolean().default(false),
    order: z.number(),
    photo: image().optional(),
  }),
});

// Case studies. Drafted by Claude from the READMEs and Keegan's own words; Keegan edits and approves them.
const work = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/work' }),
  schema: z.object({
    name: z.string(),
    color: z.string(),
    icon: z.string(),
    summary: z.string(),
    links: z.array(z.object({ label: z.string(), url: z.string().url() })),
    // The live app, for the page's SoftwareApplication structured data. Left out when there is nothing to point at.
    app: z.object({ url: z.string().url(), category: z.string(), os: z.string() }).optional(),
  }),
});

export const collections = { hikes, work };
