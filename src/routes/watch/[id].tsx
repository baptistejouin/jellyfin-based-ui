import { useNavigate, useParams } from '@solidjs/router';
import { createMemo, createSignal, Errored, isPending, Loading, Show } from 'solid-js';

import PlayerMessage from '@/components/player/PlayerMessage';
import PlayerSpinner from '@/components/player/PlayerSpinner';
import RequireAuth from '@/components/layout/RequireAuth';
import VideoPlayer from '@/components/player/VideoPlayer';
import type { PlaybackItem, PlaybackOptions } from '@/domain/playback';
import { errorMessage } from '@/lib/errors';
import { optional } from '@/utils/errors';
import { getPlaybackItem, getPlaybackSource } from '@/lib/playback-source';
import { getEpisodeAfter } from '@/lib/queries';
import { detailHref, playHref } from '@/lib/routes';

function Player(props: { item: PlaybackItem }) {
  const navigate = useNavigate();
  const [request, setRequest] = createSignal<{ itemId: string; options: PlaybackOptions }>();
  const playback = createMemo(() => {
    const current = request();
    const options = current?.itemId === props.item.id ? current.options : {};
    const startSeconds = options.startSeconds ?? props.item.startSeconds;
    return getPlaybackSource(props.item.id, options).then((source) => ({ source, startSeconds }));
  });

  const nextEpisode = createMemo(async () => {
    const { kind, seriesId, id } = props.item;
    if (kind !== 'episode' || !seriesId) return undefined;
    return optional(getEpisodeAfter(seriesId, id), 'episode-after');
  });

  const exit = () => navigate(detailHref(props.item), { replace: true });

  return (
    <Errored fallback={(err) => <PlayerMessage message={errorMessage(err())} onExit={exit} />}>
      <VideoPlayer
        item={props.item}
        source={playback().source}
        startSeconds={playback().startSeconds}
        switching={isPending(() => playback())}
        nextEpisode={nextEpisode()}
        onChangeOptions={(options) => setRequest({ itemId: props.item.id, options })}
        onExit={exit}
        onNext={(id) => navigate(playHref({ id }), { replace: true })}
      />
    </Errored>
  );
}

function Watch() {
  const params = useParams<{ id: string }>();
  const navigate = useNavigate();
  const item = createMemo(() => getPlaybackItem(params.id));

  return (
    <main class="fixed inset-0 bg-black">
      <Errored
        fallback={(err) => (
          <PlayerMessage
            message={errorMessage(err())}
            onExit={() => navigate('/', { replace: true })}
          />
        )}
      >
        <Loading fallback={<PlayerSpinner />}>
          <Show when={item()} keyed>
            {(current) => <Player item={current} />}
          </Show>
        </Loading>
      </Errored>
    </main>
  );
}

export default function WatchPage() {
  return (
    <RequireAuth>
      <Watch />
    </RequireAuth>
  );
}
