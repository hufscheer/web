import { useSuspenseQuery } from '@hcc/api-base';

import type { TeamDetailPayload } from '~/api';

import { queryKeys } from '~/api/queryKey';

export const useSuspenseTeam = ({ id }: TeamDetailPayload) =>
  useSuspenseQuery(queryKeys.teams.detail({ id }));
