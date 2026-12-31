import { useMutation, useQueryClient } from '@tanstack/react-query';

import { fetcher } from '../fetcher';
import { gameQueries } from '../games/queries';
import { leagueQueries } from '../leagues/queries';
import { cheerTalkQueries } from './queries';

type ModerateCheerTalkPayload = {
  leagueId: number;
  cheerTalkId: number;
  /** 경기 화면에서 처리했을 때만 넘긴다. 경기별 목록도 함께 다시 받는다 */
  gameId?: number;
};

const useModerateCheerTalk = (action: 'block' | 'unblock') => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: ({ leagueId, cheerTalkId }: ModerateCheerTalkPayload) =>
      fetcher.patch<void>(`cheer-talks/${leagueId}/${cheerTalkId}/${action}`),
    onSuccess: async (_data, { gameId }) => {
      const staleKeys = [
        cheerTalkQueries.all,
        ...leagueQueries.allCheerTalks,
        ...(gameId ? gameQueries.allCheerTalks : []),
      ];
      await Promise.all(staleKeys.map((queryKey) => qc.invalidateQueries({ queryKey })));
    },
  });
};

export const useUpdateCheerTalkBlock = () => useModerateCheerTalk('block');

export const useUpdateCheerTalkUnblock = () => useModerateCheerTalk('unblock');
