import { useSuspenseQuery } from '@hcc/api-base';

import type { LeagueRecentSummaryPayload } from '../types';

import { queryKeys } from '../queryKey';

export const useSuspenseLeagueRecentSummary = (payload?: LeagueRecentSummaryPayload) =>
  useSuspenseQuery(queryKeys.leagues.recentSummary(payload));
