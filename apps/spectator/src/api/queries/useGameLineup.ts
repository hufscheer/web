import { useSuspenseQuery } from '@hcc/api-base';

import type { GameLineupPayload } from '../types';

import { queryKeys } from '../queryKey';

export const useSuspenseGameLineup = (payload: GameLineupPayload) =>
  useSuspenseQuery(queryKeys.games.lineup(payload));
