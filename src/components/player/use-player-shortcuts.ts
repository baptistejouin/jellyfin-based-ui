import { onSettled } from 'solid-js';

export function usePlayerShortcuts(actions: {
  togglePlay: () => void;
  skipBack: () => void;
  skipForward: () => void;
  toggleFullscreen: () => void;
  toggleMute: () => void;
  exit: () => void;
  onHandled: () => void;
}) {
  onSettled(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const inRange = event.target instanceof HTMLInputElement;
      switch (event.key) {
        case ' ':
        case 'k':
          if (event.target instanceof HTMLButtonElement && event.key === ' ') return;
          event.preventDefault();
          actions.togglePlay();
          break;
        case 'ArrowLeft':
          if (inRange) return;
          event.preventDefault();
          actions.skipBack();
          break;
        case 'ArrowRight':
          if (inRange) return;
          event.preventDefault();
          actions.skipForward();
          break;
        case 'f':
          actions.toggleFullscreen();
          break;
        case 'm':
          actions.toggleMute();
          break;
        case 'Escape':
          if (!document.fullscreenElement) actions.exit();
          break;
        default:
          return;
      }
      actions.onHandled();
    };

    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });
}
