import { z } from 'zod';

import type {
  Credits,
  CrewGroup,
  Episode,
  LibraryDetails,
  MediaItem,
  MediaKind,
  MediaTrack,
  Person,
  Season,
  Trailer,
  UserState,
  WatchItem,
} from '@/domain/media';
import type { PlaybackItem } from '@/domain/playback';
import type { Session } from '@/domain/session';
import type { User } from '@/domain/user';
import { imageUrl } from './client';

export const ITEM_KIND: Record<MediaKind, 'Movie' | 'Series'> = {
  movie: 'Movie',
  series: 'Series',
};

const TICKS_PER_MINUTE = 600_000_000;

function itemImage(
  id: string | null | undefined,
  type: string,
  tag: string | null | undefined,
  size: Record<string, number>,
) {
  return id && tag
    ? imageUrl(`/Items/${id}/Images/${type}/0`, { tag, quality: 90, ...size })
    : undefined;
}

const JellyfinBlurHashes = z.record(z.string(), z.record(z.string(), z.string())).nullish();
type JellyfinBlurHashes = z.output<typeof JellyfinBlurHashes>;

function blurhash(hashes: JellyfinBlurHashes, type: string, tag: string | null | undefined) {
  return tag ? hashes?.[type]?.[tag] : undefined;
}

type ImageCandidate = [id: string | null | undefined, type: string, tag: string | null | undefined];

function firstImage(
  hashes: JellyfinBlurHashes,
  size: Record<string, number>,
  candidates: ImageCandidate[],
) {
  for (const [id, type, tag] of candidates) {
    const url = itemImage(id, type, tag, size);
    if (url) return { url, blurhash: blurhash(hashes, type, tag) };
  }
  return undefined;
}

function minutes(ticks: number | null | undefined) {
  return ticks ? Math.max(1, Math.round(ticks / TICKS_PER_MINUTE)) : undefined;
}

const JellyfinUserData = z
  .object({
    Played: z.boolean().nullish(),
    IsFavorite: z.boolean().nullish(),
    PlaybackPositionTicks: z.number().nullish(),
    LastPlayedDate: z.string().nullish(),
  })
  .nullish();

function userState(
  data: z.output<typeof JellyfinUserData>,
  runTimeTicks: number | null | undefined,
): UserState {
  const position = data?.PlaybackPositionTicks ?? 0;
  return {
    played: data?.Played === true,
    favorite: data?.IsFavorite === true,
    progress: runTimeTicks && position ? Math.min(1, position / runTimeTicks) : 0,
  };
}

const JellyfinItem = z.object({
  Id: z.string(),
  Type: z.enum(['Movie', 'Series']),
  Name: z.string().nullish(),
  ProductionYear: z.number().nullish(),
  ImageTags: z.record(z.string(), z.string()).nullish(),
  BackdropImageTags: z.array(z.string()).nullish(),
  ImageBlurHashes: JellyfinBlurHashes,
  UserData: JellyfinUserData,
});

function mediaItem(item: z.output<typeof JellyfinItem>): MediaItem {
  return {
    id: item.Id,
    source: 'library',
    kind: item.Type === 'Series' ? 'series' : 'movie',
    title: item.Name ?? 'Untitled',
    year: item.ProductionYear ?? undefined,
    posterUrl: itemImage(item.Id, 'Primary', item.ImageTags?.Primary, { fillWidth: 600 }),
    posterBlurhash: blurhash(item.ImageBlurHashes, 'Primary', item.ImageTags?.Primary),
    backdropUrl: itemImage(item.Id, 'Backdrop', item.BackdropImageTags?.[0], { fillWidth: 720 }),
    backdropBlurhash: blurhash(item.ImageBlurHashes, 'Backdrop', item.BackdropImageTags?.[0]),
    thumbUrl: itemImage(item.Id, 'Thumb', item.ImageTags?.Thumb, { fillWidth: 720 }),
    thumbBlurhash: blurhash(item.ImageBlurHashes, 'Thumb', item.ImageTags?.Thumb),
    logoUrl: itemImage(item.Id, 'Logo', item.ImageTags?.Logo, { maxWidth: 480 }),
    played: item.UserData?.Played === true,
  };
}

