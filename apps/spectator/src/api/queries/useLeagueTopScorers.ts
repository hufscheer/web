import { useSuspenseQuery } from '@hcc/api-base';

import type { LeagueTopScorersPayload } from '~/api';

import { queryKeys } from '../queryKey';

export const useSuspenseLeagueTopScorers = (payload: LeagueTopScorersPayload) =>
  useSuspenseQuery(queryKeys.leagues.topScorers(payload));
