import { useMutation, useQueryClient } from '@tanstack/react-query';

import { fetcher } from '../fetcher';
import { handleHTTPError } from '../http-error';
import { gameQueries } from './queries';

type UpdateGameCheerPayload = {
  gameId: number;
  gameTeamId: number;
  cheerCount: number;
};

const postGameCheer = ({ gameId, ...request }: UpdateGameCheerPayload) => {
  return fetcher.post<void>(`games/${gameId}/cheer`, { json: request });
};

export const useUpdateGameCheer = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: postGameCheer,
    onSuccess: async (_, { gameId }) =>
      await qc.invalidateQueries({ queryKey: gameQueries.cheer({ gameId }).queryKey }),
    onError: (error) =>
      handleHTTPError(error, (status) => {
        let msg = '응원에 실패했어요. 다시 시도해 주세요';

        if (status === 400) msg = '잘못된 응원 요청이에요';
        if (status === 429) msg = '메시지를 너무 많이 보내고 있어요. 잠시 후 다시 시도해 주세요.';

        return msg;
      }),
  });
};
