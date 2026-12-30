import { useSuspenseQuery } from '@hcc/api-base';

import type { PlayerDetailPayload } from '~/api';

import { queryKeys } from '../queryKey';

export const useSuspensePlayer = (payload: PlayerDetailPayload) =>
  useSuspenseQuery(queryKeys.players.detail(payload));
