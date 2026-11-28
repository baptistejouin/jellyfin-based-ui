import { z } from 'zod';

export const MediaKind = z.enum(['movie', 'series']);
export type MediaKind = z.infer<typeof MediaKind>;

export const MediaItem = z.object({
  id: z.string(),
  kind: MediaKind,
  title: z.string(),
  year: z.number().optional(),
  posterUrl: z.string().optional(),
  backdropUrl: z.string().optional(),
  logoUrl: z.string().optional(),
});
export type MediaItem = z.infer<typeof MediaItem>;
