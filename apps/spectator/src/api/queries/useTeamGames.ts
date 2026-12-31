import { useSuspenseQuery } from '@hcc/api-base';

import type { TeamGamesPayload } from '../types';

import { queryKeys } from '../queryKey';

export const useSuspenseTeamGames = (payload: TeamGamesPayload) =>
  useSuspenseQuery(queryKeys.teams.games(payload));
