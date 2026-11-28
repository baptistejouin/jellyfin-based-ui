import { Jellyfin, type Api } from '@jellyfin/sdk';
import axios, { type AxiosInstance } from 'axios';
import { env } from 'virtual:solid-env/client';

const DEVICE_ID_KEY = 'jr.deviceId';

function getDeviceId(): string {
  try {
    let id = localStorage.getItem(DEVICE_ID_KEY);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(DEVICE_ID_KEY, id);
    }
    return id;
  } catch {
    return crypto.randomUUID();
  }
}

function getDeviceName(): string {
  const ua = navigator.userAgent;
  if (/Edg\//.test(ua)) return 'Edge';
  if (/Firefox\//.test(ua)) return 'Firefox';
  if (/Chrome\//.test(ua)) return 'Chrome';
  if (/Safari\//.test(ua)) return 'Safari';
  return 'Web Browser';
}

let jellyfin: Jellyfin | undefined;
let http: AxiosInstance | undefined;
let unauthorizedHandler: (() => void) | undefined;

/** Called when Jellyfin answers 401 to an authenticated request. */
export function onUnauthorized(handler: () => void) {
  unauthorizedHandler = handler;
}

/** Public base URL of the Jellyfin server, as seen by the browser. */
export function jellyfinBaseUrl(): string {
  return new URL(env.VITE_JELLYFIN_PUBLIC_URL, window.location.origin).href.replace(/\/$/, '');
}

/** Creates an SDK Api instance, authenticated when a token is given. */
export function createApi(accessToken?: string): Api {
  jellyfin ??= new Jellyfin({
    clientInfo: { name: 'Jellyfin Reworked', version: '0.0.0' },
    deviceInfo: { name: getDeviceName(), id: getDeviceId() },
  });

  if (!http) {
    http = axios.create();
    http.interceptors.response.use(undefined, (error) => {
      const hadToken = /Token="[^"]+"/.test(String(error.config?.headers?.Authorization ?? ''));
      if (axios.isAxiosError(error) && error.response?.status === 401 && hadToken) {
        unauthorizedHandler?.();
      }
      return Promise.reject(error);
    });
  }

  return jellyfin.createApi(jellyfinBaseUrl(), accessToken, http);
}
