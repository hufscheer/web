'use client';

import { useSuspenseInfiniteQuery } from '@tanstack/react-query';

import { leagueQueries } from '~/api';
import { CheerTalkList } from '~/app/(mobile)/(private)/_components/cheertalk/cheertalk-list';

type Props = { leagueId: number };

export const BlockedList = ({ leagueId }: Props) => {
  const { data, hasNextPage, fetchNextPage, isFetchingNextPage } = useSuspenseInfiniteQuery(
    leagueQueries.cheerTalksBlockedInfinite({ leagueId, cursor: 0, size: 20 }),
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
