import { Jellyfin, type Api } from '@jellyfin/sdk';
import axios from 'axios';
import { env } from 'virtual:solid-env/client';

import { ServiceError } from '@/domain/errors';
import { detectBrowser } from './browser';
import { DEVICE_ID_KEY } from './constants';

function randomId(): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
    byte.toString(16).padStart(2, '0'),
  ).join('');
}

function getDeviceId(): string {
  try {
    let id = localStorage.getItem(DEVICE_ID_KEY);
    if (!id) {
      id = randomId();
      localStorage.setItem(DEVICE_ID_KEY, id);
    }
    return id;
  } catch {
    return randomId();
  }
}

export function baseUrl(): string {
  return new URL(env.VITE_JELLYFIN_PUBLIC_URL, window.location.origin).href.replace(/\/$/, '');
}

export function imageUrl(path: string, params: Record<string, string | number>): string {
  const query = new URLSearchParams(
    Object.entries(params).map(([key, value]) => [key, String(value)]),
  );
  return `${baseUrl()}${path}?${query}`;
}

let unauthorizedHandler: (() => void) | undefined;
let api: Api | undefined;
let accessToken: string | undefined;

export function onUnauthorized(handler: () => void) {
  unauthorizedHandler = handler;
}

export function setAccessToken(token: string | undefined) {
  accessToken = token;
  api = undefined;
}

export function getAccessToken(): string {
  if (!accessToken) throw new ServiceError('unauthorized');
  return accessToken;
}

export function getApi(): Api {
  if (api) return api;

  const http = axios.create();
  http.interceptors.response.use(undefined, (error) => {
    if (axios.isAxiosError(error) && error.response?.status === 401 && accessToken) {
      unauthorizedHandler?.();
    }
    return Promise.reject(error);
  });

  const jellyfin = new Jellyfin({
    clientInfo: { name: 'Jellyfin Reworked', version: '0.0.0' },
    deviceInfo: { name: detectBrowser().name, id: getDeviceId() },
  });

  api = jellyfin.createApi(baseUrl(), accessToken, http);
  return api;
}
