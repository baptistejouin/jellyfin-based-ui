import { revalidate } from '@solidjs/router';
import { defineFileRoute } from '@solidjs/router/fs';
import { createMemo, Errored, For, Loading, Show, type ParentProps } from 'solid-js';

import BackdropCard from '@/components/cards/BackdropCard';
import FeaturedHero, { heroHeight } from '@/components/library/FeaturedHero';
import Page from '@/components/layout/Page';
import SectionError from '@/components/layout/SectionError';
import Carousel from '@/components/ui/Carousel';
import Section from '@/components/ui/Section';
import PlayableCard from '@/components/cards/PlayableCard';
import type { MediaItem, Recommendation, RecommendationReason, WatchItem } from '@/domain/media';
import { watchSubtitle, watchTimeLabel } from '@/lib/format';
import { optional } from '@/utils/errors';
import {
  getContinueWatching,
  getDismissedShows,
  getItemsByIds,
  getLatestItems,
  getRecentRequests,
} from '@/lib/queries';
import { isDismissed } from '@/lib/dismissed-shows';
import { getDailyFeatured, getHourlyRecommendation } from '@/lib/home';
import { dismissShow, resetProgress } from '@/lib/mutations';
import { useOptimisticToggle } from '@/lib/optimistic-toggle';
import { requestBadge, requestOrigin } from '@/lib/request';
import { detailHref, mediaHref } from '@/lib/routes';

const WIDE_COLUMNS =
  'auto-cols-[85%] sm:auto-cols-[calc((100%-1rem)/2)] lg:auto-cols-[calc((100%-2rem)/3)] 2xl:auto-cols-[calc((100%-3rem)/4)]';

function RowBoundary(
  props: ParentProps<{
    title: string;
    queryKey: string;
    errorMessage?: string;
  }>,
) {
  return (
    <Errored
      fallback={(error, reset) => (
        <Section title={props.title}>
          <SectionError
            error={error()}
            message={props.errorMessage}
            onRetry={() => {
              revalidate(props.queryKey);
              reset();
            }}
          />
        </Section>
      )}
    >
      <Loading fallback={<div class="skeleton aspect-5/1" />}>{props.children}</Loading>
    </Errored>
  );
}

function CarouselRow(
  props: ParentProps<{
    title: string;
    href?: string;
    count: number;
    columns?: string;
  }>,
) {
  return (
    <Show when={props.count > 0}>
      <Section title={props.title} href={props.href}>
        <Carousel label={props.title} columns={props.columns}>
          {props.children}
        </Carousel>
      </Section>
    </Show>
  );
}

function HomeRow(
  props: ParentProps<{
    title: string;
    href?: string;
    count: number;
    columns?: string;
    queryKey: string;
    errorMessage?: string;
  }>,
) {
  return (
    <RowBoundary title={props.title} queryKey={props.queryKey} errorMessage={props.errorMessage}>
      <CarouselRow
        title={props.title}
        href={props.href}
        count={props.count}
        columns={props.columns}
      >
        {props.children}
      </CarouselRow>
    </RowBoundary>
  );
}

const RECOMMENDATION_TITLE: Record<RecommendationReason, (name: string) => string> = {
  watched: (name) => `Because you watched ${name}`,
  liked: (name) => `Because you liked ${name}`,
  director: (name) => `Directed by ${name}`,
  actor: (name) => `Starring ${name}`,
};

function RecommendedRow(props: { recommendation?: Recommendation }) {
  return (
    <Show when={props.recommendation}>
      {(recommendation) => (
        <CarouselRow
          title={RECOMMENDATION_TITLE[recommendation().reason](recommendation().basedOn)}
          count={recommendation().items.length}
        >
          <For each={recommendation().items} keyed={(item) => item.id}>
            {(item) => <MediaCard item={item()} />}
          </For>
        </CarouselRow>
      )}
    </Show>
  );
}

function requestHref(item: MediaItem): string {
  const libraryId = item.request?.libraryId;
  return libraryId ? mediaHref({ ...item, id: libraryId, source: 'library' }) : mediaHref(item);
}

