import Heart from '@lucide/solid/icons/heart';
import Play from '@lucide/solid/icons/play';
import { Loading, Show } from 'solid-js';

import CreditLinks from '@/components/credits/CreditLinks';
import HeroBackdrop from '@/components/detail/HeroBackdrop';
import TitleLogo from '@/components/detail/TitleLogo';
import { LinkButton } from '@/components/ui/Button';
import ToggleButton from '@/components/ui/ToggleButton';
import type { LibraryDetails } from '@/domain/media';
import { primaryCredit, useCatalogExtras } from '@/lib/credits';
import { formatDuration, playLabel } from '@/lib/format';
import { setFavorite } from '@/lib/mutations';
import { useOptimisticToggle } from '@/lib/optimistic-toggle';
import { mediaHref, playHref } from '@/lib/routes';

export const heroHeight = 'h-[78svh] min-h-[30rem] sm:h-[82vh] sm:max-h-[56rem]';

export default function FeaturedSlide(props: {
  item: LibraryDetails;
  index: number;
  total: number;
}) {
  const favorite = useOptimisticToggle(
    () => props.item.userState.favorite,
    (next) => setFavorite(props.item.id, next),
  );
  const extras = useCatalogExtras(() => props.item);
  const credit = () => primaryCredit(extras().crew, 2);
  const cast = () =>
    extras()
      .cast.slice(0, 3)
      .map((person) => person.name)
      .join(', ');
  const lazy = () => props.index > 0;
  const play = () => playLabel(props.item.runtimeMinutes, props.item.userState);

  return (
    <article
      class={['relative w-full shrink-0 snap-start overflow-hidden', heroHeight]}
      aria-roledescription="slide"
      aria-label={`${props.index + 1} of ${props.total}: ${props.item.title}`}
    >
      <HeroBackdrop details={props.item} lazy={lazy()} class="object-[70%_center] sm:object-top">
        <div class="absolute inset-0 bg-linear-to-t from-neutral-950 via-neutral-950/50 to-neutral-950/30 sm:hidden" />
      </HeroBackdrop>

      <div class="page-x relative flex h-full flex-col justify-end pb-14 sm:pb-16">
        <div class="flex items-end justify-between gap-8">
          <div class="flex max-w-xl min-w-0 flex-col gap-4">
            <a href={mediaHref(props.item)} class="block w-fit">
              <TitleLogo
                item={props.item}
                as="h2"
                lazy={lazy()}
                textClass="text-4xl font-bold tracking-tight drop-shadow sm:text-6xl"
                logoClass="max-h-24 max-w-[75%] drop-shadow-lg sm:max-h-36 sm:max-w-md"
              />
            </a>

            <p class="dot-list text-sm font-medium text-neutral-200">
              <Show when={props.item.year}>{(year) => <span>{year()}</span>}</Show>
              <Show when={formatDuration(props.item.runtimeMinutes)}>
                {(runtime) => <span>{runtime()}</span>}
              </Show>
              <Show when={props.item.genres[0]}>{(genre) => <span>{genre()}</span>}</Show>
              <Loading fallback={null}>
                <Show when={credit()}>
                  {(credit) => (
                    <span>
                      {credit().label} <CreditLinks people={credit().people} />
                    </span>
                  )}
                </Show>
              </Loading>
            </p>

            <Show when={props.item.overview}>
              {(overview) => (
                <p class="line-clamp-3 text-sm leading-relaxed text-neutral-300 sm:text-base">
                  {overview()}
                </p>
              )}
            </Show>

            <div class="flex items-center gap-3 pt-2">
              <LinkButton
                variant="primary"
                size="lg"
                href={playHref(props.item)}
                aria-label={play().label}
                class="tabular-nums"
              >
                <Play class="size-5 fill-current" aria-hidden="true" />
                {play().text}
              </LinkButton>
              <ToggleButton
                size="lg"
                pressed={favorite.value()}
                disabled={favorite.pending()}
                label="Add to favorites"
                pressedLabel="Remove from favorites"
                onToggle={() => favorite.toggle()}
              >
                <Heart
                  class={favorite.value() ? 'size-5 fill-current' : 'size-5'}
                  aria-hidden="true"
                />
              </ToggleButton>
            </div>
          </div>

          <Loading fallback={null}>
            <Show when={cast()}>
              {(names) => (
                <p class="hidden max-w-56 shrink-0 text-right text-sm text-neutral-400 md:block">
                  Cast: <span class="text-neutral-200">{names()}</span>
                </p>
              )}
            </Show>
          </Loading>
        </div>
      </div>
    </article>
  );
}
