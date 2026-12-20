import { getDisplayPreferenceApi } from '@jellyfin/sdk/lib/utils/api';
import { z } from 'zod';

import { DismissedShows } from '@/domain/media';
import { getApi } from './client';
import { call } from './errors';
import { PREFERENCES, DISMISSED_SHOWS_KEY } from './constants';

type Preferences = Awaited<ReturnType<typeof readPreferences>>;

function parseJson(raw: unknown): unknown {
  try {
    return JSON.parse(String(raw));
  } catch {
    return undefined;
  }
}

const StoredDismissedShows = z.preprocess(parseJson, DismissedShows).catch({});

async function readPreferences() {
  const { data } = await getDisplayPreferenceApi(getApi()).getDisplayPreferences(PREFERENCES);
  return data;
}

function readDismissed(preferences: Preferences): DismissedShows {
  return StoredDismissedShows.parse(preferences.CustomPrefs?.[DISMISSED_SHOWS_KEY]);
}

let pendingWrite: Promise<void> = Promise.resolve();

export function getDismissedShows(): Promise<DismissedShows> {
  return call(async () => {
    return readDismissed(await readPreferences());
  });
}

function writeDismissed(seriesId: string): Promise<void> {
  return call(async () => {
    const preferences = await readPreferences();
    const dismissed = readDismissed(preferences);
    await getDisplayPreferenceApi(getApi()).updateDisplayPreferences({
      ...PREFERENCES,
      displayPreferencesDto: {
        ...preferences,
        CustomPrefs: {
          ...preferences.CustomPrefs,
          [DISMISSED_SHOWS_KEY]: JSON.stringify({ ...dismissed, [seriesId]: Date.now() }),
        },
      },
    });
  });
}

export function dismissShow(seriesId: string): Promise<void> {
  const write = pendingWrite.then(() => writeDismissed(seriesId));
  pendingWrite = write.catch(() => undefined);
  return write;
}
