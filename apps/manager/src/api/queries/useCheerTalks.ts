import { useSuspenseInfiniteQuery } from '@hcc/api-base';

import type { CheerTalkPayload } from '../types';

import { queryKeys } from '../queryKey';

export const useSuspenseInfiniteCheerTalks = (payload: CheerTalkPayload) =>
  useSuspenseInfiniteQuery(queryKeys.cheertalks.listInfinite(payload));
