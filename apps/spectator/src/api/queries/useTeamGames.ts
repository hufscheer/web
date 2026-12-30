import { useSuspenseQuery } from '@hcc/api-base';

import type { TeamGamesPayload } from '~/api';

import { queryKeys } from '../queryKey';

export const useSuspenseTeamGames = (payload: TeamGamesPayload) =>
  useSuspenseQuery(queryKeys.teams.games(payload));
