import { useSuspenseInfiniteQuery } from '@hcc/api-base';

import type { CheerTalkPayload } from '../types';

import { queryKeys } from '../queryKey';

export const useSuspenseInfiniteCheerTalkBlock = (payload: CheerTalkPayload) =>
  useSuspenseInfiniteQuery(queryKeys.cheertalks.blockedInfinite(payload));
