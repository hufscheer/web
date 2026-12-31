import { getQueryClient } from '@hcc/api-base';

import type { LeagueTeamsPayload } from '../types';

import { queryKeys } from '../queryKey';

export const fetchLeagueTeams = (payload: LeagueTeamsPayload) =>
  getQueryClient().query(queryKeys.leagues.teams(payload));
