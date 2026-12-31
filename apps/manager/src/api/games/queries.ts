import {
  queryOptions,
  useQuery,
  useSuspenseInfiniteQuery,
  useSuspenseQuery,
} from '@tanstack/react-query';

import type { GameCheerTalkPayload } from '../cheer-talks/types';
import type {
  ProgressAvailableActionsResponse,
  TimelinePayload,
  TimelineResponseType,
} from './timeline-types';
import type {
  GameDetailPayload,
  GameDetailType,
  GameLineupPayload,
  GameLineupPlayingType,
  GameLineupType,
  GameListPayload,
  GamesListPageResponse,
  QuarterScoreType,
} from './types';

import { cheerTalkPages } from '../cheer-talks/pages';
import { fetcher } from '../fetcher';

const MAX_GAME_PAGES = 20;

const fetchAllGames = async (payload: Omit<GameListPayload, 'cursor'>) => {
  const content: GamesListPageResponse['content'] = [];
  let cursor: number | null = null;

  for (let page = 0; page < MAX_GAME_PAGES; page += 1) {
    const response: GamesListPageResponse = await fetcher.get<GamesListPageResponse>('games', {
      searchParams: cursor === null ? payload : { ...payload, cursor },
    });
    content.push(...response.content);
    if (!response.hasNext || response.nextCursor === null) break;
    cursor = response.nextCursor;
  }

  return { content, nextCursor: null, hasNext: false } satisfies GamesListPageResponse;
};

export const gameQueries = {
  all: ['games'] as const,
  list: (payload: GameListPayload) =>
    queryOptions({
      queryKey: ['games', 'list', payload],
      queryFn: () => fetcher.get<GamesListPageResponse>('games', { searchParams: payload }),
    }),
  /** 커서를 끝까지 따라가 모든 페이지를 모은다. 학교 전체 목록을 걸러 쓸 때 잘리지 않게 한다 */
  listAll: (payload: Omit<GameListPayload, 'cursor'>) =>
    queryOptions({
      queryKey: ['games', 'listAll', payload],
      queryFn: () => fetchAllGames(payload),
    }),
  timeline: (payload: TimelinePayload) =>
    queryOptions({
      queryKey: ['games', 'timeline', payload],
      queryFn: () => fetcher.get<TimelineResponseType>(`games/${payload.gameId}/timeline`),
    }),
  detail: (payload: GameDetailPayload) =>
    queryOptions({
      queryKey: ['games', 'detail', payload],
      queryFn: () => fetcher.get<GameDetailType>(`games/${payload.gameId}`),
    }),
  allLineup: ['games', 'lineup'] as const,
  lineup: (payload: GameLineupPayload) =>
    queryOptions({
      queryKey: ['games', 'lineup', payload],
      queryFn: () => fetcher.get<GameLineupType[]>(`games/${payload.gameId}/lineup`),
    }),
  allLineupPlaying: ['games', 'lineupPlaying'] as const,
  lineupPlaying: (payload: GameLineupPayload) =>
    queryOptions({
      queryKey: ['games', 'lineupPlaying', payload],
      queryFn: () => fetcher.get<GameLineupPlayingType[]>(`games/${payload.gameId}/lineup/playing`),
    }),
  quarterScores: (payload: TimelinePayload) =>
    queryOptions({
      queryKey: ['games', 'quarterScores', payload],
      queryFn: () => fetcher.get<QuarterScoreType[]>(`games/${payload.gameId}/quarter-scores`),
    }),
  progressAvailable: (payload: TimelinePayload) =>
    queryOptions({
      queryKey: ['games', 'progressAvailable', payload],
      queryFn: () =>
        fetcher.get<ProgressAvailableActionsResponse>(`games/${payload.gameId}/available-progress`),
    }),
  /** 전체·신고·차단 목록의 상위 key */
  allCheerTalks: [
    ['games', 'cheerTalksInfinite'],
    ['games', 'cheerTalksReportedInfinite'],
    ['games', 'cheerTalksBlockedInfinite'],
  ] as const,
  cheerTalksInfinite: ({ gameId, size }: GameCheerTalkPayload) =>
    cheerTalkPages(
      ['games', 'cheerTalksInfinite', { gameId, size }],
      `games/${gameId}/cheer-talks`,
      size,
    ),
  cheerTalksReportedInfinite: ({ gameId, size }: GameCheerTalkPayload) =>
    cheerTalkPages(
      ['games', 'cheerTalksReportedInfinite', { gameId, size }],
      `games/${gameId}/cheer-talks/reported`,
      size,
    ),
  cheerTalksBlockedInfinite: ({ gameId, size }: GameCheerTalkPayload) =>
    cheerTalkPages(
      ['games', 'cheerTalksBlockedInfinite', { gameId, size }],
      `games/${gameId}/cheer-talks/blocked`,
      size,
    ),
};

export const useAllGames = (payload: Omit<GameListPayload, 'cursor'>) =>
  useQuery(gameQueries.listAll(payload));

export const useSuspenseGame = (payload: GameDetailPayload) =>
  useSuspenseQuery(gameQueries.detail(payload));

export const useSuspenseGameLineup = (payload: GameLineupPayload) =>
  useSuspenseQuery(gameQueries.lineup(payload));

export const useSuspenseGameLineupPlaying = (payload: GameLineupPayload) =>
  useSuspenseQuery(gameQueries.lineupPlaying(payload));

export const useSuspenseGameTimeline = (payload: TimelinePayload) =>
  useSuspenseQuery(gameQueries.timeline(payload));

export const useSuspenseGameTimelineProgressAvailable = (payload: TimelinePayload) =>
  useSuspenseQuery(gameQueries.progressAvailable(payload));

export const useSuspenseGames = (payload: GameListPayload) =>
  useSuspenseQuery(gameQueries.list(payload));

export const useSuspenseInfiniteGamesCheerTalkBlock = (payload: GameCheerTalkPayload) =>
  useSuspenseInfiniteQuery(gameQueries.cheerTalksBlockedInfinite(payload));

export const useSuspenseInfiniteGamesCheerTalkReport = (payload: GameCheerTalkPayload) =>
  useSuspenseInfiniteQuery(gameQueries.cheerTalksReportedInfinite(payload));

export const useSuspenseInfiniteGamesCheerTalks = (payload: GameCheerTalkPayload) =>
  useSuspenseInfiniteQuery(gameQueries.cheerTalksInfinite(payload));
