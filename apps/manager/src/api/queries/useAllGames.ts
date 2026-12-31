import { useQuery } from '@hcc/api-base';

import type { GameListPayload } from '../types';

import { queryKeys } from '../queryKey';

export const useAllGames = (payload: Omit<GameListPayload, 'cursor'>) =>
  useQuery(queryKeys.games.listAll(payload));
