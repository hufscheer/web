import { getQueryClient } from '@hcc/api-base';

import type { LeagueDetailPayload } from '~/api';

import { queryKeys } from '../queryKey';

export const fetchLeague = async (payload: LeagueDetailPayload) =>
  await getQueryClient().fetchQuery(queryKeys.leagues.detail(payload));
