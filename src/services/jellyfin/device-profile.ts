import type {
  CodecProfile,
  DeviceProfile,
  DirectPlayProfile,
  ProfileCondition,
  TranscodingProfile,
} from '@jellyfin/sdk/lib/generated-client/models';

import { detectBrowser, type Browser } from './browser';
import { MAX_STREAMING_BITRATE } from './constants';

type Probe = (...types: string[]) => boolean;
type Capabilities = ReturnType<typeof detectCapabilities>;

function supports(element: HTMLMediaElement, ...types: string[]): boolean {
  return types.some((type) => element.canPlayType(type).replace(/no/, '') !== '');
}

export function canPlayNativeHls(): boolean {
  return supports(
    document.createElement('video'),
    'application/x-mpegURL',
    'application/vnd.apple.mpegURL',
  );
}

export function preferHlsJs(): boolean {
  if (!('MediaSource' in window)) return false;
  return !canPlayNativeHls() || detectBrowser().chromium;
}

function hevcTypes(suffix: string): string[] {
  return [`video/mp4; codecs="hvc1.${suffix}"`, `video/mp4; codecs="hev1.${suffix}"`];
}

function hlsTypes(codecs: string): string[] {
  return [
    `application/x-mpegurl; codecs="${codecs}"`,
    `application/vnd.apple.mpegURL; codecs="${codecs}"`,
  ];
}

function highestLevel(probe: Probe, levels: [number, ...string[]][], fallback: number): number {
  return levels.find(([, ...types]) => probe(...types))?.[0] ?? fallback;
}

function detectCapabilities(browser: Browser) {
  const video = document.createElement('video');
  const audio = document.createElement('audio');
  const canVideo: Probe = (...types) => supports(video, ...types);
  const canAudio: Probe = (...types) => supports(audio, ...types);

  const ac3 = canVideo('audio/mp4; codecs="ac-3"');
  const eac3 = ac3 && canVideo('audio/mp4; codecs="ec-3"');
  const ac3InHls = ac3 && canVideo(...hlsTypes('avc1.42E01E, ac-3'));
  const mp3 = canVideo(
    'video/mp4; codecs="avc1.640029, mp4a.69"',
    'video/mp4; codecs="avc1.640029, mp4a.6B"',
    'video/mp4; codecs="avc1.640029, mp3"',
  );

  return {
    h264: canVideo('video/mp4; codecs="avc1.42E01E, mp4a.40.2"'),
    h264Level: highestLevel(
      canVideo,
      [
        [52, 'video/mp4; codecs="avc1.640834"'],
        [51, 'video/mp4; codecs="avc1.640833"'],
      ],
      42,
    ),
    hevc: canVideo(...hevcTypes('1.L120'), ...hevcTypes('1.0.L120')),
    hevcMain10: canVideo(...hevcTypes('2.4.L123')),
    hevcLevel: highestLevel(
      canVideo,
      [
        [186, ...hevcTypes('2.4.L186')],
        [183, ...hevcTypes('2.4.L183')],
        [153, ...hevcTypes('2.4.L153')],
        [123, ...hevcTypes('2.4.L123')],
        [123, 'video/mp4; codecs="hvc1.1.4.L123"'],
      ],
      120,
    ),
    av1:
      canVideo('video/mp4; codecs="av01.0.15M.08"') &&
      canVideo('video/mp4; codecs="av01.0.15M.10"'),
    vp8: canVideo('video/webm; codecs="vp8"'),
    vp9: canVideo('video/webm; codecs="vp9"'),
    aac: canVideo('video/mp4; codecs="avc1.640029, mp4a.40.2"'),
    heAac: canVideo('video/mp4; codecs="avc1.640029, mp4a.40.5"'),
    mp3,
    mp2: mp3 && (browser.chromium || browser.firefoxVersion >= 83) && !browser.android,
    mp3InHls: canVideo(...hlsTypes('avc1.64001E, mp4a.40.34')),
    ac3,
    eac3,
    ac3InHls,
    eac3InHls: ac3InHls && eac3,
    opus: canAudio(
      'audio/ogg; codecs="opus"',
      'audio/webm; codecs="opus"',
      'audio/x-caf; codecs="opus"',
    ),
    flac: canAudio('audio/flac'),
    alac: browser.safari || canAudio('audio/alac'),
    mkv: canVideo('video/x-matroska', 'video/mkv'),
    hdr: window.matchMedia?.('(dynamic-range: high)').matches === true,
  };
}

