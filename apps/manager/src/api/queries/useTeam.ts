import { useSuspenseQuery } from '@hcc/api-base';

import type { TeamDetailPayload } from '../types';

import { queryKeys } from '../queryKey';

export const useSuspenseTeam = ({ id }: TeamDetailPayload) =>
  useSuspenseQuery(queryKeys.teams.detail({ id }));
