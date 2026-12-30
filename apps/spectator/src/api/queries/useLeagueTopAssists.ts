import { useQuery, useSuspenseQuery } from '@hcc/api-base';

import type { LeagueTopAssistsPayload } from '~/api';

import { queryKeys } from '../queryKey';

export const useLeagueTopAssists = (payload: LeagueTopAssistsPayload) =>
  useQuery(queryKeys.leagues.topAssists(payload));

export const useSuspenseLeagueTopAssists = (payload: LeagueTopAssistsPayload) =>
  useSuspenseQuery(queryKeys.leagues.topAssists(payload));
