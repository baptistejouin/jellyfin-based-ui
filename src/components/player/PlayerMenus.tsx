import AudioLines from '@lucide/solid/icons/audio-lines';
import Captions from '@lucide/solid/icons/captions';
import LoaderCircle from '@lucide/solid/icons/loader-circle';
import Settings from '@lucide/solid/icons/settings';
import { For, Show } from 'solid-js';

import { SUBTITLES_OFF, type PlaybackSource } from '@/domain/playback';
import { qualityOptions } from '@/components/player/playback-quality';
import Menu, { MenuLabel, MenuRadioItem, MenuSeparator } from '@/components/ui/Menu';
import { controlClass } from './ControlButton';
import { SUBTITLE_COLORS, SUBTITLE_SIZES, type SubtitleStyle } from './use-subtitle-style';

const panelClass = 'max-h-[60vh] w-64 overflow-y-auto';

const SIZE_LABELS = { default: 'Default', small: 'Small' };
const COLOR_LABELS = { white: 'White', yellow: 'Yellow' };

export default function PlayerMenus(props: {
  source: PlaybackSource;
  subtitle: number;
  subtitleLoading: boolean;
  subtitleStyle: SubtitleStyle;
  onAudio: (index: number) => void;
  onSubtitle: (index: number) => void;
  onSubtitleStyle: (change: Partial<SubtitleStyle>) => void;
  onQuality: (bitrate: number | undefined) => void;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <>
      <Show when={props.source.audioTracks.length > 1}>
        <Menu
          label="Audio"
          placement="up"
          closeOnSelect
          panelClass={panelClass}
          triggerClass={controlClass}
          trigger={<AudioLines class="size-5" aria-hidden="true" />}
          onOpenChange={props.onOpenChange}
        >
          <MenuLabel>Audio</MenuLabel>
          <For each={props.source.audioTracks}>
            {(track) => (
              <MenuRadioItem
                checked={track.index === props.source.audioStreamIndex}
                onSelect={() => props.onAudio(track.index)}
              >
                {track.label}
              </MenuRadioItem>
            )}
          </For>
        </Menu>
      </Show>

      <Show when={props.source.subtitleTracks.length > 0}>
        <Menu
          label="Subtitles"
          placement="up"
          closeOnSelect
          panelClass={panelClass}
          triggerClass={controlClass}
          trigger={<Captions class="size-5" aria-hidden="true" />}
          onOpenChange={props.onOpenChange}
        >
          <MenuLabel>Subtitles</MenuLabel>
          <MenuRadioItem
            checked={props.subtitle === SUBTITLES_OFF}
            onSelect={() => props.onSubtitle(SUBTITLES_OFF)}
          >
            Off
          </MenuRadioItem>
          <For each={props.source.subtitleTracks}>
            {(track) => (
              <MenuRadioItem
                checked={track.index === props.subtitle}
                onSelect={() => props.onSubtitle(track.index)}
              >
                {track.label}
                <Show when={props.subtitleLoading && track.index === props.subtitle}>
                  <LoaderCircle
                    class="ml-2 inline size-3.5 animate-spin align-[-0.125em]"
                    aria-label="Loading"
                  />
                </Show>
              </MenuRadioItem>
            )}
          </For>
          <MenuSeparator />
          <MenuLabel>Size</MenuLabel>
          <For each={SUBTITLE_SIZES}>
            {(size) => (
              <MenuRadioItem
                checked={props.subtitleStyle.size === size}
                onSelect={() => props.onSubtitleStyle({ size })}
              >
                {SIZE_LABELS[size]}
              </MenuRadioItem>
            )}
          </For>
          <MenuSeparator />
          <MenuLabel>Color</MenuLabel>
          <For each={SUBTITLE_COLORS}>
            {(color) => (
              <MenuRadioItem
                checked={props.subtitleStyle.color === color}
                onSelect={() => props.onSubtitleStyle({ color })}
              >
                {COLOR_LABELS[color]}
              </MenuRadioItem>
            )}
          </For>
        </Menu>
      </Show>

      <Menu
        label="Quality"
        placement="up"
        closeOnSelect
        panelClass={panelClass}
        triggerClass={controlClass}
        trigger={<Settings class="size-5" aria-hidden="true" />}
        onOpenChange={props.onOpenChange}
      >
        <MenuLabel>Quality</MenuLabel>
        <For each={qualityOptions(props.source)}>
          {(option) => (
            <MenuRadioItem
              checked={option.bitrate === props.source.maxBitrate}
              onSelect={() => props.onQuality(option.bitrate)}
            >
              {option.label}
            </MenuRadioItem>
          )}
        </For>
      </Menu>
    </>
  );
}
