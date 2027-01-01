import { mutationOptions } from '@tanstack/react-query';

import type { GameTeamLineupCreateRequest } from './types';

import { fetcher } from '../fetcher';
import { invalidateOnce, runBatch } from '../invalidate-once';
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
const invalidateLineup = invalidateOnce(gameQueries.allLineup, [
  gameQueries.allLineup,
  gameQueries.allLineupPlaying,
]);

export const lineupMutations = {
  /** 라인업 저장 한 번에 보내는 요청들을 묶는다. 라인업은 모두 끝난 뒤 한 번만 다시 받는다 */
  batch: () => mutationOptions({ mutationFn: runBatch, ...invalidateLineup }),
  createPlayer: () => mutationOptions({ mutationFn: postLineupPlayer, ...invalidateLineup }),
  deletePlayer: () => mutationOptions({ mutationFn: deleteLineupPlayer, ...invalidateLineup }),
  updateToStarter: () =>
    mutationOptions({ mutationFn: patchLineupPlayerToStarter, ...invalidateLineup }),
  updateToCandidate: () =>
    mutationOptions({ mutationFn: patchLineupPlayerToCandidate, ...invalidateLineup }),
  registerCaptain: () =>
    mutationOptions({ mutationFn: putLineupPlayerCaptainRegister, ...invalidateLineup }),
  revokeCaptain: () =>
    mutationOptions({ mutationFn: patchLineupPlayerCaptainRevoke, ...invalidateLineup }),
  updatePosition: () =>
    mutationOptions({ mutationFn: patchLineupPlayerPosition, ...invalidateLineup }),
};
