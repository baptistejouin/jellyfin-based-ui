import { For, Show } from 'solid-js';

import type { MediaTrack, TechnicalInfo } from '@/domain/media';
import { formatBitrate, formatBytes } from '@/utils/format';
import FactList, { Fact } from '@/components/ui/FactList';

function TrackList(props: { tracks: MediaTrack[] }) {
  return (
    <ul class="space-y-1">
      <For each={props.tracks} keyed={(track) => track.title}>
        {(track) => (
          <li class="flex items-center gap-2">
            {track().title}
            <Show when={track().isDefault}>
              <span class="rounded bg-neutral-800 px-1.5 text-[0.625rem] tracking-wide text-neutral-400 uppercase">
                Default
              </span>
            </Show>
          </li>
        )}
      </For>
    </ul>
  );
}

export default function MediaPanel(props: { technical: TechnicalInfo }) {
  const file = () =>
    [
      props.technical.container?.toUpperCase(),
      formatBytes(props.technical.sizeBytes),
      formatBitrate(props.technical.bitrate),
    ]
      .filter(Boolean)
      .join(' · ');

  return (
    <FactList>
      <Fact label="Video">{props.technical.video}</Fact>
      <Show when={props.technical.audio.length > 0}>
        <Fact label="Audio">
          <TrackList tracks={props.technical.audio} />
        </Fact>
      </Show>
      <Fact label="Subtitles">
        <Show when={props.technical.subtitles.length > 0} fallback="None">
          <TrackList tracks={props.technical.subtitles} />
        </Show>
      </Fact>
      <Fact label="File">{file()}</Fact>
    </FactList>
  );
}
