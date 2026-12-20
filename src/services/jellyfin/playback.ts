import {
  getLibraryApi,
  getMediaInfoApi,
  getSessionApi,
  getShowApi,
} from '@jellyfin/sdk/lib/utils/api';
import { z } from 'zod';

import { ServiceError } from '@/domain/errors';
import {
  SUBTITLES_OFF,
  type AudioTrack,
  type PlaybackItem,
  type PlaybackOptions,
  type PlaybackSession,
  type PlaybackSource,
  type PlaybackState,
  type SubtitleTrack,
} from '@/domain/playback';
import { baseUrl, getApi } from './client';
import { MAX_STREAMING_BITRATE } from './constants';
import { getDeviceProfile } from './device-profile';
import { call } from './errors';
import { JellyfinPlaybackInfo, JellyfinPlaybackItem, secondsToTicks } from './schemas';

const ItemType = z.object({ Type: z.string().nullish() });

async function resolveSeries(seriesId: string): Promise<unknown> {
  const shows = getShowApi(getApi());
  const { data: nextUp } = await shows.getNextUp({
    seriesId,
    limit: 1,
    enableUserData: true,
    enableResumable: true,
  });
  if (nextUp.Items?.[0]) return nextUp.Items[0];
  const { data: episodes } = await shows.getEpisodes({ seriesId, limit: 1, enableUserData: true });
  if (episodes.Items?.[0]) return episodes.Items[0];
  throw new ServiceError('playback-unavailable');
}

export function getPlaybackItem(id: string): Promise<PlaybackItem> {
  return call(async () => {
    const { data } = await getLibraryApi(getApi()).getItem({ itemId: id });
    const item = ItemType.parse(data).Type === 'Series' ? await resolveSeries(id) : data;
    const parsed = JellyfinPlaybackItem.safeParse(item);
    if (!parsed.success) throw new ServiceError('playback-unavailable', { cause: parsed.error });
    return parsed.data;
  });
}

export function getEpisodeAfter(
  seriesId: string,
  episodeId: string,
): Promise<PlaybackItem | undefined> {
  return call(async () => {
    const { data } = await getShowApi(getApi()).getEpisodes({
      seriesId,
      startItemId: episodeId,
      limit: 2,
      isMissing: false,
      enableImages: false,
    });
    const parsed = JellyfinPlaybackItem.safeParse(data.Items?.[1]);
    return parsed.success ? parsed.data : undefined;
  });
}

type MediaSource = NonNullable<JellyfinPlaybackInfo['MediaSources']>[number];
type MediaStream = NonNullable<MediaSource['MediaStreams']>[number];

function absolute(url: string, external?: boolean | null): string {
  return external ? url : `${baseUrl()}${url}`;
}

function streamLabel(stream: MediaStream): string {
  return stream.DisplayTitle ?? stream.Language ?? `Track ${stream.Index}`;
}

function streamsOf(source: MediaSource, type: string): MediaStream[] {
  return (source.MediaStreams ?? []).filter((stream) => stream.Type === type);
}

function audioTracks(source: MediaSource): AudioTrack[] {
  return streamsOf(source, 'Audio').map((stream) => ({
    index: stream.Index,
    label: streamLabel(stream),
  }));
}

function subtitleFormat(url: string | undefined): SubtitleTrack['format'] {
  return url && /\.(ass|ssa)(\?|$)/i.test(url) ? 'ass' : 'vtt';
}

function subtitleTracks(source: MediaSource): SubtitleTrack[] {
  return streamsOf(source, 'Subtitle').map((stream) => {
    const url =
      stream.DeliveryMethod === 'External' && stream.DeliveryUrl
        ? absolute(stream.DeliveryUrl, stream.IsExternalUrl)
        : undefined;
    return {
      index: stream.Index,
      label: streamLabel(stream),
      language: stream.Language ?? undefined,
      url,
      format: subtitleFormat(url),
    };
  });
}

function containerDefaultAudio(source: MediaSource): number | undefined {
  const audio = streamsOf(source, 'Audio');
  return (audio.find((stream) => stream.IsDefault) ?? audio[0])?.Index;
}

function burnedSubtitle(transcodingUrl: string): number | undefined {
  const params = new URL(transcodingUrl, 'http://local').searchParams;
  const method = [...params].find(([key]) => key.toLowerCase() === 'subtitlemethod')?.[1];
  const index = [...params].find(([key]) => key.toLowerCase() === 'subtitlestreamindex')?.[1];
  return method?.toLowerCase() === 'encode' && index ? Number(index) : undefined;
}

