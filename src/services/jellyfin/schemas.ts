import { z } from 'zod';

import type { MediaItem, MediaKind } from '../../domain/media';
import type { Session } from '../../domain/session';
import type { User } from '../../domain/user';
import { imageUrl } from './client';

export const ITEM_KIND: Record<MediaKind, 'Movie' | 'Series'> = {
  movie: 'Movie',
  series: 'Series',
};

function itemImage(
  id: string,
  type: string,
  tag: string | undefined,
  size: Record<string, number>,
) {
  return tag ? imageUrl(`/Items/${id}/Images/${type}/0`, { tag, quality: 90, ...size }) : undefined;
}

export const JellyfinMedia = z
  .object({
    Id: z.string(),
    Type: z.enum(['Movie', 'Series']),
    Name: z.string().nullish(),
    ProductionYear: z.number().nullish(),
    ImageTags: z.record(z.string(), z.string()).nullish(),
    BackdropImageTags: z.array(z.string()).nullish(),
  })
  .transform((item): MediaItem => ({
    id: item.Id,
    kind: item.Type === 'Series' ? 'series' : 'movie',
    title: item.Name ?? 'Untitled',
    year: item.ProductionYear ?? undefined,
    posterUrl: itemImage(item.Id, 'Primary', item.ImageTags?.Primary, { fillWidth: 400 }),
    backdropUrl: itemImage(item.Id, 'Backdrop', item.BackdropImageTags?.[0], { fillWidth: 720 }),
    logoUrl: itemImage(item.Id, 'Logo', item.ImageTags?.Logo, { maxWidth: 360 }),
  }));

export const JellyfinUser = z
  .object({
    Id: z.string(),
    Name: z.string().nullish(),
    PrimaryImageTag: z.string().nullish(),
    Policy: z.object({ IsAdministrator: z.boolean().nullish() }).nullish(),
  })
  .transform((user): User => ({
    id: user.Id,
    name: user.Name ?? 'User',
    avatarUrl: user.PrimaryImageTag
      ? imageUrl(`/Users/${user.Id}/Images/Primary`, {
          tag: user.PrimaryImageTag,
          maxHeight: 96,
          quality: 90,
        })
      : undefined,
    isAdmin: user.Policy?.IsAdministrator === true,
  }));

export const JellyfinSession = z
  .object({ AccessToken: z.string().min(1) })
  .transform((result): Session => ({ accessToken: result.AccessToken }));
