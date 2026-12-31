import { useMutation, useQueryClient } from '@hcc/api-base';

import { fetcher } from '../fetcher';
import { queryKeys } from '../queryKey';

type Request = {
  leagueId: number;
  cheerTalkId: number;
  gameId?: number;
};

const patchCheerTalkUnblock = ({ leagueId, cheerTalkId }: Request) => {
  return fetcher.patch<void>(`cheer-talks/${leagueId}/${cheerTalkId}/unblock`);
};

export const useUpdateCheerTalkUnblock = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: patchCheerTalkUnblock,
    onSuccess: async (_data, { gameId }) => {
      const keys = [
        queryKeys.cheertalks.all,
        ...queryKeys.leagues.allCheerTalks,
        ...(gameId ? queryKeys.games.allCheerTalks : []),
      ];
      await Promise.all(keys.map((queryKey) => qc.invalidateQueries({ queryKey })));
    },
  });
};
