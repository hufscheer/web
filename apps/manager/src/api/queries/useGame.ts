import { useSuspenseQuery } from '@hcc/api-base';

import type { GameDetailPayload } from '../types';

import { queryKeys } from '../queryKey';

export const useSuspenseGame = (payload: GameDetailPayload) =>
  useSuspenseQuery(queryKeys.games.detail(payload));
