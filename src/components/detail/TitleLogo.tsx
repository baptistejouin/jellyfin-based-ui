import { dynamic } from '@solidjs/web';
import { Show } from 'solid-js';

import type { MediaItem } from '@/domain/media';
import FadeImage from '@/components/ui/FadeImage';

export default function TitleLogo(props: {
  item: Pick<MediaItem, 'title' | 'logoUrl'>;
  as?: 'h1' | 'h2';
  textClass: string;
  logoClass: string;
  lazy?: boolean;
}) {
  const Heading = dynamic(() => props.as ?? 'h1');
  return (
    <Show
      when={props.item.logoUrl}
      fallback={<Heading class={props.textClass}>{props.item.title}</Heading>}
    >
      {(url) => (
        <Heading>
          <FadeImage
            src={url()}
            alt={props.item.title}
            loading={props.lazy ? 'lazy' : 'eager'}
            decoding="async"
            class={['object-contain object-left transition-opacity duration-300', props.logoClass]}
          />
        </Heading>
      )}
    </Show>
  );
}
