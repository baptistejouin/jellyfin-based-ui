import Ban from '@lucide/solid/icons/ban';
import CircleX from '@lucide/solid/icons/circle-x';
import Clock from '@lucide/solid/icons/clock';
import Play from '@lucide/solid/icons/play';
import Plus from '@lucide/solid/icons/plus';
import type { LucideIcon } from '@lucide/solid';
import { dynamic } from '@solidjs/web';
import { Show } from 'solid-js';

import type { MediaDetails } from '@/domain/media';
import type { RequestState, SeasonAvailability } from '@/domain/request';
import { formatCountdown, formatDate, localDateMs } from '@/lib/format';
import { useNow } from '@/lib/now';
import { useRequestAllowance, useRequestMedia } from '@/lib/request';
import { mediaHref } from '@/lib/routes';
import SeasonRequestButton from './SeasonRequestButton';
import Button, { LinkButton } from '@/components/ui/Button';
import TrailerButton from '@/components/detail/TrailerButton';

const STATUS: Partial<Record<RequestState, { label: string; icon: LucideIcon }>> = {
  processing: { label: 'Processing', icon: Clock },
  partial: { label: 'Partially available', icon: Clock },
  failed: { label: 'Request failed', icon: CircleX },
  blocked: { label: 'Unavailable', icon: Ban },
};

export default function RequestActions(props: {
  details: Pick<MediaDetails, 'id' | 'kind' | 'title' | 'request' | 'trailer' | 'releaseDate'>;
  seasons?: SeasonAvailability[];
}) {
  const request = useRequestMedia();
  const allowance = useRequestAllowance(() => props.details.kind);
  const now = useNow();

  const releaseMs = () => localDateMs(props.details.releaseDate);
  const upcoming = () => {
    const ms = releaseMs();
    return ms !== undefined && ms > now();
  };
  const countdown = () => {
    const ms = releaseMs();
    if (ms === undefined || !upcoming()) return undefined;
    const verb = props.details.kind === 'series' ? 'Premieres' : 'Releases';
    return `${verb} in ${formatCountdown(ms, now())} · ${formatDate(props.details.releaseDate)}`;
  };

  const state = () => props.details.request?.state ?? 'requestable';
  const libraryHref = () => {
    const id = props.details.request?.libraryId;
    return id ? mediaHref({ id, kind: props.details.kind, source: 'library' }) : undefined;
  };
  const requestVariant = () => (libraryHref() ? 'secondary' : 'primary');
  const canRequestMovie = () => props.details.kind === 'movie' && state() === 'requestable';
  const requestableSeasons = () =>
    props.details.kind === 'series' &&
    (props.seasons ?? []).some((season) => season.state === 'requestable');

  return (
    <div class="space-y-3">
      <div class="flex flex-wrap items-center gap-3">
        <Show when={libraryHref()}>
          {(href) => (
            <LinkButton variant="primary" size="lg" href={href()}>
              <Play class="size-5 fill-current" aria-hidden="true" />
              Open in library
            </LinkButton>
          )}
        </Show>
        <Show when={canRequestMovie()}>
          <Button
            variant={requestVariant()}
            size="lg"
            disabled={request.pending() || upcoming() || Boolean(allowance.blockedReason())}
            onClick={() => void request.submit('movie', props.details.id)}
          >
            <Plus class="size-5" aria-hidden="true" />
            {request.pending() ? 'Requesting…' : 'Request'}
          </Button>
        </Show>
        <Show when={requestableSeasons()}>
          <SeasonRequestButton
            tmdbId={props.details.id}
            title={props.details.title}
            seasons={props.seasons ?? []}
            label={state() === 'requestable' ? 'Request' : 'More seasons'}
            variant={requestVariant()}
            disabled={upcoming()}
          />
        </Show>
        <Show when={!canRequestMovie() && !requestableSeasons() && STATUS[state()]}>
          {(status) => {
            const Icon = dynamic(() => status().icon);
            return (
              <Button variant={requestVariant()} size="lg" disabled>
                <Icon class="size-5" aria-hidden="true" />
                {status().label}
              </Button>
            );
          }}
        </Show>
        <Show when={props.details.trailer}>
          {(trailer) => <TrailerButton trailer={trailer()} />}
        </Show>
        <Show when={countdown()}>
          {(text) => (
            <span class="inline-flex items-center gap-2 text-sm text-neutral-300 tabular-nums">
              <Clock class="size-4" aria-hidden="true" />
              {text()}
            </span>
          )}
        </Show>
      </div>

      <Show when={(canRequestMovie() || requestableSeasons()) && allowance.blockedReason()}>
        {(reason) => <p class="text-sm text-neutral-400">{reason()}</p>}
      </Show>
      <Show when={request.error()}>
        {(message) => <p class="text-sm text-red-400">{message()}</p>}
      </Show>
    </div>
  );
}
