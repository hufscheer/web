'use client';

import { useSuspenseInfiniteQuery } from '@tanstack/react-query';

import { gameQueries } from '~/api';
import { CheerTalkList } from '~/app/(mobile)/(private)/_components/cheertalk/cheertalk-list';
import { CheerTalkTabs as CheerTalkTabsBase } from '~/app/(mobile)/(private)/_components/cheertalk/cheertalk-tabs';

const AllContent = ({ gameId, leagueId }: { gameId: number; leagueId: number }) => {
  const { data, hasNextPage, fetchNextPage, isFetchingNextPage } = useSuspenseInfiniteQuery(
    gameQueries.cheerTalksInfinite({ gameId, cursor: 0, size: 10 }),
  );
  const cheerTalks = data.map((t) => ({ ...t, leagueId, gameId }));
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

const ReportedContent = ({ gameId, leagueId }: { gameId: number; leagueId: number }) => {
  const { data, hasNextPage, fetchNextPage, isFetchingNextPage } = useSuspenseInfiniteQuery(
    gameQueries.cheerTalksReportedInfinite({ gameId, cursor: 0, size: 10 }),
  );
  const cheerTalks = data.map((t) => ({ ...t, leagueId, gameId }));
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

type Props = { gameId: number; leagueId: number };

export const GameCheerTalkTabs = ({ gameId, leagueId }: Props) => (
  <CheerTalkTabsBase
    allContent={<AllContent gameId={gameId} leagueId={leagueId} />}
    reportedContent={<ReportedContent gameId={gameId} leagueId={leagueId} />}
  />
);
