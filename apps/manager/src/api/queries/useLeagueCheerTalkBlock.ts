import { useSuspenseInfiniteQuery } from '@hcc/api-base';

import type { LeagueCheerTalkPayload } from '../types';

import { queryKeys } from '../queryKey';

export const useSuspenseInfiniteLeagueCheerTalkBlock = (payload: LeagueCheerTalkPayload) =>
  useSuspenseInfiniteQuery(queryKeys.leagues.cheerTalksBlockedInfinite(payload));
