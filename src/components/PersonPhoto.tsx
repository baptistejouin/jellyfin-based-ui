import type { Person } from '../domain/media';
import Avatar from './ui/Avatar';

export default function PersonPhoto(props: { person: Person; class: string }) {
  return (
    <Avatar
      src={props.person.imageUrl}
      name={props.person.name}
      class={['rounded-md text-xs text-neutral-400 ring-1 ring-white/5', props.class]}
    />
  );
}
