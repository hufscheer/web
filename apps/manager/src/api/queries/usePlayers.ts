import { useSuspenseInfiniteQuery } from '@hcc/api-base';

import type { PlayerListPayload } from '../types';

import { queryKeys } from '../queryKey';

export const useSuspenseInfinitePlayers = (payload: PlayerListPayload) =>
  useSuspenseInfiniteQuery(queryKeys.players.infinite(payload));
