import { useMutation, useQueryClient } from '@hcc/api-base';

import { fetcher } from '../fetcher';
import { queryKeys } from '../queryKey';

type Request = {
  gameId: number;
};

export const patchLineupPlayerToStarter = ({
  gameId,
  lineupPlayerId,
}: Request & { lineupPlayerId: number }) => {
  return fetcher.patch<void>(`games/${gameId}/lineup-players/${lineupPlayerId}/starter`, {
    json: null,
  });
};

export const useUpdateGamesStarter = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: patchLineupPlayerToStarter,
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: queryKeys.games.allLineup }),
        qc.invalidateQueries({ queryKey: queryKeys.games.allLineupPlaying }),
      ]);
    },
  });
};
