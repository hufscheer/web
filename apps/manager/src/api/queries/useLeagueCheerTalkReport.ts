import { useSuspenseInfiniteQuery } from '@hcc/api-base';

import type { LeagueCheerTalkPayload } from '../types';

import { queryKeys } from '../queryKey';

export const useSuspenseInfiniteLeagueCheerTalkReport = (payload: LeagueCheerTalkPayload) =>
  useSuspenseInfiniteQuery(queryKeys.leagues.cheerTalksReportedInfinite(payload));