function directUrl(itemId: string, source: MediaSource, playSessionId: string): string {
  const api = getApi();
  const params = new URLSearchParams({
    static: 'true',
    mediaSourceId: source.Id,
    deviceId: api.deviceInfo.id,
    api_key: api.accessToken,
    PlaySessionId: playSessionId,
  });
  if (source.ETag) params.set('Tag', source.ETag);
  return `${baseUrl()}/Videos/${itemId}/stream?${params}`;
}

async function fetchPlaybackInfo(
  itemId: string,
  options: PlaybackOptions,
): Promise<JellyfinPlaybackInfo> {
  const { data } = await getMediaInfoApi(getApi()).getPostedPlaybackInfo({
    itemId,
    playbackInfoDto: {
      DeviceProfile: getDeviceProfile(),
      MaxStreamingBitrate: options.maxBitrate ?? MAX_STREAMING_BITRATE,
      AudioStreamIndex: options.audioStreamIndex,
      SubtitleStreamIndex: options.subtitleStreamIndex,
      AutoOpenLiveStream: true,
    },
  });
  return JellyfinPlaybackInfo.parse(data);
}

export function getPlaybackSource(
  itemId: string,
  options: PlaybackOptions = {},
): Promise<PlaybackSource> {
  return call(async () => {
    const info = await fetchPlaybackInfo(itemId, options);
    const source = info.MediaSources?.[0];
    const playSessionId = info.PlaySessionId;
    if (info.ErrorCode || !source || !playSessionId) {
      throw new ServiceError('playback-unavailable', { cause: info.ErrorCode });
    }

    const tracks = subtitleTracks(source);
    const shared = {
      audioTracks: audioTracks(source),
      subtitleTracks: tracks,
      audioStreamIndex:
        options.audioStreamIndex ?? source.DefaultAudioStreamIndex ?? containerDefaultAudio(source),
      sourceBitrate: source.Bitrate ?? undefined,
      videoHeight: streamsOf(source, 'Video')[0]?.Height ?? undefined,
      maxBitrate: options.maxBitrate,
    };
    const session = { itemId, mediaSourceId: source.Id, playSessionId };
    const requestedSubtitle =
      options.subtitleStreamIndex ?? source.DefaultSubtitleStreamIndex ?? SUBTITLES_OFF;
    const externalSubtitle = tracks.some((track) => track.index === requestedSubtitle && track.url)
      ? requestedSubtitle
      : SUBTITLES_OFF;

    if (source.SupportsDirectPlay || (!source.TranscodingUrl && source.SupportsDirectStream)) {
      return {
        ...shared,
        session: { ...session, method: source.SupportsDirectPlay ? 'DirectPlay' : 'DirectStream' },
        url: directUrl(itemId, source, playSessionId),
        isHls: false,
        subtitleStreamIndex: externalSubtitle,
      };
    }
    if (source.TranscodingUrl) {
      const burned = burnedSubtitle(source.TranscodingUrl);
      return {
        ...shared,
        session: { ...session, method: 'Transcode' },
        url: absolute(source.TranscodingUrl),
        isHls: source.TranscodingSubProtocol === 'hls',
        subtitleStreamIndex: burned ?? externalSubtitle,
        burnedSubtitleIndex: burned,
      };
    }
    throw new ServiceError('playback-unavailable');
  });
}

function sessionInfo(session: PlaybackSession) {
  return {
    ItemId: session.itemId,
    MediaSourceId: session.mediaSourceId,
    PlaySessionId: session.playSessionId,
  };
}

function progressInfo(session: PlaybackSession, state: PlaybackState) {
  return {
    ...sessionInfo(session),
    PlayMethod: session.method,
    CanSeek: true,
    IsPaused: state.paused,
    IsMuted: state.muted,
    VolumeLevel: Math.round(state.volume * 100),
    AudioStreamIndex: state.audioStreamIndex,
    SubtitleStreamIndex: state.subtitleStreamIndex,
    PositionTicks: secondsToTicks(state.positionSeconds),
  };
}

export function reportPlaybackStart(session: PlaybackSession, state: PlaybackState) {
  return call(async () => {
    await getSessionApi(getApi()).reportPlaybackStart({
      playbackStartInfo: progressInfo(session, state),
    });
  });
}

export function reportPlaybackProgress(session: PlaybackSession, state: PlaybackState) {
  return call(async () => {
    await getSessionApi(getApi()).reportPlaybackProgress({
      playbackProgressInfo: progressInfo(session, state),
    });
  });
}

export function reportPlaybackStopped(session: PlaybackSession, positionSeconds: number) {
  return call(async () => {
    await getSessionApi(getApi()).reportPlaybackStopped(
      {
        playbackStopInfo: {
          ...sessionInfo(session),
          PositionTicks: secondsToTicks(positionSeconds),
        },
      },
      { adapter: 'fetch', fetchOptions: { keepalive: true } },
    );
  });
}
