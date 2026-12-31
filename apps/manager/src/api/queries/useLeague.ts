import { useSuspenseQuery } from '@hcc/api-base';

import type { LeagueDetailPayload } from '../types';

import { queryKeys } from '../queryKey';

export const useSuspenseLeague = (payload: LeagueDetailPayload) =>
  useSuspenseQuery(queryKeys.leagues.detail(payload));
