import { useQuery, useSuspenseQuery } from '@hcc/api-base';

import type { PlayerSearchPayload } from '../types';

import { queryKeys } from '../queryKey';

export const usePlayerSearch = (payload: PlayerSearchPayload, { enabled }: { enabled: boolean }) =>
  useQuery({ ...queryKeys.players.search(payload), enabled });

export const useSuspensePlayerSearch = (payload: PlayerSearchPayload) =>
  useSuspenseQuery(queryKeys.players.search(payload));