function codecs(entries: [codec: string, supported: boolean][]): string {
  return entries
    .filter(([, supported]) => supported)
    .map(([codec]) => codec)
    .join(',');
}

function directPlayProfiles(can: Capabilities, browser: Browser): DirectPlayProfile[] {
  const audio = codecs([
    ['aac', can.aac],
    ['mp3', can.mp3],
    ['ac3', can.ac3],
    ['eac3', can.eac3],
    ['mp2', can.mp2],
    ['opus', can.opus],
    ['flac', can.flac],
    ['alac', can.alac],
  ]);
  const mp4Video = codecs([
    ['h264', can.h264],
    ['hevc', can.hevc],
    ['vp9', can.vp9 && !browser.safari],
    ['av1', can.av1],
  ]);
  const webmVideo = codecs([
    ['vp8', can.vp8],
    ['vp9', can.vp9 && !browser.safari],
    ['av1', can.av1 && !browser.safari],
  ]);
  const webmAudio = codecs([
    ['vorbis', true],
    ['opus', can.opus],
  ]);

  const profiles: DirectPlayProfile[] = [
    { Container: 'webm', Type: 'Video', VideoCodec: webmVideo, AudioCodec: webmAudio },
    { Container: 'mp4,m4v', Type: 'Video', VideoCodec: mp4Video, AudioCodec: audio },
  ];
  if (can.mkv && !browser.firefox) {
    profiles.push({ Container: 'mkv', Type: 'Video', VideoCodec: mp4Video, AudioCodec: audio });
  }
  if (browser.safari || browser.chromium) {
    profiles.push({
      Container: 'mov',
      Type: 'Video',
      VideoCodec: codecs([['h264', can.h264]]),
      AudioCodec: audio,
    });
  }
  return profiles.filter((profile) => profile.VideoCodec);
}

function speakerCount(): number {
  try {
    const context = new AudioContext();
    const count = context.destination.maxChannelCount;
    void context.close();
    return count;
  } catch {
    return -1;
  }
}

function maxAudioChannels(can: Capabilities, browser: Browser): number {
  const surround = browser.safari || browser.chromium || browser.firefox;
  const speakers = speakerCount();
  if (surround && can.ac3) return Math.max(speakers, 6);
  if (speakers > 2) return surround ? speakers : 2;
  if (speakers > 0) return speakers;
  return surround ? 6 : 2;
}

function transcodingProfiles(can: Capabilities, browser: Browser): TranscodingProfile[] {
  const av1InHls = can.av1 && (browser.safari || !browser.mobile);
  const hevcInHls =
    can.hevc && (browser.safari || browser.chromium || browser.firefoxVersion >= 134);
  const fmp4Allowed = !(browser.firefox && browser.firefoxVersion === 149);
  const stereoOnlyOpus = browser.safari && can.opus;

  const hls = {
    Type: 'Video',
    Context: 'Streaming',
    Protocol: 'hls',
    MaxAudioChannels: String(maxAudioChannels(can, browser)),
    MinSegments: browser.safari ? 2 : 1,
    BreakOnNonKeyFrames: browser.safari || !canPlayNativeHls(),
  } satisfies TranscodingProfile;

  const fmp4: TranscodingProfile = {
    ...hls,
    Container: 'mp4',
    VideoCodec: codecs([
      ['av1', av1InHls],
      ['hevc', hevcInHls],
      ['h264', can.h264],
      ['vp9', can.vp9],
    ]),
    AudioCodec: codecs([
      ['aac', can.aac],
      ['mp3', can.mp3InHls],
      ['ac3', can.ac3InHls],
      ['eac3', can.eac3InHls],
      ['mp2', can.mp2],
      ['opus', can.opus && !stereoOnlyOpus],
      ['flac', can.flac],
      ['alac', can.alac],
    ]),
  };
  const fmp4StereoOpus: TranscodingProfile = {
    ...fmp4,
    AudioCodec: 'opus',
    Conditions: [condition('LessThanEqual', 'AudioChannels', '2')],
  };
  const ts: TranscodingProfile = {
    ...hls,
    Container: 'ts',
    VideoCodec: codecs([['h264', can.h264]]),
    AudioCodec: codecs([
      ['aac', can.aac],
      ['mp3', can.mp3 || browser.safari],
      ['ac3', can.ac3InHls],
      ['eac3', can.eac3InHls],
      ['mp2', can.mp2],
    ]),
  };

  const profiles = [ts];
  if (fmp4Allowed) profiles.unshift(fmp4);
  if (fmp4Allowed && stereoOnlyOpus) profiles.push(fmp4StereoOpus);
  return profiles.filter((profile) => profile.VideoCodec && profile.AudioCodec);
}

