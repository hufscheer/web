import { useSuspenseQuery } from '@hcc/api-base';

import { queryKeys } from '~/api/queryKey';

export const useSuspenseManagerAllTeams = () => useSuspenseQuery(queryKeys.teams.manager);
