import { useSuspenseQuery } from '@hcc/api-base';

import type { LeagueTopScorersPayload } from '../types';

import { queryKeys } from '../queryKey';

export const useSuspenseLeagueTopScorers = (payload: LeagueTopScorersPayload) =>
  useSuspenseQuery(queryKeys.leagues.topScorers(payload));
