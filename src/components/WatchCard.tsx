import type { WatchItem } from '../domain/media';
import { watchSubtitle } from '../lib/format';
import { playHref } from '../lib/routes';
import BackdropCard from './BackdropCard';

export default function WatchCard(props: { item: WatchItem }) {
  return (
    <BackdropCard
      href={playHref(props.item)}
      title={props.item.title}
      imageUrl={props.item.imageUrl}
      logoUrl={props.item.logoUrl}
      subtitle={watchSubtitle(props.item)}
      progress={props.item.progress}
    />
  );
}
