import { Loading, Show, type ParentProps } from 'solid-js';

import type { CrewGroup, DetailsCore } from '@/domain/media';
import { primaryCredit } from '@/lib/credits';
import CreditLinks from '@/components/credits/CreditLinks';
import HeroBackdrop from './HeroBackdrop';
import PosterViewer from './PosterViewer';
import TitleLogo from './TitleLogo';

export default function DetailHero(
  props: ParentProps<{ details: DetailsCore; crew: CrewGroup[] }>,
) {
  const credit = () => primaryCredit(props.crew);

  return (
    <section class="relative">
      <div class="relative h-[40vh] min-h-56 sm:absolute sm:inset-x-0 sm:top-0 sm:h-[92svh]">
        <HeroBackdrop details={props.details}>
          <div class="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/30 to-neutral-950/40 sm:hidden" />
        </HeroBackdrop>
      </div>

      <div class="page-x relative grid gap-x-10 gap-y-6 sm:min-h-[92svh] sm:grid-cols-[15rem_1fr] sm:items-end sm:pt-[30vh] sm:pb-10 lg:grid-cols-[18rem_1fr] xl:grid-cols-[20rem_1fr]">
        <Show when={props.details.posterUrl}>
          {(url) => (
            <PosterViewer
              posterUrl={url()}
              largeUrl={props.details.posterLargeUrl}
              blurhash={props.details.posterBlurhash}
              title={props.details.title}
              class="-mt-24 w-32 sm:mt-0 sm:w-full"
            />
          )}
        </Show>

        <div class="flex min-w-0 flex-col gap-4">
          <TitleLogo
            item={props.details}
            textClass="text-3xl font-bold tracking-tight sm:text-5xl"
            logoClass="max-h-20 max-w-[70%] sm:max-h-28 sm:max-w-sm"
          />

          <Show when={props.details.tagline}>
            {(tagline) => <p class="text-lg text-neutral-300 italic">{tagline()}</p>}
          </Show>

          <Show when={props.details.overview}>
            {(overview) => (
              <p class="line-clamp-5 max-w-2xl leading-relaxed text-neutral-200">{overview()}</p>
            )}
          </Show>

          <p class="dot-list text-sm text-neutral-500">
            <Show when={props.details.year}>{(year) => <span>{year()}</span>}</Show>
            <Loading fallback={null}>
              <Show when={credit()}>
                {(credit) => (
                  <span>
                    {credit().label}{' '}
                    <CreditLinks people={credit().people} class="text-neutral-200" />
                  </span>
                )}
              </Show>
            </Loading>
          </p>

          <div class="pt-2">{props.children}</div>
        </div>
      </div>
    </section>
  );
}
