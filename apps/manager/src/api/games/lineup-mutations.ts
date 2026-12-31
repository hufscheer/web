import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { GameTeamLineupCreateRequest } from './types';

import { fetcher } from '../fetcher';
import { gameQueries } from './queries';

type LineupPlayerPayload = {
  gameId: number;
  lineupPlayerId: number;
};

/** 라인업과 출전 선수 응답에 같은 선수의 상태가 들어 있어 항상 함께 다시 받는다 */
const useLineupMutation = <TPayload, TData>(mutationFn: (payload: TPayload) => Promise<TData>) => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn,
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: gameQueries.allLineup }),
        qc.invalidateQueries({ queryKey: gameQueries.allLineupPlaying }),
      ]);
    },
  });
};

const postLineupPlayer = ({ gameTeamId, ...request }: GameTeamLineupCreateRequest) =>
  // 서버가 새 lineupPlayerId 를 JSON 숫자로 돌려준다
  fetcher.post<number>(`game-teams/${gameTeamId}/lineup-players`, { json: request });

export const useCreateGameTeamsLineup = () => useLineupMutation(postLineupPlayer);

type DeleteLineupPlayerPayload = {
  gameTeamId: number;
  lineupPlayerId: number;
};

const deleteLineupPlayer = ({ gameTeamId, lineupPlayerId }: DeleteLineupPlayerPayload) =>
  fetcher.delete<void>(`game-teams/${gameTeamId}/lineup-players/${lineupPlayerId}`, { json: null });

export const useDeleteGameTeamsLineup = () => useLineupMutation(deleteLineupPlayer);

const patchLineupPlayerToStarter = ({ gameId, lineupPlayerId }: LineupPlayerPayload) =>
  fetcher.patch<void>(`games/${gameId}/lineup-players/${lineupPlayerId}/starter`, { json: null });

export const useUpdateGamesStarter = () => useLineupMutation(patchLineupPlayerToStarter);

const patchLineupPlayerToCandidate = ({ gameId, lineupPlayerId }: LineupPlayerPayload) =>
  fetcher.patch<void>(`games/${gameId}/lineup-players/${lineupPlayerId}/candidate`, { json: null });

export const useUpdateGamesCandidate = () => useLineupMutation(patchLineupPlayerToCandidate);

const putLineupPlayerCaptainRegister = ({ gameId, lineupPlayerId }: LineupPlayerPayload) =>
  fetcher.put<void>(`games/${gameId}/lineup-players/${lineupPlayerId}/captain/register`, {
    json: null,
  });

export const useUpdateGamesCaptainRegister = () =>
  useLineupMutation(putLineupPlayerCaptainRegister);

const patchLineupPlayerCaptainRevoke = ({ gameId, lineupPlayerId }: LineupPlayerPayload) =>
  fetcher.patch<void>(`games/${gameId}/lineup-players/${lineupPlayerId}/captain/revoke`, {
    json: null,
  });

export const useUpdateGamesCaptainRevoke = () => useLineupMutation(patchLineupPlayerCaptainRevoke);

type UpdatePositionPayload = LineupPlayerPayload & { position: string | null };

const patchLineupPlayerPosition = ({ gameId, lineupPlayerId, position }: UpdatePositionPayload) =>
  fetcher.patch<void>(`games/${gameId}/lineup-players/${lineupPlayerId}/position`, {
    json: { position },
  });

export const useUpdateGamesPosition = () => useLineupMutation(patchLineupPlayerPosition);
