import { queryOptions, useSuspenseInfiniteQuery } from '@tanstack/react-query';

import type { CheerTalkListResponse, CheerTalkPayload } from './types';

import { fetcher } from '../fetcher';
import { cheerTalkPages } from './pages';

type CheerTalkSizePayload = Pick<CheerTalkPayload, 'size'>;

export const cheerTalkQueries = {
  all: ['cheertalks'] as const,
  reported: (payload: CheerTalkPayload) =>
    queryOptions({
      queryKey: ['cheertalks', 'reported', payload],
      queryFn: () =>
        fetcher.get<CheerTalkListResponse>('cheer-talks/reported', {
          searchParams: { cursor: payload.cursor || '', size: payload.size },
        }),
    }),
  listInfinite: ({ size }: CheerTalkSizePayload) =>
    cheerTalkPages(['cheertalks', 'listInfinite', size], 'cheer-talks', size),
  reportedInfinite: ({ size }: CheerTalkSizePayload) =>
    cheerTalkPages(['cheertalks', 'reportedInfinite', size], 'cheer-talks/reported', size),
  blockedInfinite: ({ size }: CheerTalkSizePayload) =>
    cheerTalkPages(['cheertalks', 'blockedInfinite', size], 'cheer-talks/blocked', size),
};

export const useSuspenseInfiniteCheerTalkBlock = (payload: CheerTalkPayload) =>
  useSuspenseInfiniteQuery(cheerTalkQueries.blockedInfinite(payload));

export const useSuspenseInfiniteCheerTalkReport = (payload: CheerTalkPayload) =>
  useSuspenseInfiniteQuery(cheerTalkQueries.reportedInfinite(payload));

export const useSuspenseInfiniteCheerTalks = (payload: CheerTalkPayload) =>
  useSuspenseInfiniteQuery(cheerTalkQueries.listInfinite(payload));
