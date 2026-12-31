import { useMutation, useQueryClient } from '@hcc/api-base';

import type { ExecuteNLPayload, ExecuteNLResponse } from '../types';

import { fetcher } from '../fetcher';
import { queryKeys } from '../queryKey';

const postExecuteNL = (payload: ExecuteNLPayload) => {
  return fetcher.post<ExecuteNLResponse>('nl/execute', { json: payload });
};

export const useExecuteNL = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: postExecuteNL,
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: queryKeys.teams.all }),
        qc.invalidateQueries({ queryKey: queryKeys.players.all }),
        qc.invalidateQueries({ queryKey: queryKeys.leagues.all }),
      ]);
    },
  });
};