function condition(
  Condition: ProfileCondition['Condition'],
  Property: ProfileCondition['Property'],
  Value: string,
  IsRequired = false,
): ProfileCondition {
  return { Condition, Property, Value, IsRequired };
}

function codecProfiles(can: Capabilities, browser: Browser): CodecProfile[] {
  const ranges = can.hdr ? 'SDR|HDR10|HDR10Plus|HLG' : 'SDR';
  const notInterlaced = condition('NotEquals', 'IsInterlaced', 'true');

  const hevcConditions = [
    condition('EqualsAny', 'VideoProfile', can.hevcMain10 ? 'main|main 10' : 'main'),
    condition('EqualsAny', 'VideoRangeType', ranges),
    condition('LessThanEqual', 'VideoLevel', String(can.hevcLevel)),
    notInterlaced,
  ];
  if (browser.safari) {
    hevcConditions.push(
      condition('EqualsAny', 'VideoCodecTag', 'hvc1|dvh1', true),
      condition('LessThanEqual', 'VideoFramerate', '60', true),
    );
  }

  const profiles: CodecProfile[] = [
    {
      Type: 'Video',
      Codec: 'h264',
      Conditions: [
        condition('EqualsAny', 'VideoProfile', 'high|main|baseline|constrained baseline'),
        condition('EqualsAny', 'VideoRangeType', 'SDR'),
        condition('LessThanEqual', 'VideoLevel', String(can.h264Level)),
        notInterlaced,
      ],
    },
    { Type: 'Video', Codec: 'hevc', Conditions: hevcConditions },
    {
      Type: 'Video',
      Codec: 'vp9',
      Conditions: [condition('EqualsAny', 'VideoRangeType', ranges)],
    },
    {
      Type: 'Video',
      Codec: 'av1',
      Conditions: [
        condition('EqualsAny', 'VideoProfile', 'main'),
        condition('EqualsAny', 'VideoRangeType', ranges),
        condition('LessThanEqual', 'VideoLevel', '15'),
      ],
    },
  ];
  profiles.push({
    Type: 'VideoAudio',
    Conditions: [condition('Equals', 'IsSecondaryAudio', 'false')],
  });
  if (!can.heAac) {
    profiles.push({
      Type: 'VideoAudio',
      Codec: 'aac',
      Conditions: [condition('NotEquals', 'AudioProfile', 'HE-AAC')],
    });
  }
  if (browser.safari && can.opus) {
    profiles.push({
      Type: 'VideoAudio',
      Codec: 'opus',
      Conditions: [condition('LessThanEqual', 'AudioChannels', '2')],
    });
  }
  return profiles;
}

export function getDeviceProfile(): DeviceProfile {
  const browser = detectBrowser();
  const can = detectCapabilities(browser);

  return {
    Name: 'Jellyfin Reworked',
    MaxStreamingBitrate: MAX_STREAMING_BITRATE,
    MaxStaticBitrate: 100_000_000,
    DirectPlayProfiles: directPlayProfiles(can, browser),
    TranscodingProfiles: transcodingProfiles(can, browser),
    ContainerProfiles: [],
    CodecProfiles: codecProfiles(can, browser),
    SubtitleProfiles: [
      { Format: 'vtt', Method: 'External' },
      { Format: 'ass', Method: 'External' },
      { Format: 'ssa', Method: 'External' },
    ],
  };
}
