import { useSuspenseQuery } from '@hcc/api-base';

import type { TeamDetailPayload } from '~/api';

import { queryKeys } from '../queryKey';

export const useSuspenseTeamsPlayers = (payload: TeamDetailPayload) =>
  useSuspenseQuery(queryKeys.teams.players(payload));
