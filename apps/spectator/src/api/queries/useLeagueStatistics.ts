import { useSuspenseQuery } from '@hcc/api-base';

import type { LeagueStatisticsPayload } from '../types';

import { queryKeys } from '../queryKey';

export const useSuspenseLeagueStatistics = (payload: LeagueStatisticsPayload) =>
  useSuspenseQuery(queryKeys.leagues.statistics(payload));
