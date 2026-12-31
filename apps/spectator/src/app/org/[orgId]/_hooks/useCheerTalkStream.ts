import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';

import { type GameCheerTalkWithTeamInfo, gameQueries } from '~/api';

import useCheerTalkById from './useCheerTalkById';
import { useSuspenseGameTeamInfo } from './useGameTeamInfo';

const NO_TALKS: GameCheerTalkWithTeamInfo[] = [];

export const useCheerTalkStream = (gameId: number) => {
  const { data, hasNextPage, fetchNextPage, isFetching, isFetchingNextPage } =
    useCheerTalkById(gameId);
  const { getTeamInfo } = useSuspenseGameTeamInfo(gameId);
  const { data: socketTalkList = NO_TALKS } = useQuery({
    ...gameQueries.cheertalkLive({ gameId }),
    select: (talks) => talks.map((talk) => ({ ...talk, ...getTeamInfo(talk.gameTeamId) })),
  });

  const cheerTalkList = useMemo(() => (data ? data.pages.flat() : []), [data]);

  return {
    cheerTalkList,
    socketTalkList,
    hasNextPage,
    fetchNextPage,
    isFetching,
    isFetchingNextPage,
  };
};
