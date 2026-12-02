export type Browser = {
  name: string;
  chromium: boolean;
  firefox: boolean;
  safari: boolean;
  mobile: boolean;
  android: boolean;
  firefoxVersion: number;
};

let cached: Browser | undefined;

export function detectBrowser(): Browser {
  if (cached) return cached;
  const ua = navigator.userAgent;
  const edge = /Edg\//.test(ua);
  const chromium = /Chrome\/|Chromium\/|Edg\//.test(ua);
  const firefox = /Firefox\//.test(ua);
  const safari = /Safari\//.test(ua) && !/Chrome\/|Chromium\/|Android/.test(ua);

  const names: [boolean, string][] = [
    [edge, 'Edge'],
    [firefox, 'Firefox'],
    [chromium, 'Chrome'],
    [safari, 'Safari'],
  ];

  cached = {
    name: names.find(([matches]) => matches)?.[1] ?? 'Web Browser',
    chromium,
    firefox,
    safari,
    mobile: /Mobi|Android|iPhone|iPad/.test(ua),
    android: /Android/.test(ua),
    firefoxVersion: Number(/Firefox\/(\d+)/.exec(ua)?.[1] ?? 0),
  };
  return cached;
}
