import { useSuspenseQuery } from '@hcc/api-base';

import { queryKeys } from '../queryKey';

export const useSuspenseLeaguesHome = () => useSuspenseQuery(queryKeys.leagues.home);
