import { getQueryClient, useSuspenseQuery } from '@hcc/api-base';

import type { LeagueRecentGamesPayload } from '../types';

import { queryKeys } from '../queryKey';

export const useSuspenseLeagueRecentGames = (payload?: LeagueRecentGamesPayload) =>
  useSuspenseQuery(queryKeys.leagues.recentGames(payload));

export const fetchLeagueRecentGames = (payload?: LeagueRecentGamesPayload) =>
  getQueryClient().query(queryKeys.leagues.recentGames(payload));
