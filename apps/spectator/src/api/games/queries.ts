import { getQueryClient } from '@hcc/api-base';
import { infiniteQueryOptions, queryOptions, useSuspenseQuery } from '@tanstack/react-query';

import type { CheerTalkListResponse, CheerTalkPayload } from '../cheer-talks/types';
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
  quarterScores: (payload: GameDetailPayload) =>
    queryOptions({
      queryKey: ['games', 'quarterScores', payload],
      queryFn: () => fetcher.get<GameQuarterScoresType>(`games/${payload.gameId}/quarter-scores`),
    }),
};

export const useSuspenseGame = (payload: GameDetailPayload) =>
  useSuspenseQuery(gameQueries.detail(payload));

export const fetchGame = (payload: GameDetailPayload) =>
  getQueryClient().query(gameQueries.detail(payload));

export const useSuspenseGameCheer = (payload: GameCheerPayload) =>
  useSuspenseQuery(gameQueries.cheer(payload));

export const useSuspenseGameLineup = (payload: GameLineupPayload) =>
  useSuspenseQuery(gameQueries.lineup(payload));

export const useSuspenseGameQuarterScores = (payload: GameLineupPayload) =>
  useSuspenseQuery(gameQueries.quarterScores(payload));

export const useSuspenseGameTimeline = (payload: TimelinePayload) =>
  useSuspenseQuery(gameQueries.timeline(payload));

export const useSuspenseGameVideo = (payload: GameVideoPayload) =>
  useSuspenseQuery(gameQueries.video(payload));

export const useSuspenseGames = (payload: GameListPayload) =>
  useSuspenseQuery(gameQueries.list(payload));
