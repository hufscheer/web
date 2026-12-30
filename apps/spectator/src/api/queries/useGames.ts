import { useSuspenseQuery } from '@hcc/api-base';

import type { GameListPayload } from '~/api';

import { queryKeys } from '../queryKey';

export const useSuspenseGames = (payload: GameListPayload) =>
  useSuspenseQuery(queryKeys.games.list(payload));
