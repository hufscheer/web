import { useSuspenseQuery } from '@hcc/api-base';

import type { LeagueListPayload } from '../types';

import { queryKeys } from '../queryKey';

export const useSuspenseLeagues = (payload: LeagueListPayload) =>
  useSuspenseQuery(queryKeys.leagues.list(payload));
