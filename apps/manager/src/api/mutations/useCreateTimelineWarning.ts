import { useMutation, useQueryClient } from '@hcc/api-base';

import type { WarningType } from '../types';

import { fetcher } from '../fetcher';
import { queryKeys } from '../queryKey';

export const postTimelineWarning = ({ gameId, ...request }: WarningType) => {
  return fetcher.post<void>(`games/${gameId}/timelines/warning-card`, {
    json: request,
  });
};

export const useCreateTimelineWarning = ({ gameId }: { gameId: number }) => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: postTimelineWarning,
    onSuccess: async () => {
      await qc.invalidateQueries({
        queryKey: queryKeys.games.timeline({ gameId }).queryKey,
        refetchType: 'all',
      });
    },
  });
};
