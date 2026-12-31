import {
  type InfiniteData,
  infiniteQueryOptions,
  queryOptions,
  useQuery,
  useSuspenseInfiniteQuery,
  useSuspenseQuery,
} from '@tanstack/react-query';

import type {
  PlayerDetailPayload,
  PlayerListPayload,
  PlayerListResponse,
  PlayerSearchPayload,
  PlayerType,
} from './types';

import { fetcher } from '../fetcher';
import { nextCursorOf, toCursor } from '../pagination';

const flattenPlayers = (data: InfiniteData<PlayerListResponse>) =>
  data.pages.flatMap((page) => page.content);

export const playerQueries = {
  all: ['players'] as const,
  detail: (payload: PlayerDetailPayload) =>
    queryOptions({
      queryKey: ['players', 'detail', payload],
      queryFn: () => fetcher.get<PlayerType>(`players/${payload.id}`),
    }),
  infinite: ({ name, studentNumber, size }: PlayerListPayload) =>
    infiniteQueryOptions({
      queryKey: ['players', 'infinite', name, studentNumber, size],
      queryFn: ({ pageParam }) =>
        fetcher.get<PlayerListResponse>('players', {
          searchParams: { cursor: toCursor(pageParam), size, name, studentNumber },
        }),
      initialPageParam: 0,
      getNextPageParam: nextCursorOf,
      select: flattenPlayers,
    }),
  search: (payload: PlayerSearchPayload) =>
    queryOptions({
      queryKey: ['players', 'search', payload],
      queryFn: () => fetcher.get<PlayerListResponse>('players', { searchParams: payload }),
    }),
};

export const useSuspensePlayer = (payload: PlayerDetailPayload) =>
  useSuspenseQuery(playerQueries.detail(payload));

export const usePlayerSearch = (payload: PlayerSearchPayload, { enabled }: { enabled: boolean }) =>
  useQuery({ ...playerQueries.search(payload), enabled });

export const useSuspensePlayerSearch = (payload: PlayerSearchPayload) =>
  useSuspenseQuery(playerQueries.search(payload));

export const useSuspenseInfinitePlayers = (payload: PlayerListPayload) =>
  useSuspenseInfiniteQuery(playerQueries.infinite(payload));
