import { useSuspenseInfiniteQuery } from '@hcc/api-base';

import type { LeagueCheerTalkPayload } from '../types';

import { queryKeys } from '../queryKey';

export const useSuspenseInfiniteLeagueCheerTalks = (payload: LeagueCheerTalkPayload) =>
  useSuspenseInfiniteQuery(queryKeys.leagues.cheerTalksInfinite(payload));
