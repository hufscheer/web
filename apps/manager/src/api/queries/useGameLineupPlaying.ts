import { useSuspenseQuery } from '@hcc/api-base';

import type { GameLineupPayload } from '../types';

import { queryKeys } from '../queryKey';

export const useSuspenseGameLineupPlaying = (payload: GameLineupPayload) =>
  useSuspenseQuery(queryKeys.games.lineupPlaying(payload));
