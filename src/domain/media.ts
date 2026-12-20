import { z } from 'zod';

import { RequestStatus } from './request';

export const MediaKind = z.enum(['movie', 'series']);
export type MediaKind = z.output<typeof MediaKind>;

export const LibrarySort = z.enum(['name', 'released', 'added', 'runtime', 'random']);
export type LibrarySort = z.output<typeof LibrarySort>;

export const SortOrder = z.enum(['asc', 'desc']);
export type SortOrder = z.output<typeof SortOrder>;

export const MediaSource = z.enum(['library', 'catalog']);
export type MediaSource = z.output<typeof MediaSource>;

export const MediaItem = z.object({
  id: z.string(),
  source: MediaSource,
  kind: MediaKind,
  title: z.string(),
  year: z.number().optional(),
  posterUrl: z.string().optional(),
  posterBlurhash: z.string().optional(),
  backdropUrl: z.string().optional(),
  backdropBlurhash: z.string().optional(),
  thumbUrl: z.string().optional(),
  thumbBlurhash: z.string().optional(),
  logoUrl: z.string().optional(),
  played: z.boolean(),
  request: RequestStatus.optional(),
});
export type MediaItem = z.output<typeof MediaItem>;

export const UserState = z.object({
  played: z.boolean(),
  favorite: z.boolean(),
  progress: z.number().min(0).max(1),
});
export type UserState = z.output<typeof UserState>;

export const WatchItem = z.object({
  id: z.string(),
  kind: z.enum(['movie', 'episode']),
  title: z.string(),
  seriesId: z.string().optional(),
  episodeTitle: z.string().optional(),
  seasonNumber: z.number().optional(),
  episodeNumber: z.number().optional(),
  imageUrl: z.string().optional(),
  imageBlurhash: z.string().optional(),
  logoUrl: z.string().optional(),
  progress: z.number().min(0).max(1),
  remainingMinutes: z.number().optional(),
  lastPlayedAt: z.string().optional(),
});
export type WatchItem = z.output<typeof WatchItem>;

export const DismissedShows = z.record(z.string(), z.number());
export type DismissedShows = z.output<typeof DismissedShows>;

export const Person = z.object({
  id: z.string(),
  source: MediaSource,
  name: z.string(),
  role: z.string().optional(),
  knownFor: z.array(z.string()).optional(),
  imageUrl: z.string().optional(),
  imageBlurhash: z.string().optional(),
});
export type Person = z.output<typeof Person>;

export const CrewGroup = z.object({
  role: z.string(),
  people: z.array(Person),
});
export type CrewGroup = z.output<typeof CrewGroup>;

export const ExternalLink = z.object({ name: z.string(), url: z.string() });
export type ExternalLink = z.output<typeof ExternalLink>;

export const Trailer = z.object({
  title: z.string(),
  url: z.string(),
  embedUrl: z.string().optional(),
});
export type Trailer = z.output<typeof Trailer>;

export const MediaTrack = z.object({
  title: z.string(),
  isDefault: z.boolean(),
});
export type MediaTrack = z.output<typeof MediaTrack>;

export const TechnicalInfo = z.object({
  container: z.string().optional(),
  sizeBytes: z.number().optional(),
  bitrate: z.number().optional(),
  video: z.string().optional(),
  audio: z.array(MediaTrack),
  subtitles: z.array(MediaTrack),
});
export type TechnicalInfo = z.output<typeof TechnicalInfo>;

export const MediaDetails = MediaItem.extend({
  tmdbId: z.string().optional(),
  overview: z.string().optional(),
  tagline: z.string().optional(),
  heroUrl: z.string().optional(),
  posterLargeUrl: z.string().optional(),
  genres: z.array(z.string()),
  tags: z.array(z.string()),
  studios: z.array(z.string()),
  countries: z.array(z.string()),
  budget: z.number().optional(),
  releaseDate: z.string().optional(),
  endDate: z.string().optional(),
  status: z.string().optional(),
  originalTitle: z.string().optional(),
  originalLanguage: z.string().optional(),
  officialRating: z.string().optional(),
  runtimeMinutes: z.number().optional(),
  links: z.array(ExternalLink),
  fullCreditsUrl: z.string().optional(),
  trailer: Trailer.optional(),
  technical: TechnicalInfo.optional(),
  cast: z.array(Person),
  crew: z.array(CrewGroup),
  userState: UserState,
});
export type MediaDetails = z.output<typeof MediaDetails>;

export type CatalogExtras = Pick<MediaDetails, 'cast' | 'crew' | 'fullCreditsUrl' | 'budget'>;

export type Credits = Pick<MediaDetails, 'cast' | 'crew'>;

export type DetailsCore = Omit<MediaDetails, keyof CatalogExtras>;

export type LibraryDetails = DetailsCore & { credits: Credits };

export const Season = z.object({
  id: z.string(),
  number: z.number(),
  name: z.string(),
  unplayedCount: z.number(),
});
export type Season = z.output<typeof Season>;

export const Episode = z.object({
  id: z.string(),
  number: z.number().optional(),
  title: z.string(),
  overview: z.string().optional(),
  runtimeMinutes: z.number().optional(),
  thumbUrl: z.string().optional(),
  thumbBlurhash: z.string().optional(),
  userState: UserState,
});
export type Episode = z.output<typeof Episode>;

export const PersonDetails = z.object({
  id: z.string(),
  name: z.string(),
  imageUrl: z.string().optional(),
  imageLargeUrl: z.string().optional(),
  biography: z.string().optional(),
  birthDate: z.string().optional(),
  deathDate: z.string().optional(),
  birthPlace: z.string().optional(),
  links: z.array(ExternalLink),
});
export type PersonDetails = z.output<typeof PersonDetails>;

export type LibraryPage = { items: MediaItem[]; total: number };

export type RecommendationReason = 'watched' | 'liked' | 'director' | 'actor';

export type Recommendation = {
  reason: RecommendationReason;
  basedOn: string;
  items: MediaItem[];
};

export type CatalogPage = {
  items: MediaItem[];
  people: Person[];
  topPerson?: Person;
  page: number;
  totalPages: number;
};
