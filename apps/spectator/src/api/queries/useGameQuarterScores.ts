import { useSuspenseQuery } from '@hcc/api-base';

import type { GameLineupPayload } from '../types';

import { queryKeys } from '../queryKey';

export const useSuspenseGameQuarterScores = (payload: GameLineupPayload) =>
  useSuspenseQuery(queryKeys.games.quarterScores(payload));
