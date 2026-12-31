import { mutationOptions } from '@tanstack/react-query';

import { fetcher } from '../fetcher';
import { gameQueries } from './queries';

type UpdateGameCheerPayload = {
  gameId: number;
  gameTeamId: number;
  cheerCount: number;
};

const postGameCheer = ({ gameId, ...request }: UpdateGameCheerPayload) => {
  return fetcher.post<void>(`games/${gameId}/cheer`, { json: request });
};

export const gameMutations = {
  cheer: () =>
    mutationOptions({
      mutationFn: postGameCheer,
      onSuccess: (_data, { gameId }, _onMutateResult, { client }) =>
        client.invalidateQueries({ queryKey: gameQueries.cheer({ gameId }).queryKey }),
    }),
};
