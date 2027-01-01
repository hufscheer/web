import { useSuspenseInfiniteQuery } from '@tanstack/react-query';

import { gameQueries } from '~/api';

import { useSuspenseGameTeamInfo } from './useGameTeamInfo';

export default function useCheerTalkById(gameId: number) {
  const { getTeamInfo } = useSuspenseGameTeamInfo(gameId);

  return useSuspenseInfiniteQuery({
    ...gameQueries.cheertalk({ gameId }),
    select: (data) => ({
      pages: data.pages
        .map((page) =>
          page.content.map((talk) => ({
            ...talk,
            ...getTeamInfo(talk.gameTeamId),
          })),
        )
        .reverse(),
      pageParams: [...data.pageParams].reverse(),
    }),
    staleTime: Number.POSITIVE_INFINITY,
  });
}
