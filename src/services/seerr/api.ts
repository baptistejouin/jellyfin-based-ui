'use server';

import { z } from 'zod';

import type { CatalogPage } from '@/domain/media';
import { DiscoverList, type RequestAccount } from '@/domain/request';
import { fetchDiscoverPage, fetchSearchPage } from './catalog';
import { seerrRequest } from './client';
import { guard } from './errors';
import { SeerrAccount } from './schemas';
import { asSeerrUser } from './users';

const PageNumber = z.number().int().min(1).max(500);
const SearchTerm = z.string().trim().min(1).max(200);

export async function getRequestAccount(token: string): Promise<RequestAccount> {
  return guard(() =>
    asSeerrUser(token, (userId) => seerrRequest('/auth/me', SeerrAccount, { userId })),
  );
}

export async function getDiscoverPage(
  token: string,
  list: DiscoverList,
  page: number,
): Promise<CatalogPage> {
  return guard(() =>
    asSeerrUser(token, (userId) =>
      fetchDiscoverPage(userId, DiscoverList.parse(list), PageNumber.parse(page)),
    ),
  );
}

export async function searchCatalog(
  token: string,
  term: string,
  page: number,
): Promise<CatalogPage> {
  return guard(() =>
    asSeerrUser(token, (userId) =>
      fetchSearchPage(userId, SearchTerm.parse(term), PageNumber.parse(page)),
    ),
  );
}
