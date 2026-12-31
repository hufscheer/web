import { useSuspenseInfiniteQuery } from '@hcc/api-base';

import type { GameCheerTalkPayload } from '../types';

import { queryKeys } from '../queryKey';

export const useSuspenseInfiniteGamesCheerTalkReport = (payload: GameCheerTalkPayload) =>
  useSuspenseInfiniteQuery(queryKeys.games.cheerTalksReportedInfinite(payload));
