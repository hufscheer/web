import { useSuspenseQuery } from '@hcc/api-base';

import type { GameLineupPayload } from '~/api';

import { queryKeys } from '../queryKey';

export const useSuspenseGameLineup = (payload: GameLineupPayload) =>
  useSuspenseQuery(queryKeys.games.lineup(payload));
