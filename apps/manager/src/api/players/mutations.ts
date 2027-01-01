import { mutationOptions } from '@tanstack/react-query';

import type { PlayerType } from './types';

import { fetcher } from '../fetcher';
import { playerQueries } from './queries';

export type PlayerFormType = Pick<PlayerType, 'name' | 'studentNumber'>;

export const postPlayers = (request: PlayerFormType) => {
  return fetcher.post<void>('players', { json: request });
};

type DeletePlayersPayload = {
  id: number;
};

const deletePlayers = ({ id }: DeletePlayersPayload) => {
  return fetcher.delete<void>(`players/${id}`, { json: null });
};

type UpdatePlayersPayload = {
  id: number;
} & PlayerFormType;

const patchPlayers = ({ id, ...request }: UpdatePlayersPayload) => {
  return fetcher.patch<void>(`players/${id}`, { json: request });
};

export const playerMutations = {
  create: () =>
    mutationOptions({
      mutationFn: postPlayers,
      onSuccess: (_data, _payload, _onMutateResult, { client }) =>
        client.invalidateQueries({ queryKey: playerQueries.all }),
    }),
  update: () =>
    mutationOptions({
      mutationFn: patchPlayers,
      onSuccess: (_data, _payload, _onMutateResult, { client }) =>
        client.invalidateQueries({ queryKey: playerQueries.all }),
    }),
  delete: () =>
    mutationOptions({
      mutationFn: deletePlayers,
      onSuccess: (_data, _payload, _onMutateResult, { client }) =>
        client.invalidateQueries({ queryKey: playerQueries.all }),
    }),
};
