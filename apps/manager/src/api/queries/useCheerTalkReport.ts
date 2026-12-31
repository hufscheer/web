import { useSuspenseInfiniteQuery } from '@hcc/api-base';

import type { CheerTalkPayload } from '../types';

import { queryKeys } from '../queryKey';

export const useSuspenseInfiniteCheerTalkReport = (payload: CheerTalkPayload) =>
  useSuspenseInfiniteQuery(queryKeys.cheertalks.reportedInfinite(payload));
