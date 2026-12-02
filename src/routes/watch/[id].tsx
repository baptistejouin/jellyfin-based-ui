import { useNavigate, useParams } from '@solidjs/router';
import { createMemo, createSignal, Errored, isPending, Loading } from 'solid-js';

import PlayerMessage from '../../components/player/PlayerMessage';
import PlayerSpinner from '../../components/player/PlayerSpinner';
import RequireAuth from '../../components/RequireAuth';
import VideoPlayer from '../../components/player/VideoPlayer';
import type { PlaybackItem, PlaybackOptions } from '../../domain/playback';
import { errorMessage } from '../../lib/errors';
import { getPlaybackItem, getPlaybackSource } from '../../lib/player';
import { detailHref } from '../../lib/routes';

function Player(props: { item: PlaybackItem }) {
  const navigate = useNavigate();
  const [request, setRequest] = createSignal<{ itemId: string; options: PlaybackOptions }>();
  const playback = createMemo(() => {
    const current = request();
    const options = current?.itemId === props.item.id ? current.options : {};
    const startSeconds = options.startSeconds ?? props.item.startSeconds;
    return getPlaybackSource(props.item.id, options).then((source) => ({ source, startSeconds }));
  });

  const exit = () => navigate(detailHref(props.item), { replace: true });

  return (
    <Errored fallback={(err) => <PlayerMessage message={errorMessage(err())} onExit={exit} />}>
      <VideoPlayer
        item={props.item}
        source={playback().source}
        startSeconds={playback().startSeconds}
        switching={isPending(() => playback())}
        onChangeOptions={(options) => setRequest({ itemId: props.item.id, options })}
        onExit={exit}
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
          <Player item={item()} />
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
