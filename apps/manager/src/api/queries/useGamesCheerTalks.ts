import { useSuspenseInfiniteQuery } from '@hcc/api-base';

import type { GameCheerTalkPayload } from '../types';

import { queryKeys } from '../queryKey';

export const useSuspenseInfiniteGamesCheerTalks = (payload: GameCheerTalkPayload) =>
  useSuspenseInfiniteQuery(queryKeys.games.cheerTalksInfinite(payload));
