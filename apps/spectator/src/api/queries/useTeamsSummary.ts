import { useSuspenseQuery } from '@hcc/api-base';

import type { TeamListPayload } from '../types';

import { queryKeys } from '../queryKey';

export const useSuspenseTeamsSummary = (payload: TeamListPayload) =>
  useSuspenseQuery(queryKeys.teams.summary(payload));
