import type { Episode, Season } from '@/domain/media';
import type { CatalogEpisode, SeasonAvailability } from '@/domain/request';

export type SeasonTab = { number: number; name: string; library?: Season };

export type EpisodeSlot =
  | { key: string; episode: Episode; missing?: undefined }
  | { key: string; episode?: undefined; missing: CatalogEpisode };

export function mergeSeasons(
  library: Season[],
  catalog: SeasonAvailability[] | undefined,
): SeasonTab[] {
  const tabs = new Map<number, SeasonTab>(
    library.map((season) => [
      season.number,
      { number: season.number, name: season.name, library: season },
    ]),
  );
  for (const season of catalog ?? []) {
    if (!tabs.has(season.number) && season.episodeCount > 0) {
      tabs.set(season.number, { number: season.number, name: season.name });
    }
  }
  return [...tabs.values()].sort((a, b) => a.number - b.number);
}

export function mergeEpisodes(
  library: Episode[],
  catalog: CatalogEpisode[] | undefined,
): EpisodeSlot[] {
  if (!catalog?.length) return library.map((episode) => ({ key: episode.id, episode }));

  const unmatched = new Map<number, Episode>();
  const unnumbered: Episode[] = [];
  for (const episode of library) {
    if (episode.number === undefined) unnumbered.push(episode);
    else unmatched.set(episode.number, episode);
  }

  const slots: EpisodeSlot[] = catalog.map((missing) => {
    const episode = unmatched.get(missing.number);
    if (!episode) return { key: `missing-${missing.number}`, missing };
    unmatched.delete(missing.number);
    return { key: episode.id, episode };
  });
  const extras = [...unmatched.values(), ...unnumbered].map((episode) => ({
    key: episode.id,
    episode,
  }));
  return [...slots, ...extras];
}

export async function optional<T>(request: Promise<T>, scope: string): Promise<T | undefined> {
  try {
    return await request;
  } catch (error) {
    console.error(`[${scope}]`, error);
    return undefined;
  }
}
