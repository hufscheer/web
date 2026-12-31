import { useQuery } from '@hcc/api-base';

import type { LeagueCheerCountPayload } from '../types';

import { queryKeys } from '../queryKey';

type Options = { refetchInterval: number | false };

export const useLeagueCheerCount = (
  payload: LeagueCheerCountPayload,
  { refetchInterval }: Options,
) => useQuery({ ...queryKeys.leagues.cheerCount(payload), refetchInterval });
