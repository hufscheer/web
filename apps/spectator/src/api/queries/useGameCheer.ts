import { useSuspenseQuery } from '@hcc/api-base';

import type { GameCheerPayload } from '../types';

import { queryKeys } from '../queryKey';

export const useSuspenseGameCheer = (payload: GameCheerPayload) =>
  useSuspenseQuery(queryKeys.games.cheer(payload));
