import { type InfiniteData, infiniteQueryOptions, type QueryKey } from '@tanstack/react-query';

import type { CheerTalkListResponse } from './types';

import { fetcher } from '../fetcher';
import { nextCursorOf, toCursor } from '../pagination';

/** 페이지가 겹쳐도 같은 응원톡은 한 번만 보여준다 */
const uniqueCheerTalks = (data: InfiniteData<CheerTalkListResponse>) => [
  ...new Map(
    data.pages.flatMap((page) => page.content).map((talk) => [talk.cheerTalkId, talk]),
  ).values(),
];

export const cheerTalkPages = <TQueryKey extends QueryKey>(
  queryKey: TQueryKey,
  pathname: string,
  size: number,
) =>
  infiniteQueryOptions({
    queryKey,
    queryFn: ({ pageParam }) =>
      fetcher.get<CheerTalkListResponse>(pathname, {
        searchParams: { cursor: toCursor(pageParam), size },
      }),
    initialPageParam: 0,
    getNextPageParam: nextCursorOf,
    select: uniqueCheerTalks,
  });
