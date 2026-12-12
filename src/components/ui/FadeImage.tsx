import type { JSX } from '@solidjs/web';
import { createSignal, omit, onSettled } from 'solid-js';

export default function FadeImage(props: JSX.ImgHTMLAttributes<HTMLImageElement>) {
  const [loaded, setLoaded] = createSignal(false);
  const rest = omit(props, 'class', 'ref', 'onLoad');
  let image: HTMLImageElement | undefined;

  onSettled(() => {
    if (image?.complete) setLoaded(true);
  });

  return (
    <img
      {...rest}
      ref={(el) => (image = el)}
      onLoad={() => setLoaded(true)}
      class={[props.class, { 'opacity-0': !loaded() }]}
    />
  );
}