export const JellyfinMedia = JellyfinItem.transform(mediaItem);

export const JellyfinTmdbId = z
  .object({ ProviderIds: z.record(z.string(), z.string().nullish()).nullish() })
  .transform((item) => item.ProviderIds?.Tmdb ?? undefined);

const JellyfinPerson = z.object({
  Id: z.string(),
  Name: z.string().nullish(),
  Role: z.string().nullish(),
  Type: z.string().nullish(),
  PrimaryImageTag: z.string().nullish(),
  ImageBlurHashes: JellyfinBlurHashes,
});
type JellyfinPerson = z.output<typeof JellyfinPerson>;

const ON_SCREEN = new Set(['Actor', 'GuestStar']);

const CREW_ROLES: Record<string, string> = {
  Creator: 'Creator',
  Director: 'Director',
  Writer: 'Writer',
  Producer: 'Producer',
  Composer: 'Music',
};
const CREW_ORDER = Object.values(CREW_ROLES);

function libraryPerson(person: JellyfinPerson, role: string | undefined): Person {
  return {
    id: person.Id,
    source: 'library',
    name: person.Name ?? 'Unknown',
    role,
    imageUrl: itemImage(person.Id, 'Primary', person.PrimaryImageTag, {
      fillWidth: 120,
      fillHeight: 120,
    }),
    imageBlurhash: blurhash(person.ImageBlurHashes, 'Primary', person.PrimaryImageTag),
  };
}

function credits(people: JellyfinPerson[]): Credits {
  const cast: Person[] = [];
  const groups = new Map<string, Map<string, Person>>();
  for (const person of people) {
    const type = person.Type ?? 'Other';
    if (ON_SCREEN.has(type)) {
      cast.push(libraryPerson(person, person.Role || undefined));
      continue;
    }
    const role = CREW_ROLES[type] ?? type;
    const group = groups.get(role) ?? new Map<string, Person>();
    groups.set(role, group);
    if (!group.has(person.Id)) {
      const detail = person.Role && person.Role !== type ? person.Role : undefined;
      group.set(person.Id, libraryPerson(person, detail));
    }
  }
  const rank = (role: string) => {
    const index = CREW_ORDER.indexOf(role);
    return index < 0 ? CREW_ORDER.length : index;
  };
  const crew: CrewGroup[] = [...groups]
    .sort(([a], [b]) => rank(a) - rank(b))
    .map(([role, members]) => ({ role, people: [...members.values()] }));
  return { cast, crew };
}

const JellyfinTrailer = z.object({ Name: z.string().nullish(), Url: z.string() });
type JellyfinTrailer = z.output<typeof JellyfinTrailer>;

