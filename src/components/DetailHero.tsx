import { Show, type ParentProps } from 'solid-js';

import type { MediaDetails } from '../domain/media';
import PosterViewer from './PosterViewer';

export default function DetailHero(props: ParentProps<{ details: MediaDetails }>) {
  const credit = () => {
    const crewNames = (role: string) =>
      props.details.crew.find((group) => group.role === role)?.people.map((person) => person.name);
    const directors = crewNames('Director');
    if (directors) return { label: 'Directed by', names: directors };
    const creators = crewNames('Creator');
    if (creators) return { label: 'Created by', names: creators };
    return undefined;
  };

  return (
    <section class="relative">
      <div class="relative h-[40vh] min-h-56 sm:absolute sm:inset-x-0 sm:top-0 sm:h-[88vh]">
        <Show when={props.details.heroUrl}>
          {(url) => <img src={url()} alt="" class="size-full object-cover" />}
        </Show>
        <div class="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/30 to-neutral-950/40 sm:hidden" />
        <div class="absolute inset-0 hidden hero-scrim sm:block" />
      </div>

      <div class="relative page-x grid gap-x-10 gap-y-6 sm:min-h-[88vh] sm:grid-cols-[15rem_1fr] sm:items-end sm:pt-[30vh] sm:pb-10 lg:grid-cols-[18rem_1fr] xl:grid-cols-[20rem_1fr]">
        <Show when={props.details.posterUrl}>
          {(url) => (
            <PosterViewer
              posterUrl={url()}
              largeUrl={props.details.posterLargeUrl}
              title={props.details.title}
            />
          )}
        </Show>

        <div class="flex min-w-0 flex-col gap-4">
          <Show
            when={props.details.logoUrl}
            fallback={
              <h1 class="text-3xl font-bold tracking-tight sm:text-5xl">{props.details.title}</h1>
            }
          >
            {(url) => (
              <h1>
                <img
                  src={url()}
                  alt={props.details.title}
                  class="max-h-20 max-w-[70%] object-contain object-left sm:max-h-28 sm:max-w-sm"
                />
              </h1>
            )}
          </Show>

          <Show when={props.details.tagline}>
            {(tagline) => <p class="text-lg text-neutral-300 italic">{tagline()}</p>}
          </Show>

          <Show when={props.details.overview}>
            {(overview) => (
              <p class="line-clamp-5 max-w-2xl leading-relaxed text-neutral-200">{overview()}</p>
            )}
          </Show>

          <p class="flex flex-wrap gap-x-2 text-sm text-neutral-500">
            <Show when={props.details.year}>{(year) => <span>{year()}</span>}</Show>
            <Show when={props.details.year && credit()}>
              <span aria-hidden="true">·</span>
            </Show>
            <Show when={credit()}>
              {(credit) => (
                <span>
                  {credit().label} <span class="text-neutral-200">{credit().names.join(', ')}</span>
                </span>
              )}
            </Show>
          </p>

          <div class="pt-2">{props.children}</div>
        </div>
      </div>
    </section>
  );
}
