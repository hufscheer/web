import { getQueryClient, useSuspenseQuery } from '@hcc/api-base';

import type { LeagueRecentGamesPayload } from '~/api/types';

import { queryKeys } from '../queryKey';

export const useSuspenseLeagueRecentGames = (payload?: LeagueRecentGamesPayload) =>
  useSuspenseQuery(queryKeys.leagues.recentGames(payload));

export const fetchLeagueRecentGames = async (payload?: LeagueRecentGamesPayload) =>
  await getQueryClient().fetchQuery(queryKeys.leagues.recentGames(payload));
