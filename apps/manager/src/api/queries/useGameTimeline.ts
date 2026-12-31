import { useSuspenseQuery } from '@hcc/api-base';

import type { TimelinePayload } from '../types';

import { queryKeys } from '../queryKey';

export const useSuspenseGameTimeline = (payload: TimelinePayload) =>
  useSuspenseQuery(queryKeys.games.timeline(payload));
