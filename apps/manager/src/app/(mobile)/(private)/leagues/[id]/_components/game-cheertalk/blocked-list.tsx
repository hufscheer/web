'use client';

import { useSuspenseInfiniteQuery } from '@tanstack/react-query';

import { gameQueries } from '~/api';
import { CheerTalkList } from '~/app/(mobile)/(private)/_components/cheertalk/cheertalk-list';

type Props = { gameId: number; leagueId: number };

export const BlockedList = ({ gameId, leagueId }: Props) => {
  const { data, hasNextPage, fetchNextPage, isFetchingNextPage } = useSuspenseInfiniteQuery(
    gameQueries.cheerTalksBlockedInfinite({ gameId, cursor: 0, size: 20 }),
  );
  const cheerTalks = data.map((t) => ({ ...t, leagueId }));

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
