import { useSuspenseQuery } from '@hcc/api-base';

import type { GameCheerPayload } from '~/api';

import { queryKeys } from '../queryKey';

export const useSuspenseGameCheer = (payload: GameCheerPayload) =>
  useSuspenseQuery(queryKeys.games.cheer(payload));
