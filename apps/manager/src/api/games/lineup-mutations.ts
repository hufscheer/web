import type { QueryClient } from '@tanstack/react-query';

import { mutationOptions } from '@tanstack/react-query';

import type { GameTeamLineupCreateRequest } from './types';

import { fetcher } from '../fetcher';
import { gameQueries } from './queries';

type LineupPlayerPayload = {
  gameId: number;
  lineupPlayerId: number;
};

const postLineupPlayer = ({ gameTeamId, ...request }: GameTeamLineupCreateRequest) =>
  // 서버가 새 lineupPlayerId 를 JSON 숫자로 돌려준다
  fetcher.post<number>(`game-teams/${gameTeamId}/lineup-players`, { json: request });

type DeleteLineupPlayerPayload = {
  gameTeamId: number;
  lineupPlayerId: number;
};

const deleteLineupPlayer = ({ gameTeamId, lineupPlayerId }: DeleteLineupPlayerPayload) =>
  fetcher.delete<void>(`game-teams/${gameTeamId}/lineup-players/${lineupPlayerId}`, { json: null });

const patchLineupPlayerToStarter = ({ gameId, lineupPlayerId }: LineupPlayerPayload) =>
  fetcher.patch<void>(`games/${gameId}/lineup-players/${lineupPlayerId}/starter`, { json: null });

const patchLineupPlayerToCandidate = ({ gameId, lineupPlayerId }: LineupPlayerPayload) =>
  fetcher.patch<void>(`games/${gameId}/lineup-players/${lineupPlayerId}/candidate`, { json: null });

const putLineupPlayerCaptainRegister = ({ gameId, lineupPlayerId }: LineupPlayerPayload) =>
  fetcher.put<void>(`games/${gameId}/lineup-players/${lineupPlayerId}/captain/register`, {
    json: null,
  });

const patchLineupPlayerCaptainRevoke = ({ gameId, lineupPlayerId }: LineupPlayerPayload) =>
  fetcher.patch<void>(`games/${gameId}/lineup-players/${lineupPlayerId}/captain/revoke`, {
    json: null,
  });

type UpdatePositionPayload = LineupPlayerPayload & { position: string | null };

const patchLineupPlayerPosition = ({ gameId, lineupPlayerId, position }: UpdatePositionPayload) =>
  fetcher.patch<void>(`games/${gameId}/lineup-players/${lineupPlayerId}/position`, {
    json: { position },
  });

/** 라인업과 출전 선수 응답에 같은 선수의 상태가 들어 있어 항상 함께 다시 받는다 */
const invalidateLineup = (client: QueryClient) =>
  Promise.all([
    client.invalidateQueries({ queryKey: gameQueries.allLineup }),
    client.invalidateQueries({ queryKey: gameQueries.allLineupPlaying }),
  ]);

export const lineupMutations = {
  createPlayer: () =>
    mutationOptions({
      mutationFn: postLineupPlayer,
      onSuccess: (_data, _payload, _onMutateResult, { client }) => invalidateLineup(client),
    }),
  deletePlayer: () =>
    mutationOptions({
      mutationFn: deleteLineupPlayer,
      onSuccess: (_data, _payload, _onMutateResult, { client }) => invalidateLineup(client),
    }),
  updateToStarter: () =>
    mutationOptions({
      mutationFn: patchLineupPlayerToStarter,
      onSuccess: (_data, _payload, _onMutateResult, { client }) => invalidateLineup(client),
    }),
  updateToCandidate: () =>
    mutationOptions({
      mutationFn: patchLineupPlayerToCandidate,
      onSuccess: (_data, _payload, _onMutateResult, { client }) => invalidateLineup(client),
    }),
  registerCaptain: () =>
    mutationOptions({
      mutationFn: putLineupPlayerCaptainRegister,
      onSuccess: (_data, _payload, _onMutateResult, { client }) => invalidateLineup(client),
    }),
  revokeCaptain: () =>
    mutationOptions({
      mutationFn: patchLineupPlayerCaptainRevoke,
      onSuccess: (_data, _payload, _onMutateResult, { client }) => invalidateLineup(client),
    }),
  updatePosition: () =>
    mutationOptions({
      mutationFn: patchLineupPlayerPosition,
      onSuccess: (_data, _payload, _onMutateResult, { client }) => invalidateLineup(client),
    }),
};
