import type { QueryKey } from '@tanstack/react-query';

import { useMutation, useQueryClient } from '@tanstack/react-query';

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

/** 기록을 바꾼 화면에 없는 쿼리도 바로 다시 받는다. 다른 화면으로 옮겼을 때 이전 기록이 보이지 않게 한다 */
const useTimelineMutation = <TPayload>(
  mutationFn: (payload: TPayload) => Promise<void>,
  staleKeys: QueryKey[],
) => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn,
    onSuccess: async () => {
      await Promise.all(
        staleKeys.map((queryKey) => qc.invalidateQueries({ queryKey, refetchType: 'all' })),
      );
    },
  });
};

const postTimelineScore = ({ gameId, ...request }: ScoreType) =>
  fetcher.post<void>(`games/${gameId}/timelines/score`, { json: request });

export const useCreateTimelineScore = ({ gameId }: GamePayload) =>
  useTimelineMutation(postTimelineScore, [
    gameQueries.timeline({ gameId }).queryKey,
    gameQueries.detail({ gameId }).queryKey,
  ]);

const postTimelinePK = ({ gameId, ...request }: PkType) =>
  fetcher.post<void>(`games/${gameId}/timelines/pk`, { json: request });

export const useCreateTimelinePK = ({ gameId }: GamePayload) =>
  useTimelineMutation(postTimelinePK, [
    gameQueries.timeline({ gameId }).queryKey,
    gameQueries.detail({ gameId }).queryKey,
  ]);

const postTimelineProgress = ({ gameId, ...request }: ProgressStateType) =>
  fetcher.post<void>(`games/${gameId}/timelines/progress`, { json: request });

export const useCreateTimelineProgress = ({ gameId }: GamePayload) =>
  useTimelineMutation(postTimelineProgress, [
    gameQueries.timeline({ gameId }).queryKey,
    gameQueries.progressAvailable({ gameId }).queryKey,
    gameQueries.detail({ gameId }).queryKey,
  ]);

const postTimelineReplacement = ({ gameId, ...request }: ReplacementType) =>
  fetcher.post<void>(`games/${gameId}/timelines/replacement`, { json: request });

export const useCreateTimelineReplacement = ({ gameId }: GamePayload) =>
  useTimelineMutation(postTimelineReplacement, [
    gameQueries.timeline({ gameId }).queryKey,
    gameQueries.lineup({ gameId }).queryKey,
    gameQueries.lineupPlaying({ gameId }).queryKey,
  ]);

const postTimelineFoul = ({ gameId, ...request }: FoulType) =>
  fetcher.post<void>(`games/${gameId}/timelines/foul`, { json: request });

export const useCreateTimelineFoul = ({ gameId }: GamePayload) =>
  useTimelineMutation(postTimelineFoul, [gameQueries.timeline({ gameId }).queryKey]);

const postTimelineWarning = ({ gameId, ...request }: WarningType) =>
  fetcher.post<void>(`games/${gameId}/timelines/warning-card`, { json: request });

export const useCreateTimelineWarning = ({ gameId }: GamePayload) =>
  useTimelineMutation(postTimelineWarning, [gameQueries.timeline({ gameId }).queryKey]);

type DeleteTimelinePayload = GamePayload & { timelineId: number };

export const deleteTimeline = ({ gameId, timelineId }: DeleteTimelinePayload) =>
  fetcher.delete<void>(`games/${gameId}/timelines/${timelineId}`, { json: null });

export const useDeleteTimeline = ({ gameId }: GamePayload) =>
  useTimelineMutation(deleteTimeline, [
    gameQueries.timeline({ gameId }).queryKey,
    gameQueries.progressAvailable({ gameId }).queryKey,
    gameQueries.lineup({ gameId }).queryKey,
    gameQueries.lineupPlaying({ gameId }).queryKey,
    gameQueries.detail({ gameId }).queryKey,
  ]);
