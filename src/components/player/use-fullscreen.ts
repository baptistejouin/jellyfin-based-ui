import { createSignal, onSettled } from 'solid-js';

type WebkitVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void };

export function useFullscreen(container: () => HTMLElement, video: () => HTMLVideoElement) {
  const [fullscreen, setFullscreen] = createSignal(false);

  const toggle = () => {
    const element = container();
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else if (element.requestFullscreen) {
      void element.requestFullscreen().catch(() => {});
    } else {
      (video() as WebkitVideo).webkitEnterFullscreen?.();
    }
  };

  onSettled(() => {
    const onChange = () => setFullscreen(document.fullscreenElement === container());
    document.addEventListener('fullscreenchange', onChange);
    return () => {
      document.removeEventListener('fullscreenchange', onChange);
      if (document.fullscreenElement) void document.exitFullscreen();
    };
  });

  return { fullscreen, toggle };
}
