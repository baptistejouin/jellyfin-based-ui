import { revalidate } from '@solidjs/router';

import type { PlaybackSession, PlaybackState } from '@/domain/playback';
import { reportError } from '@/utils/errors';
import * as jellyfin from '@/services/jellyfin';

const PROGRESS_INTERVAL_MS = 10_000;
const WATCHED_RATIO = 0.9;

export function createPlaybackReporter(
  session: PlaybackSession,
  read: () => PlaybackState,
  position: () => number,
  duration: () => number,
) {
  let started = false;
  let stopping: Promise<boolean> | undefined;
  let timer: ReturnType<typeof setInterval> | undefined;

  const progress = () => {
    if (!started || stopping) return;
    jellyfin
      .reportPlaybackProgress(session, read())
      .catch((error) => reportError('playback-progress', error));
  };

  const finalize = async (positionSeconds: number) => {
    await jellyfin.reportPlaybackStopped(session, positionSeconds);
    const total = duration();
    if (total > 0 && positionSeconds / total >= WATCHED_RATIO) {
      await jellyfin.setPlayed(session.itemId, true);
    }
  };

  return {
    playing() {
      if (stopping) return;
      if (started) return progress();
      started = true;
      jellyfin
        .reportPlaybackStart(session, read())
        .catch((error) => reportError('playback-start', error));
      timer = setInterval(progress, PROGRESS_INTERVAL_MS);
    },
    progress,
    stop(): Promise<boolean> {
      if (!stopping) {
        clearInterval(timer);
        stopping = finalize(position())
          .then(
            () => true,
            (error) => {
              reportError('playback-stop', error);
              return false;
            },
          )
          .finally(() => revalidate());
      }
      return stopping;
    },
  };
}
