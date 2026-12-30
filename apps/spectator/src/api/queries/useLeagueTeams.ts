import { getQueryClient } from '@hcc/api-base';

import type { LeagueTeamsPayload } from '~/api';

import { queryKeys } from '../queryKey';

export const fetchLeagueTeams = async (payload: LeagueTeamsPayload) =>
  await getQueryClient().fetchQuery(queryKeys.leagues.teams(payload));
