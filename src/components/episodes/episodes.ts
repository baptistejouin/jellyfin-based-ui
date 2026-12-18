import type { Episode, Season } from '@/domain/media';
import type { CatalogEpisode, SeasonAvailability } from '@/domain/request';

export type SeasonTab = { param: string; number: number; name: string; library?: Season };

export type EpisodeSlot =
  | { key: string; episode: Episode; missing?: undefined }
  | { key: string; episode?: undefined; missing: CatalogEpisode };

export function mergeSeasons(
  library: Season[],
  catalog: SeasonAvailability[] | undefined,
): SeasonTab[] {
  const numbers = new Set<number>();
  const tabs: SeasonTab[] = library.map((season) => {
    const param = numbers.has(season.number) ? season.id : String(season.number);
    numbers.add(season.number);
    return { param, number: season.number, name: season.name, library: season };
  });
  for (const season of catalog ?? []) {
    if (!numbers.has(season.number) && season.episodeCount > 0) {
      numbers.add(season.number);
      tabs.push({ param: String(season.number), number: season.number, name: season.name });
    }
  }
  return tabs.sort((a, b) => a.number - b.number);
}

export function mergeEpisodes(
  library: Episode[],
  catalog: CatalogEpisode[] | undefined,
): EpisodeSlot[] {
  if (!catalog?.length) return library.map((episode) => ({ key: episode.id, episode }));

  const unmatched = new Map<number, Episode[]>();
  const unnumbered: Episode[] = [];
  for (const episode of library) {
    if (episode.number === undefined) unnumbered.push(episode);
    else unmatched.set(episode.number, [...(unmatched.get(episode.number) ?? []), episode]);
  }

  const slots: EpisodeSlot[] = catalog.flatMap((missing): EpisodeSlot[] => {
    const episodes = unmatched.get(missing.number);
    if (!episodes) return [{ key: `missing-${missing.number}`, missing }];
    unmatched.delete(missing.number);
    return episodes.map((episode) => ({ key: episode.id, episode }));
  });
  const extras = [...[...unmatched.values()].flat(), ...unnumbered].map((episode) => ({
    key: episode.id,
    episode,
  }));
  return [...slots, ...extras];
}
