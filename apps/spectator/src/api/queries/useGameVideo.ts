import { useSuspenseQuery } from '@hcc/api-base';

import type { GameVideoPayload } from '../types';

import { queryKeys } from '../queryKey';

export const useSuspenseGameVideo = (payload: GameVideoPayload) =>
  useSuspenseQuery(queryKeys.games.video(payload));
