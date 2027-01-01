'use client';

import { useSuspenseInfiniteQuery } from '@tanstack/react-query';

import { cheerTalkQueries } from '~/api';
import { CheerTalkList } from '~/app/(mobile)/(private)/_components/cheertalk/cheertalk-list';

export const BlockedList = () => {
  const {
    data: cheerTalks,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useSuspenseInfiniteQuery(cheerTalkQueries.blockedInfinite({ size: 10 }));

  return (
    <CheerTalkList
      cheerTalks={cheerTalks}
      status="blocked"
      hasNextPage={hasNextPage}
      isFetchingNextPage={isFetchingNextPage}
      onLoadMore={() => fetchNextPage()}
    />
  );
};
