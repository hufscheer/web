import { getQueryClient, useSuspenseQuery } from '@hcc/api-base';

import type { GameDetailPayload } from '../types';

import { queryKeys } from '../queryKey';

export const useSuspenseGame = (payload: GameDetailPayload) =>
  useSuspenseQuery(queryKeys.games.detail(payload));

export const fetchGame = (payload: GameDetailPayload) =>
  getQueryClient().query(queryKeys.games.detail(payload));
