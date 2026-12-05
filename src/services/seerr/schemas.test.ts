import { describe, expect, it } from 'vitest';

import { requestStatus, SeerrCatalogPage, SeerrSeasonAvailability } from './schemas';

describe('requestStatus', () => {
  it.each([
    [undefined, 'requestable'],
    [1, 'requestable'],
    [2, 'processing'],
    [3, 'processing'],
    [4, 'partial'],
    [5, 'available'],
    [6, 'blocked'],
    [7, 'requestable'],
  ])('maps media status %s to %s', (status, state) => {
    const info = status === undefined ? undefined : { status };
    expect(requestStatus(info).state).toBe(state);
  });

  it('reports failed when the latest request failed', () => {
    const requests = [
      { id: 1, status: 2 },
      { id: 3, status: 4 },
      { id: 2, status: 5 },
    ];
    expect(requestStatus({ status: 3, requests })).toEqual({ state: 'failed' });
  });

  it('ignores an older failed request', () => {
    const requests = [
      { id: 1, status: 4 },
      { id: 2, status: 2 },
    ];
    expect(requestStatus({ status: 3, requests })).toEqual({ state: 'processing' });
  });

  it('prefers availability over a failed request and links the library item', () => {
    const info = { status: 5, jellyfinMediaId: 'abc', requests: [{ id: 1, status: 4 }] };
    expect(requestStatus(info)).toEqual({ state: 'available', libraryId: 'abc' });
  });

  it('only links the library item when something is available', () => {
    expect(requestStatus({ status: 3, jellyfinMediaId: 'abc' })).toEqual({ state: 'processing' });
  });
});

describe('SeerrCatalogPage', () => {
  it('maps movies and shows and drops other result types', () => {
    const page = SeerrCatalogPage.parse({
      page: 2,
      totalPages: 9,
      totalResults: 170,
      results: [
        {
          id: 129,
          mediaType: 'movie',
          title: 'Spirited Away',
          releaseDate: '2001-07-20',
          posterPath: '/poster.jpg',
          backdropPath: null,
          mediaInfo: { status: 5, jellyfinMediaId: 'jf-129' },
        },
        { id: 31, mediaType: 'person', name: 'Tom Hanks', profilePath: '/p.jpg' },
        { id: 1396, mediaType: 'tv', name: 'Breaking Bad', firstAirDate: '' },
      ],
    });

    expect(page).toEqual({
      page: 2,
      totalPages: 9,
      items: [
        {
          id: '129',
          source: 'catalog',
          kind: 'movie',
          title: 'Spirited Away',
          year: 2001,
          posterUrl: 'https://image.tmdb.org/t/p/w500/poster.jpg',
          backdropUrl: undefined,
          played: false,
          request: { state: 'available', libraryId: 'jf-129' },
        },
        {
          id: '1396',
          source: 'catalog',
          kind: 'series',
          title: 'Breaking Bad',
          year: undefined,
          posterUrl: undefined,
          backdropUrl: undefined,
          played: false,
          request: { state: 'requestable' },
        },
      ],
    });
  });
});

describe('SeerrSeasonAvailability', () => {
  it('lists regular seasons with their availability', () => {
    const seasons = SeerrSeasonAvailability.parse({
      seasons: [
        { seasonNumber: 0, name: 'Specials', episodeCount: 9 },
        { seasonNumber: 1, name: 'Season 1', episodeCount: 7 },
        { seasonNumber: 2, name: null, episodeCount: 13 },
        { seasonNumber: 3, name: 'Season 3' },
      ],
      mediaInfo: {
        status: 4,
        seasons: [
          { seasonNumber: 1, status: 5 },
          { seasonNumber: 2, status: 3 },
        ],
      },
    });

    expect(seasons).toEqual([
      { number: 1, name: 'Season 1', episodeCount: 7, state: 'available' },
      { number: 2, name: 'Season 2', episodeCount: 13, state: 'processing' },
      { number: 3, name: 'Season 3', episodeCount: 0, state: 'requestable' },
    ]);
  });
});
