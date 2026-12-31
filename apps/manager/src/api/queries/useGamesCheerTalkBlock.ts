import { useSuspenseInfiniteQuery } from '@hcc/api-base';

import type { GameCheerTalkPayload } from '../types';

import { queryKeys } from '../queryKey';

export const useSuspenseInfiniteGamesCheerTalkBlock = (payload: GameCheerTalkPayload) =>
  useSuspenseInfiniteQuery(queryKeys.games.cheerTalksBlockedInfinite(payload));
