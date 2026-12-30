import { useSuspenseQuery } from '@hcc/api-base';

import type { LeagueTeamsPlayersPayload } from '~/api';

import { queryKeys } from '../queryKey';

export const useSuspenseLeagueTeamsPlayers = (payload: LeagueTeamsPlayersPayload) =>
  useSuspenseQuery(queryKeys.leagues.teamsPlayers(payload));
