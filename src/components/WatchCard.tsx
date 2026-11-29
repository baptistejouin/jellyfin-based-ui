import type { WatchItem } from '../domain/media';
import { watchSubtitle } from '../lib/format';
import { watchHref } from '../lib/routes';
import BackdropCard from './BackdropCard';

export default function WatchCard(props: { item: WatchItem }) {
  return (
    <BackdropCard
      href={watchHref(props.item)}
      title={props.item.title}
      imageUrl={props.item.imageUrl}
      logoUrl={props.item.logoUrl}
      subtitle={watchSubtitle(props.item)}
      progress={props.item.progress}
    />
  );
}
