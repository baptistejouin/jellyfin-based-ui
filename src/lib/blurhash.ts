import { createPngDataUri } from 'unlazy/blurhash';

export function blurhashBackground(hash: string | undefined) {
  if (!hash) return undefined;
  try {
    return {
      'background-image': `url(${createPngDataUri(hash, { size: 16 })})`,
      'background-size': '100% 100%',
    };
  } catch {
    return undefined;
  }
}
