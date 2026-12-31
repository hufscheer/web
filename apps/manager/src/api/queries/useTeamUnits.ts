import { useQuery, useSuspenseQuery } from '@hcc/api-base';

import { queryKeys } from '../queryKey';

export const useTeamUnits = (sportType: string) => useQuery(queryKeys.teams.units({ sportType }));

export const useSuspenseTeamUnits = (sportType: string) =>
  useSuspenseQuery(queryKeys.teams.units({ sportType }));
