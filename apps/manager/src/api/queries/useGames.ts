import { useSuspenseQuery } from '@hcc/api-base';

import type { GameListPayload } from '../types';

import { queryKeys } from '../queryKey';

export const useSuspenseGames = (payload: GameListPayload) =>
  useSuspenseQuery(queryKeys.games.list(payload));
