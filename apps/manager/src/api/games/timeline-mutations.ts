import type { QueryClient } from '@tanstack/react-query';

import { mutationOptions } from '@tanstack/react-query';

import type {
  FoulType,
  PkType,
  ProgressStateType,
  ReplacementType,
  ScoreType,
  WarningType,
} from './timeline-types';

import { fetcher } from '../fetcher';
import { gameQueries } from './queries';

type GamePayload = { gameId: number };

const postTimelineScore = ({ gameId, ...request }: ScoreType) =>
  fetcher.post<void>(`games/${gameId}/timelines/score`, { json: request });

const postTimelinePK = ({ gameId, ...request }: PkType) =>
  fetcher.post<void>(`games/${gameId}/timelines/pk`, { json: request });

const postTimelineProgress = ({ gameId, ...request }: ProgressStateType) =>
  fetcher.post<void>(`games/${gameId}/timelines/progress`, { json: request });

const postTimelineReplacement = ({ gameId, ...request }: ReplacementType) =>
  fetcher.post<void>(`games/${gameId}/timelines/replacement`, { json: request });

const postTimelineFoul = ({ gameId, ...request }: FoulType) =>
  fetcher.post<void>(`games/${gameId}/timelines/foul`, { json: request });

const postTimelineWarning = ({ gameId, ...request }: WarningType) =>
  fetcher.post<void>(`games/${gameId}/timelines/warning-card`, { json: request });

type DeleteTimelinePayload = GamePayload & { timelineId: number };

export const deleteTimeline = ({ gameId, timelineId }: DeleteTimelinePayload) =>
  fetcher.delete<void>(`games/${gameId}/timelines/${timelineId}`, { json: null });

type GameQueryName = 'timeline' | 'detail' | 'progressAvailable' | 'lineup' | 'lineupPlaying';

/** 기록을 바꾼 화면에 없는 쿼리도 바로 다시 받는다. 다른 화면으로 옮겼을 때 이전 기록이 보이지 않게 한다 */
const invalidateGame = (client: QueryClient, gameId: number, names: GameQueryName[]) =>
  Promise.all(
    names.map((name) =>
      client.invalidateQueries({
        queryKey: gameQueries[name]({ gameId }).queryKey,
        refetchType: 'all',
      }),
    ),
  );

export const timelineMutations = {
  createScore: () =>
    mutationOptions({
      mutationFn: postTimelineScore,
      onSuccess: (_data, { gameId }, _onMutateResult, { client }) =>
        invalidateGame(client, gameId, ['timeline', 'detail']),
    }),
  createPK: () =>
    mutationOptions({
      mutationFn: postTimelinePK,
      onSuccess: (_data, { gameId }, _onMutateResult, { client }) =>
        invalidateGame(client, gameId, ['timeline', 'detail']),
    }),
  createProgress: () =>
    mutationOptions({
      mutationFn: postTimelineProgress,
      onSuccess: (_data, { gameId }, _onMutateResult, { client }) =>
        invalidateGame(client, gameId, ['timeline', 'progressAvailable', 'detail']),
    }),
  createReplacement: () =>
    mutationOptions({
      mutationFn: postTimelineReplacement,
      onSuccess: (_data, { gameId }, _onMutateResult, { client }) =>
        invalidateGame(client, gameId, ['timeline', 'lineup', 'lineupPlaying']),
    }),
  createFoul: () =>
    mutationOptions({
      mutationFn: postTimelineFoul,
      onSuccess: (_data, { gameId }, _onMutateResult, { client }) =>
        invalidateGame(client, gameId, ['timeline']),
    }),
  createWarning: () =>
    mutationOptions({
      mutationFn: postTimelineWarning,
      onSuccess: (_data, { gameId }, _onMutateResult, { client }) =>
        invalidateGame(client, gameId, ['timeline']),
    }),
  delete: () =>
    mutationOptions({
      mutationFn: deleteTimeline,
      onSuccess: (_data, { gameId }, _onMutateResult, { client }) =>
        invalidateGame(client, gameId, [
          'timeline',
          'progressAvailable',
          'lineup',
          'lineupPlaying',
          'detail',
        ]),
    }),
};
