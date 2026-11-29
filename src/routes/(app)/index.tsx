import { createMemo, For, Loading, Show, type ParentProps } from 'solid-js';

import BackdropCard from '../../components/BackdropCard';
import FeaturedHero, { heroHeight } from '../../components/FeaturedHero';
import MediaRow from '../../components/MediaRow';
import Page from '../../components/Page';
import WatchCard from '../../components/WatchCard';
import type { MediaItem } from '../../domain/media';
import { getContinueWatching, getFeaturedMovies, getLatestItems } from '../../lib/queries';
import { mediaHref } from '../../lib/routes';

function HomeRow(props: ParentProps<{ title: string; href?: string; count: number }>) {
  return (
    <Loading fallback={<div class="aspect-[5/1] skeleton" />}>
      <Show when={props.count > 0}>
        <MediaRow title={props.title} href={props.href}>
          {props.children}
        </MediaRow>
      </Show>
    </Loading>
  );
}

function MediaCard(props: { item: MediaItem }) {
  return (
    <BackdropCard
      href={mediaHref(props.item)}
      title={props.item.title}
      imageUrl={props.item.backdropUrl}
      logoUrl={props.item.logoUrl}
    />
  );
}

export default function Home() {
  const featured = createMemo(() => getFeaturedMovies());
  const continueWatching = createMemo(() => getContinueWatching());
  const latestMovies = createMemo(() => getLatestItems('movie'));
  const latestShows = createMemo(() => getLatestItems('series'));

  return (
    <Page
      title="Home"
      hero={
        <Loading fallback={<div class={['animate-pulse bg-neutral-900/60', heroHeight]} />}>
          <Show when={featured().length > 0}>
            <FeaturedHero items={featured()} />
          </Show>
        </Loading>
      }
    >
      <HomeRow title="Continue Watching" count={continueWatching().length}>
        <For each={continueWatching()} keyed={(item) => item.id}>
          {(item) => <WatchCard item={item()} />}
        </For>
      </HomeRow>
      <HomeRow title="Latest Movies" href="/movies" count={latestMovies().length}>
        <For each={latestMovies()} keyed={(item) => item.id}>
          {(item) => <MediaCard item={item()} />}
        </For>
      </HomeRow>
      <HomeRow title="Latest Shows" href="/shows" count={latestShows().length}>
        <For each={latestShows()} keyed={(item) => item.id}>
          {(item) => <MediaCard item={item()} />}
        </For>
      </HomeRow>
    </Page>
  );
}
