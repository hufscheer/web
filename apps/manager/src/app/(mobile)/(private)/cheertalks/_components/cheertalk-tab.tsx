'use client';

import { useSuspenseInfiniteQuery } from '@tanstack/react-query';

import { cheerTalkQueries } from '~/api';
import { CheerTalkList } from '~/app/(mobile)/(private)/_components/cheertalk/cheertalk-list';
import { CheerTalkTabs as CheerTalkTabsBase } from '~/app/(mobile)/(private)/_components/cheertalk/cheertalk-tabs';

const AllContent = () => {
  const {
    data: cheerTalks,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useSuspenseInfiniteQuery(cheerTalkQueries.listInfinite({ size: 10 }));
  return (
    <CheerTalkList
      cheerTalks={cheerTalks}
      status="all"
      hasNextPage={hasNextPage}
      isFetchingNextPage={isFetchingNextPage}
      onLoadMore={() => fetchNextPage()}
    />
  );
};

const ReportedContent = () => {
  const {
    data: cheerTalks,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useSuspenseInfiniteQuery(cheerTalkQueries.reportedInfinite({ size: 10 }));
  return (
    <CheerTalkList
      cheerTalks={cheerTalks}
      status="reported"
      hasNextPage={hasNextPage}
      isFetchingNextPage={isFetchingNextPage}
      onLoadMore={() => fetchNextPage()}
    />
  );
};

export const CheerTalkTabs = () => (
  <CheerTalkTabsBase allContent={<AllContent />} reportedContent={<ReportedContent />} />
);