function youtubeEmbed(url: string): string | undefined {
  try {
    const parsed = new URL(url);
    const id = parsed.hostname.endsWith('youtu.be')
      ? parsed.pathname.slice(1)
      : parsed.searchParams.get('v');
    return id && /youtube\.com$|youtu\.be$/.test(parsed.hostname)
      ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`
      : undefined;
  } catch {
    return undefined;
  }
}

function trailerScore(name: string): number {
  let score = 0;
  if (/official trailer/i.test(name)) score += 3;
  if (/trailer/i.test(name)) score += 1;
  if (/teaser|version|anniversary|international|b&w|clip|featurette|behind/i.test(name)) score -= 2;
  return score;
}

function trailer(trailers: JellyfinTrailer[]): Trailer | undefined {
  const chosen = trailers.reduce<JellyfinTrailer | undefined>(
    (best, current) =>
      !best || trailerScore(current.Name ?? '') > trailerScore(best.Name ?? '') ? current : best,
    undefined,
  );
  if (!chosen) return undefined;
  return { title: chosen.Name || 'Trailer', url: chosen.Url, embedUrl: youtubeEmbed(chosen.Url) };
}

const JellyfinStream = z.object({
  Type: z.string().nullish(),
  DisplayTitle: z.string().nullish(),
  IsDefault: z.boolean().nullish(),
});
type JellyfinStream = z.output<typeof JellyfinStream>;

const JellyfinMediaSource = z.object({
  Container: z.string().nullish(),
  Size: z.number().nullish(),
  Bitrate: z.number().nullish(),
  MediaStreams: z.array(JellyfinStream).nullish(),
});

function tracks(streams: JellyfinStream[], type: string): MediaTrack[] {
  return streams.flatMap((stream) =>
    stream.Type === type && stream.DisplayTitle
      ? [
          {
            title: stream.DisplayTitle.replace(/ - Default\b/, ''),
            isDefault: stream.IsDefault === true,
          },
        ]
      : [],
  );
}

function technicalInfo(source: z.output<typeof JellyfinMediaSource> | undefined) {
  if (!source) return undefined;
  const streams = source.MediaStreams ?? [];
  return {
    container: source.Container ?? undefined,
    sizeBytes: source.Size ?? undefined,
    bitrate: source.Bitrate ?? undefined,
    video: streams.find((stream) => stream.Type === 'Video')?.DisplayTitle ?? undefined,
    audio: tracks(streams, 'Audio'),
    subtitles: tracks(streams, 'Subtitle'),
  };
}

export const JellyfinDetails = JellyfinItem.extend({
  Overview: z.string().nullish(),
  Taglines: z.array(z.string()).nullish(),
  Genres: z.array(z.string()).nullish(),
  Tags: z.array(z.string()).nullish(),
  Studios: z.array(z.object({ Name: z.string().nullish() })).nullish(),
  ProductionLocations: z.array(z.string()).nullish(),
  PremiereDate: z.string().nullish(),
  EndDate: z.string().nullish(),
  Status: z.string().nullish(),
  OriginalTitle: z.string().nullish(),
  OriginalLanguage: z.string().nullish(),
  OfficialRating: z.string().nullish(),
  ExternalUrls: z.array(z.object({ Name: z.string(), Url: z.string() })).nullish(),
  MediaSources: z.array(JellyfinMediaSource).nullish(),
  RemoteTrailers: z.array(JellyfinTrailer).nullish(),
  ProviderIds: z.record(z.string(), z.string().nullish()).nullish(),
  RunTimeTicks: z.number().nullish(),
  People: z.array(JellyfinPerson).nullish(),
}).transform(
  (item): LibraryDetails => ({
    ...mediaItem(item),
    overview: item.Overview ?? undefined,
    tagline: item.Taglines?.[0],
    heroUrl: itemImage(item.Id, 'Backdrop', item.BackdropImageTags?.[0], { fillWidth: 1920 }),
    posterLargeUrl: itemImage(item.Id, 'Primary', item.ImageTags?.Primary, { fillHeight: 1600 }),
    genres: item.Genres ?? [],
    tags: item.Tags ?? [],
    studios: (item.Studios ?? []).flatMap((studio) => (studio.Name ? [studio.Name] : [])),
    countries: item.ProductionLocations ?? [],
    releaseDate: item.PremiereDate ?? undefined,
    endDate: item.EndDate ?? undefined,
    status: item.Status ?? undefined,
    originalTitle: item.OriginalTitle ?? undefined,
    originalLanguage: item.OriginalLanguage ?? undefined,
    officialRating: item.OfficialRating ?? undefined,
    runtimeMinutes: minutes(item.RunTimeTicks),
    links: (item.ExternalUrls ?? []).map((link) => ({ name: link.Name, url: link.Url })),
    technical: technicalInfo(item.MediaSources?.[0]),
    trailer: trailer(item.RemoteTrailers ?? []),
    tmdbId: item.ProviderIds?.Tmdb ?? undefined,
    credits: credits(item.People ?? []),
    userState: userState(item.UserData, item.RunTimeTicks),
  }),
);

export const JellyfinWatchItem = z
  .object({
    Id: z.string(),
    Type: z.enum(['Movie', 'Episode']),
    Name: z.string().nullish(),
    SeriesId: z.string().nullish(),
    SeriesName: z.string().nullish(),
    ParentIndexNumber: z.number().nullish(),
    IndexNumber: z.number().nullish(),
    RunTimeTicks: z.number().nullish(),
    ImageTags: z.record(z.string(), z.string()).nullish(),
    BackdropImageTags: z.array(z.string()).nullish(),
    ParentBackdropItemId: z.string().nullish(),
    ParentBackdropImageTags: z.array(z.string()).nullish(),
    ParentThumbItemId: z.string().nullish(),
    ParentThumbImageTag: z.string().nullish(),
    ParentLogoItemId: z.string().nullish(),
    ParentLogoImageTag: z.string().nullish(),
    ImageBlurHashes: JellyfinBlurHashes,
    UserData: JellyfinUserData,
  })
  .transform((item): WatchItem => {
    const size = { fillWidth: 720 };
    const logoSize = { maxWidth: 480 };
    const state = userState(item.UserData, item.RunTimeTicks);
    const position = item.UserData?.PlaybackPositionTicks ?? 0;
    const base = {
      id: item.Id,
      lastPlayedAt: item.UserData?.LastPlayedDate ?? undefined,
      progress: state.progress,
      remainingMinutes: item.RunTimeTicks ? minutes(item.RunTimeTicks - position) : undefined,
    };

    if (item.Type === 'Movie') {
      const image = firstImage(item.ImageBlurHashes, size, [
        [item.Id, 'Backdrop', item.BackdropImageTags?.[0]],
        [item.Id, 'Thumb', item.ImageTags?.Thumb],
      ]);
      return {
        ...base,
        kind: 'movie',
        title: item.Name ?? 'Untitled',
        imageUrl: image?.url,
        imageBlurhash: image?.blurhash,
        logoUrl: itemImage(item.Id, 'Logo', item.ImageTags?.Logo, logoSize),
      };
    }

    const image = firstImage(item.ImageBlurHashes, size, [
      [item.Id, 'Primary', item.ImageTags?.Primary],
      [item.ParentThumbItemId, 'Thumb', item.ParentThumbImageTag],
      [item.ParentBackdropItemId, 'Backdrop', item.ParentBackdropImageTags?.[0]],
    ]);
    return {
      ...base,
      kind: 'episode',
      title: item.SeriesName ?? item.Name ?? 'Untitled',
      seriesId: item.SeriesId ?? undefined,
      episodeTitle: item.Name ?? undefined,
      seasonNumber: item.ParentIndexNumber ?? undefined,
      episodeNumber: item.IndexNumber ?? undefined,
      imageUrl: image?.url,
      imageBlurhash: image?.blurhash,
      logoUrl: itemImage(item.ParentLogoItemId, 'Logo', item.ParentLogoImageTag, logoSize),
    };
  });

export const JellyfinPlayedEpisode = z
  .object({ SeriesId: z.string().nullish(), UserData: JellyfinUserData })
  .transform((episode) => ({
    seriesId: episode.SeriesId ?? undefined,
    lastPlayedAt: episode.UserData?.LastPlayedDate ?? undefined,
  }));

export const JellyfinSeason = z
  .object({
    Id: z.string(),
    Name: z.string().nullish(),
    IndexNumber: z.number().nullish(),
    UserData: z.object({ UnplayedItemCount: z.number().nullish() }).nullish(),
  })
  .transform(
    (season): Season => ({
      id: season.Id,
      number: season.IndexNumber ?? 0,
      name: season.Name ?? `Season ${season.IndexNumber ?? ''}`.trim(),
      unplayedCount: season.UserData?.UnplayedItemCount ?? 0,
    }),
  );

export const JellyfinEpisode = z
  .object({
    Id: z.string(),
    Name: z.string().nullish(),
    IndexNumber: z.number().nullish(),
    Overview: z.string().nullish(),
    RunTimeTicks: z.number().nullish(),
    ImageTags: z.record(z.string(), z.string()).nullish(),
    ImageBlurHashes: JellyfinBlurHashes,
    UserData: JellyfinUserData,
  })
  .transform(
    (episode): Episode => ({
      id: episode.Id,
      number: episode.IndexNumber ?? undefined,
      title: episode.Name ?? 'Untitled',
      overview: episode.Overview ?? undefined,
      runtimeMinutes: minutes(episode.RunTimeTicks),
      thumbUrl: itemImage(episode.Id, 'Primary', episode.ImageTags?.Primary, { fillWidth: 480 }),
      thumbBlurhash: blurhash(episode.ImageBlurHashes, 'Primary', episode.ImageTags?.Primary),
      userState: userState(episode.UserData, episode.RunTimeTicks),
    }),
  );

export const JellyfinUser = z
  .object({
    Id: z.string(),
    Name: z.string().nullish(),
    PrimaryImageTag: z.string().nullish(),
    Policy: z.object({ IsAdministrator: z.boolean().nullish() }).nullish(),
  })
  .transform(
    (user): User => ({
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
    }),
  );

export const JellyfinSession = z
  .object({ AccessToken: z.string().min(1) })
  .transform((result): Session => ({ accessToken: result.AccessToken }));

const TICKS_PER_SECOND = 10_000_000;

export function secondsToTicks(seconds: number): number {
  return Math.round(seconds * TICKS_PER_SECOND);
}

export const JellyfinPlaybackItem = z
  .object({
    Id: z.string(),
    Type: z.enum(['Movie', 'Episode']),
    Name: z.string().nullish(),
    SeriesId: z.string().nullish(),
    SeriesName: z.string().nullish(),
    ParentIndexNumber: z.number().nullish(),
    IndexNumber: z.number().nullish(),
    RunTimeTicks: z.number().nullish(),
    BackdropImageTags: z.array(z.string()).nullish(),
    ParentBackdropItemId: z.string().nullish(),
    ParentBackdropImageTags: z.array(z.string()).nullish(),
    UserData: JellyfinUserData,
  })
  .transform((item): PlaybackItem => {
    const position = item.UserData?.Played ? 0 : (item.UserData?.PlaybackPositionTicks ?? 0);
    const size = { fillWidth: 1920 };
    const backdropUrl =
      itemImage(item.Id, 'Backdrop', item.BackdropImageTags?.[0], size) ??
      itemImage(item.ParentBackdropItemId, 'Backdrop', item.ParentBackdropImageTags?.[0], size);
    const base = {
      id: item.Id,
      startSeconds: position / TICKS_PER_SECOND,
      durationSeconds: item.RunTimeTicks ? item.RunTimeTicks / TICKS_PER_SECOND : undefined,
      backdropUrl,
    };

    if (item.Type === 'Movie') {
      return { ...base, kind: 'movie', title: item.Name ?? 'Untitled' };
    }

    const number = [
      item.ParentIndexNumber != null && `S${item.ParentIndexNumber}`,
      item.IndexNumber != null && `E${item.IndexNumber}`,
    ]
      .filter(Boolean)
      .join(':');
    return {
      ...base,
      kind: 'episode',
      title: item.SeriesName ?? item.Name ?? 'Untitled',
      subtitle: [number, item.Name].filter(Boolean).join(' · ') || undefined,
      seriesId: item.SeriesId ?? undefined,
      seasonNumber: item.ParentIndexNumber ?? undefined,
    };
  });

const JellyfinPlaybackStream = z.object({
  Index: z.number(),
  Type: z.string().nullish(),
  DisplayTitle: z.string().nullish(),
  Language: z.string().nullish(),
  DeliveryMethod: z.string().nullish(),
  DeliveryUrl: z.string().nullish(),
  IsExternalUrl: z.boolean().nullish(),
  IsDefault: z.boolean().nullish(),
  Height: z.number().nullish(),
});

export const JellyfinPlaybackInfo = z.object({
  PlaySessionId: z.string().nullish(),
  ErrorCode: z.string().nullish(),
  MediaSources: z
    .array(
      z.object({
        Id: z.string(),
        ETag: z.string().nullish(),
        Bitrate: z.number().nullish(),
        SupportsDirectPlay: z.boolean().nullish(),
        SupportsDirectStream: z.boolean().nullish(),
        TranscodingUrl: z.string().nullish(),
        TranscodingSubProtocol: z.string().nullish(),
        DefaultAudioStreamIndex: z.number().nullish(),
        DefaultSubtitleStreamIndex: z.number().nullish(),
        MediaStreams: z.array(JellyfinPlaybackStream).nullish(),
      }),
    )
    .nullish(),
});
export type JellyfinPlaybackInfo = z.output<typeof JellyfinPlaybackInfo>;
