import { useSuspenseQuery } from '@hcc/api-base';

import type { TeamDetailPayload } from '../types';

import { queryKeys } from '../queryKey';

export const useSuspenseTeamPlayers = (payload: TeamDetailPayload) =>
  useSuspenseQuery(queryKeys.teams.players(payload));
