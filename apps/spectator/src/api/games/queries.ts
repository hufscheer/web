import { infiniteQueryOptions, queryOptions, skipToken } from '@tanstack/react-query';

import type { CheerTalkListResponse, CheerTalkPayload, CheerTalkType } from '../cheer-talks/types';
import type { TimelinePayload, TimelineResponseType } from './timeline-types';
import type {
  GameCheerPayload,
  GameCheerType,
  GameDetailPayload,
  GameLineupPayload,
  GameLineupType,
  GameListPayload,
  GameQuarterScoresType,
  GameType,
  GameVideoPayload,
  GameVideoType,
  GamesListPageResponse,
} from './types';

import { fetcher } from '../fetcher';

export const gameQueries = {
  list: (payload: GameListPayload) =>
    queryOptions({
      queryKey: ['games', 'list', payload],
      queryFn: () => fetcher.get<GamesListPageResponse>('games', { searchParams: payload }),
    }),
  detail: (payload: GameDetailPayload) =>
    queryOptions({
      queryKey: ['games', 'detail', payload],
      queryFn: () => fetcher.get<GameType>(`games/${payload.gameId}`),
    }),
  cheer: (payload: GameCheerPayload) =>
    queryOptions({
      queryKey: ['games', 'cheer', payload],
      queryFn: () => fetcher.get<GameCheerType[]>(`games/${payload.gameId}/cheer`),
    }),
  lineup: (payload: GameLineupPayload) =>
    queryOptions({
      queryKey: ['games', 'lineup', payload],
      queryFn: () => fetcher.get<GameLineupType[]>(`games/${payload.gameId}/lineup`),
    }),
  video: (payload: GameVideoPayload) =>
    queryOptions({
      queryKey: ['games', 'video', payload],
      queryFn: () => fetcher.get<GameVideoType>(`games/${payload.gameId}/video`),
    }),
  timeline: (payload: TimelinePayload) =>
    queryOptions({
      queryKey: ['games', 'timeline', payload],
      queryFn: () => fetcher.get<TimelineResponseType>(`games/${payload.gameId}/timeline`),
    }),
  cheertalk: (payload: CheerTalkPayload) =>
    infiniteQueryOptions({
      queryKey: ['games', 'cheertalk', payload],
      queryFn: ({ pageParam }) =>
        fetcher.get<CheerTalkListResponse>(`games/${payload.gameId}/cheer-talks`, {
          searchParams: { cursor: pageParam > 0 ? pageParam : '', size: 20 },
        }),
      initialPageParam: 0,
      getNextPageParam: (lastPage) => (lastPage.hasNext ? lastPage.nextCursor : null),
    }),
  /** 소켓으로 받은 응원톡. 요청하지 않고 `useGameCheerTalkSocket`이 채운다 */
  cheertalkLive: (payload: CheerTalkPayload) =>
    queryOptions<CheerTalkType[]>({
      queryKey: ['games', 'cheertalkLive', payload],
      queryFn: skipToken,
    }),
  quarterScores: (payload: GameDetailPayload) =>
    queryOptions({
      queryKey: ['games', 'quarterScores', payload],
      queryFn: () => fetcher.get<GameQuarterScoresType>(`games/${payload.gameId}/quarter-scores`),
    }),
};
