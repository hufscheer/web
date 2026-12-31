import { useMutation, useQueryClient } from '@hcc/api-base';

import { fetcher } from '../fetcher';
import { queryKeys } from '../queryKey';

type Request = {
  gameId: number;
  lineupPlayerId: number;
};

export const patchLineupPlayerCaptainRevoke = ({ gameId, lineupPlayerId }: Request) => {
  return fetcher.patch<void>(`games/${gameId}/lineup-players/${lineupPlayerId}/captain/revoke`, {
    json: null,
  });
};

export const useUpdateGamesCaptainRevoke = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: patchLineupPlayerCaptainRevoke,
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: queryKeys.games.allLineup }),
        qc.invalidateQueries({ queryKey: queryKeys.games.allLineupPlaying }),
      ]);
    },
  });
};
