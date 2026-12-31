import { getQueryClient } from '@hcc/api-base';

import type { LeagueDetailPayload } from '../types';

import { queryKeys } from '../queryKey';

export const fetchLeague = (payload: LeagueDetailPayload) =>
  getQueryClient().query(queryKeys.leagues.detail(payload));
