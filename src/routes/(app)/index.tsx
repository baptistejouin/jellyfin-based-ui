import { defineFileRoute } from '@solidjs/router/fs';
import { createMemo, For, Loading, Show, type ParentProps } from 'solid-js';

import BackdropCard from '@/components/cards/BackdropCard';
import FeaturedHero, { heroHeight } from '@/components/library/FeaturedHero';
import Page from '@/components/layout/Page';
import Carousel from '@/components/ui/Carousel';
import Section from '@/components/ui/Section';
import PlayableCard from '@/components/cards/PlayableCard';
import type { MediaItem, WatchItem } from '@/domain/media';
import { watchSubtitle, watchTimeLabel } from '@/lib/format';
import { optional } from '@/lib/errors';
import {
  getContinueWatching,
  getFeaturedMovies,
  getItemsByIds,
  getLatestItems,
  getRecentRequests,
} from '@/lib/queries';
import { REQUEST_BADGES } from '@/lib/request-state';
import { detailHref, mediaHref } from '@/lib/routes';

const WIDE_COLUMNS =
  'auto-cols-[85%] sm:auto-cols-[calc((100%-1rem)/2)] lg:auto-cols-[calc((100%-2rem)/3)] 2xl:auto-cols-[calc((100%-3rem)/4)]';

function HomeRow(
  props: ParentProps<{ title: string; href?: string; count: number; columns?: string }>,
) {
  return (
    <Loading fallback={<div class="skeleton aspect-5/1" />}>
      <Show when={props.count > 0}>
        <Section title={props.title} href={props.href}>
          <Carousel label={props.title} columns={props.columns}>
            {props.children}
          </Carousel>
        </Section>
      </Show>
    </Loading>
  );
}

function requestHref(item: MediaItem): string {
  const libraryId = item.request?.libraryId;
  return libraryId ? mediaHref({ ...item, id: libraryId, source: 'library' }) : mediaHref(item);
}

type RecentRequest = { item: MediaItem; libraryItem?: MediaItem };

async function recentRequestsWithLibrary(): Promise<RecentRequest[]> {
  const requests = (await optional(getRecentRequests(), 'recent-requests')) ?? [];
  const ids = requests.flatMap((item) => item.request?.libraryId ?? []);
  const library = ids.length
    ? ((await optional(getItemsByIds(ids), 'request-library-items')) ?? [])
    : [];
  const byId = new Map(library.map((item) => [item.id, item]));
  return requests.map((item) => ({
    item,
    libraryItem: item.request?.libraryId ? byId.get(item.request.libraryId) : undefined,
  }));
}

function RequestCard(props: { request: RecentRequest }) {
  return (
    <Show
      when={props.request.libraryItem}
      fallback={<CatalogRequestCard item={props.request.item} />}
    >
      {(libraryItem) => (
        <MediaCard
          item={libraryItem()}
          badge={props.request.item.request && REQUEST_BADGES[props.request.item.request.state]}
        />
      )}
    </Show>
  );
}

function CatalogRequestCard(props: { item: MediaItem }) {
  return (
    <BackdropCard
      href={requestHref(props.item)}
      title={props.item.title}
      imageUrl={props.item.backdropUrl ?? props.item.posterUrl}
      imageBlurhash={
        props.item.backdropUrl ? props.item.backdropBlurhash : props.item.posterBlurhash
      }
      badge={props.item.request && REQUEST_BADGES[props.item.request.state]}
    />
  );
}

function ContinueWatchingCard(props: { item: WatchItem }) {
  return (
    <PlayableCard
      id={props.item.id}
      title={props.item.title}
      imageUrl={props.item.imageUrl}
      imageBlurhash={props.item.imageBlurhash}
      progress={props.item.progress}
      played={false}
      remaining={watchTimeLabel(props.item)}
      href={detailHref(props.item)}
    >
      <a href={detailHref(props.item)} class="group/link block">
        <h3 class="mt-2 truncate text-sm font-medium text-neutral-100 group-hover/link:underline">
          {props.item.title}
        </h3>
        <Show when={watchSubtitle(props.item)}>
          {(subtitle) => <p class="truncate text-xs text-neutral-500">{subtitle()}</p>}
        </Show>
      </a>
    </PlayableCard>
  );
}

function MediaCard(props: { item: MediaItem; badge?: string }) {
  return (
    <BackdropCard
      href={mediaHref(props.item)}
      title={props.item.title}
      imageUrl={props.item.backdropUrl}
      imageBlurhash={props.item.backdropBlurhash}
      thumbUrl={props.item.thumbUrl}
      thumbBlurhash={props.item.thumbBlurhash}
      logoUrl={props.item.logoUrl}
      badge={props.badge}
      played={props.item.played}
    />
  );
}

export const route = defineFileRoute('/', {
  preload: () => {
    void getFeaturedMovies();
    void getContinueWatching();
    void getLatestItems('movie');
    void getLatestItems('series');
  },
});

export default function Home() {
  const featured = createMemo(() => getFeaturedMovies());
  const continueWatching = createMemo(() => getContinueWatching());
  const latestMovies = createMemo(() => getLatestItems('movie'));
  const latestShows = createMemo(() => getLatestItems('series'));
  const recentRequests = createMemo(() => recentRequestsWithLibrary());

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
      <HomeRow title="Continue Watching" count={continueWatching().length} columns={WIDE_COLUMNS}>
        <For each={continueWatching()} keyed={(item) => item.id}>
          {(item) => <ContinueWatchingCard item={item()} />}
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
      <HomeRow title="My Requests" count={recentRequests().length}>
        <For each={recentRequests()} keyed={(request) => `${request.item.kind}:${request.item.id}`}>
          {(request) => <RequestCard request={request()} />}
        </For>
      </HomeRow>
    </Page>
  );
}
