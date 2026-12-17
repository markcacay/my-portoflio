import { z } from 'astro/zod';

// `image` is Astro's schema helper; injected so tests can run without Astro.
export const makeWorkSchema = <I extends z.ZodType>(image: () => I) =>
  z.object({
    title: z.string(),
    name: z.string().optional(), // short display name for cards and links; defaults to the client
    client: z.string(),
    summary: z.string(),
    role: z.string(),
    stack: z.array(z.string()).min(1),
    problem: z.string(),
    approach: z.string(),
    result: z.string(),
    metrics: z.array(z.object({ label: z.string(), value: z.string() })).optional(),
    url: z.url().optional(),
    links: z.array(z.object({ label: z.string(), url: z.url() })).optional(), // extra live pages beyond `url`
    cover: image(),
    gallery: z.array(image()).optional(),
    featured: z.boolean(),
    order: z.number(),
    kind: z.enum(['wordpress', 'saas', 'ghl']),
  });

// Short label for cards, breadcrumbs and links: the display name, or the client up to its first ' (' or ','.
export const shortName = (d: { name?: string; client: string }): string => d.name ?? d.client.split(' (')[0].split(',')[0];
