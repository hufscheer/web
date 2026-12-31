import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { PlayerType } from './types';

import { fetcher } from '../fetcher';
import { playerQueries } from './queries';

export type PlayerFormType = Pick<PlayerType, 'name' | 'studentNumber'>;

export const postPlayers = (request: PlayerFormType) => {
  return fetcher.post<void>('players', { json: request });
};

export const useCreatePlayers = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: postPlayers,
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: playerQueries.all });
    },
  });
};

type DeletePlayersPayload = {
  id: number;
};

const deletePlayers = ({ id }: DeletePlayersPayload) => {
  return fetcher.delete<void>(`players/${id}`, { json: null });
};

export const useDeletePlayers = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: deletePlayers,
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: playerQueries.all });
    },
  });
};

type UpdatePlayersPayload = {
  id: number;
} & PlayerFormType;

const patchPlayers = ({ id, ...request }: UpdatePlayersPayload) => {
  return fetcher.patch<void>(`players/${id}`, { json: request });
};

export const useUpdatePlayers = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: patchPlayers,
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: playerQueries.all });
    },
  });
};
