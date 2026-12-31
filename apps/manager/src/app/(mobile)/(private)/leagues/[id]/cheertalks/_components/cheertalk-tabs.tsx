'use client';

import { useSuspenseInfiniteQuery } from '@tanstack/react-query';

import { leagueQueries } from '~/api';
import { CheerTalkList } from '~/app/(mobile)/(private)/_components/cheertalk/cheertalk-list';
import { CheerTalkTabs as CheerTalkTabsBase } from '~/app/(mobile)/(private)/_components/cheertalk/cheertalk-tabs';

const AllContent = ({ leagueId }: { leagueId: number }) => {
  const { data, hasNextPage, fetchNextPage, isFetchingNextPage } = useSuspenseInfiniteQuery(
    leagueQueries.cheerTalksInfinite({ leagueId, cursor: 0, size: 10 }),
  );
  const cheerTalks = data.map((t) => ({ ...t, leagueId }));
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

const ReportedContent = ({ leagueId }: { leagueId: number }) => {
  const { data, hasNextPage, fetchNextPage, isFetchingNextPage } = useSuspenseInfiniteQuery(
    leagueQueries.cheerTalksReportedInfinite({ leagueId, cursor: 0, size: 10 }),
  );
  const cheerTalks = data.map((t) => ({ ...t, leagueId }));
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

type Props = { leagueId: number };

export const LeagueCheerTalkTabs = ({ leagueId }: Props) => (
  <CheerTalkTabsBase
    allContent={<AllContent leagueId={leagueId} />}
    reportedContent={<ReportedContent leagueId={leagueId} />}
  />
);
