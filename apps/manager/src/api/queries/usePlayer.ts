import { useSuspenseQuery } from '@hcc/api-base';

import type { PlayerDetailPayload } from '../types';

import { queryKeys } from '../queryKey';

export const useSuspensePlayer = (payload: PlayerDetailPayload) =>
  useSuspenseQuery(queryKeys.players.detail(payload));
