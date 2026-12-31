import { useSuspenseInfiniteQuery } from '@hcc/api-base';

import { queryKeys } from '~/api';

import { useSuspenseGameTeamInfo } from './useGameTeamInfo';

export default function useCheerTalkById(gameId: number) {
  const { getTeamInfo } = useSuspenseGameTeamInfo(gameId);

  return useSuspenseInfiniteQuery({
    ...queryKeys.games.cheertalk({ gameId }),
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
