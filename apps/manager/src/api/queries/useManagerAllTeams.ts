import { useSuspenseQuery } from '@hcc/api-base';

import { queryKeys } from '../queryKey';

export const useSuspenseManagerAllTeams = () => useSuspenseQuery(queryKeys.teams.manager);
