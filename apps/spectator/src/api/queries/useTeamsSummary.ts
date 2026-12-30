import { useSuspenseQuery } from '@hcc/api-base';

import type { TeamListPayload } from '~/api';

import { queryKeys } from '../queryKey';

export const useSuspenseTeamsSummary = (payload: TeamListPayload) =>
  useSuspenseQuery(queryKeys.teams.summary(payload));