type RecentRequest = { item: MediaItem; libraryItem?: MediaItem };

async function recentRequestsWithLibrary(): Promise<RecentRequest[]> {
  const requests = await getRecentRequests();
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
          badge={requestBadge(props.request.item.request)}
          progress={props.request.item.request?.download}
          subtitle={requestOrigin(props.request.item.request)}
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
      badge={requestBadge(props.item.request)}
      progress={props.item.request?.download}
      subtitle={requestOrigin(props.item.request)}
    />
  );
}

function canRemove(item: WatchItem): boolean {
  return item.kind === 'movie' || item.seriesId !== undefined;
}

function removeFromContinueWatching(item: WatchItem): Promise<void> {
  if (item.kind === 'movie') return resetProgress(item.id);
  return item.seriesId ? dismissShow(item.seriesId) : Promise.resolve();
}

function ContinueWatchingCard(props: { item: WatchItem }) {
  const removed = useOptimisticToggle(
    () => false,
    () => removeFromContinueWatching(props.item),
    "Couldn't remove from Continue Watching",
  );

  return (
    <Show when={!removed.value()}>
      <PlayableCard
        id={props.item.id}
        title={props.item.title}
        imageUrl={props.item.imageUrl}
        imageBlurhash={props.item.imageBlurhash}
        progress={props.item.progress}
        played={false}
        remaining={watchTimeLabel(props.item)}
        href={detailHref(props.item)}
        removeLabel="Remove from Continue Watching"
        onRemove={canRemove(props.item) ? removed.toggle : undefined}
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
    </Show>
  );
}

function MediaCard(props: {
  item: MediaItem;
  badge?: string;
  progress?: number;
  subtitle?: string;
}) {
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
      progress={props.progress}
      subtitle={props.subtitle}
      played={props.item.played}
    />
  );
}

export const route = defineFileRoute('/', {
  preload: () => {
    void getDailyFeatured();
    void getContinueWatching();
    void getDismissedShows();
    void getHourlyRecommendation();
    void getLatestItems('movie');
    void getLatestItems('series');
  },
});

export default function Home() {
  const featured = createMemo(() => getDailyFeatured());
  const watching = createMemo(() => getContinueWatching());
  const dismissedShows = createMemo(() => optional(getDismissedShows(), 'dismissed-shows'));
  const continueWatching = createMemo(() =>
    watching().filter((item) => !isDismissed(item, dismissedShows() ?? {})),
  );
  const recommendation = createMemo(() => getHourlyRecommendation());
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
      <HomeRow
        title="Continue Watching"
        queryKey={getContinueWatching.key}
        count={continueWatching().length}
        columns={WIDE_COLUMNS}
      >
        <For each={continueWatching()} keyed={(item) => item.id}>
          {(item) => <ContinueWatchingCard item={item()} />}
        </For>
      </HomeRow>
      <RowBoundary
        title="Recommended for You"
        queryKey={getHourlyRecommendation.key}
        errorMessage="Couldn't load recommendations."
      >
        <RecommendedRow recommendation={recommendation()} />
      </RowBoundary>
      <HomeRow
        title="Latest Movies"
        queryKey={getLatestItems.keyFor('movie')}
        href="/movies"
        count={latestMovies().length}
      >
        <For each={latestMovies()} keyed={(item) => item.id}>
          {(item) => <MediaCard item={item()} />}
        </For>
      </HomeRow>
      <HomeRow
        title="Latest Shows"
        queryKey={getLatestItems.keyFor('series')}
        href="/shows"
        count={latestShows().length}
      >
        <For each={latestShows()} keyed={(item) => item.id}>
          {(item) => <MediaCard item={item()} />}
        </For>
      </HomeRow>
      <HomeRow
        title="All Requests"
        queryKey={getRecentRequests.key}
        errorMessage="Couldn't load requests."
        count={recentRequests().length}
      >
        <For each={recentRequests()} keyed={(request) => `${request.item.kind}:${request.item.id}`}>
          {(request) => <RequestCard request={request()} />}
        </For>
      </HomeRow>
    </Page>
  );
}
