import { useSuspenseQuery } from '@hcc/api-base';

import type { TeamUnitsPayload } from '../types';

import { queryKeys } from '../queryKey';

export const useSuspenseTeamUnitAvailability = (payload: TeamUnitsPayload) =>
  useSuspenseQuery(queryKeys.teams.units(payload));
