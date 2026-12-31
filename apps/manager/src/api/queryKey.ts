import type { InfiniteData, QueryKey } from '@hcc/api-base';

import { HTTPError, infiniteQueryOptions, queryOptions } from '@hcc/api-base';

import type {
  BracketType,
  CheerTalkListResponse,
  CheerTalkPayload,
  GameCheerTalkPayload,
  GameDetailPayload,
  GameDetailType,
  LeagueCheerTalkPayload,
  GameLineupPayload,
  GameLineupPlayingType,
  GameLineupType,
  GameListPayload,
  GamesListPageResponse,
  LeagueDetailPayload,
  LeagueCheerCountType,
  LeagueDetailType,
  LeagueStatisticsType,
  LeagueTeamsPayload,
  LeagueTeamsPlayersPayload,
  LeagueTeamsPlayerType,
  LeagueTeamType,
  LeagueTopScorerType,
  LeagueType,
  MemberInfoType,
  PlayerDetailPayload,
  PlayerListPayload,
  PlayerListResponse,
  PlayerSearchPayload,
  PlayerType,
  ProgressAvailableActionsResponse,
  QuarterScoreType,
  TeamDetailType,
  TeamType,
  TeamUnitType,
  TimelinePayload,
  TimelineResponseType,
} from './types';

import { fetcher } from './fetcher';

const nullIfNotFound = async <T>(request: Promise<T>) => {
  try {
    return await request;
  } catch (error) {
    if (error instanceof HTTPError && error.response.status === 404) return null;
    throw error;
  }
};

type CheerTalkSizePayload = Pick<CheerTalkPayload, 'size'>;

/** 서버는 첫 페이지를 빈 커서로 받는다 */
const toCursor = (pageParam: number) => (pageParam > 0 ? pageParam : '');

const nextCursorOf = (lastPage: { hasNext: boolean; nextCursor: number | null }) =>
  lastPage.hasNext ? lastPage.nextCursor : null;

const flattenPlayers = (data: InfiniteData<PlayerListResponse>) =>
  data.pages.flatMap((page) => page.content);

/** 페이지가 겹쳐도 같은 응원톡은 한 번만 보여준다 */
const uniqueCheerTalks = (data: InfiniteData<CheerTalkListResponse>) => [
  ...new Map(
    data.pages.flatMap((page) => page.content).map((talk) => [talk.cheerTalkId, talk]),
  ).values(),
];

const cheerTalkPages = <TQueryKey extends QueryKey>(
  queryKey: TQueryKey,
  pathname: string,
  size: number,
) =>
  infiniteQueryOptions({
    queryKey,
    queryFn: ({ pageParam }) =>
      fetcher.get<CheerTalkListResponse>(pathname, {
        searchParams: { cursor: toCursor(pageParam), size },
      }),
    initialPageParam: 0,
    getNextPageParam: nextCursorOf,
    select: uniqueCheerTalks,
  });

const leagueQueryKeys = {
  all: ['leagues'] as const,
  home: queryOptions({
    queryKey: ['leagues', 'home'],
    queryFn: () => fetcher.get<LeagueType[]>('leagues/manager'),
  }),
  league: queryOptions({
    queryKey: ['leagues', 'league'],
    queryFn: () => fetcher.get<LeagueDetailType[]>('leagues/manager/manage'),
  }),
  detail: (payload: LeagueDetailPayload) =>
    queryOptions({
      queryKey: ['leagues', 'detail', payload],
      queryFn: () => fetcher.get<LeagueDetailType>(`leagues/${payload.leagueId}`),
    }),
  bracket: (payload: LeagueDetailPayload) =>
    queryOptions({
      queryKey: ['leagues', 'bracket', payload],
      queryFn: () =>
        nullIfNotFound(fetcher.get<BracketType>(`leagues/${payload.leagueId}/bracket`)),
    }),
  statistics: (payload: LeagueDetailPayload) =>
    queryOptions({
      queryKey: ['leagues', 'statistics', payload],
      queryFn: () =>
        nullIfNotFound(fetcher.get<LeagueStatisticsType>(`leagues/${payload.leagueId}/statistics`)),
    }),
  topScorers: (payload: LeagueDetailPayload) =>
    queryOptions({
      queryKey: ['leagues', 'topScorers', payload],
      queryFn: () => fetcher.get<LeagueTopScorerType[]>(`leagues/${payload.leagueId}/top-scorers`),
    }),
  cheerCount: (payload: LeagueDetailPayload) =>
    queryOptions({
      queryKey: ['leagues', 'cheerCount', payload],
      queryFn: () => fetcher.get<LeagueCheerCountType>(`leagues/${payload.leagueId}/cheer-count`),
    }),
  teams: (payload: LeagueTeamsPayload) =>
    queryOptions({
      queryKey: ['leagues', 'teams', payload],
      queryFn: () =>
        fetcher.get<LeagueTeamType[]>(`leagues/${payload.leagueId}/teams`, {
          searchParams: {
            round: payload.round,
            third_place_match: payload.thirdPlaceMatch,
          },
        }),
    }),
  teamsPlayers: (payload: LeagueTeamsPlayersPayload) =>
    queryOptions({
      queryKey: ['leagues', 'teamsPlayers', payload],
      queryFn: () =>
        fetcher.get<LeagueTeamsPlayerType[]>(`leagues/teams/${payload.leagueTeamId}/players`),
    }),
  /** 전체·신고·차단 목록의 상위 key */
  allCheerTalks: [
    ['leagues', 'cheerTalksInfinite'],
    ['leagues', 'cheerTalksReportedInfinite'],
    ['leagues', 'cheerTalksBlockedInfinite'],
  ] as const,
  cheerTalksInfinite: ({ leagueId, size }: LeagueCheerTalkPayload) =>
    cheerTalkPages(
      ['leagues', 'cheerTalksInfinite', { leagueId, size }],
      `leagues/${leagueId}/cheer-talks`,
      size,
    ),
  cheerTalksReportedInfinite: ({ leagueId, size }: LeagueCheerTalkPayload) =>
    cheerTalkPages(
      ['leagues', 'cheerTalksReportedInfinite', { leagueId, size }],
      `leagues/${leagueId}/cheer-talks/reported`,
      size,
    ),
  cheerTalksBlockedInfinite: ({ leagueId, size }: LeagueCheerTalkPayload) =>
    cheerTalkPages(
      ['leagues', 'cheerTalksBlockedInfinite', { leagueId, size }],
      `leagues/${leagueId}/cheer-talks/blocked`,
      size,
    ),
};

const playerQueryKeys = {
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

const teamQueryKeys = {
  all: ['teams'] as const,
  detail: (payload: { id: number }) =>
    queryOptions({
      queryKey: ['teams', 'detail', payload],
      queryFn: () => fetcher.get<TeamDetailType>(`teams/${payload.id}`),
    }),
  teamplayers: (payload: { id: number }) =>
    queryOptions({
      queryKey: ['teams', 'teamplayers', payload],
      queryFn: () => fetcher.get<PlayerType[]>(`teams/${payload.id}/players`),
    }),
  manager: queryOptions({
    queryKey: ['teams', 'manager'],
    queryFn: () => fetcher.get<TeamType[]>('manager/teams'),
  }),
  units: (payload: { sportType: string }) =>
    queryOptions({
      queryKey: ['teams', 'units', payload],
      queryFn: () => fetcher.get<TeamUnitType[]>('manager/teams/units', { searchParams: payload }),
    }),
  managerList: (payload: { units: string[]; sportType: string }) =>
    queryOptions({
      queryKey: ['teams', 'managerList', payload],
      queryFn: () => {
        const params = new URLSearchParams({ sportType: payload.sportType });
        payload.units.forEach((unit) => params.append('units', unit));
        return fetcher.get<TeamType[]>('manager/teams', { searchParams: params });
      },
    }),
};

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

const gameQueryKeys = {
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

const cheerTalkQueryKeys = {
  all: ['cheertalks'] as const,
  reported: (payload: CheerTalkPayload) =>
    queryOptions({
      queryKey: ['cheertalks', 'reported', payload],
      queryFn: () =>
        fetcher.get<CheerTalkListResponse>('cheer-talks/reported', {
          searchParams: { cursor: payload.cursor || '', size: payload.size },
        }),
    }),
  listInfinite: ({ size }: CheerTalkSizePayload) =>
    cheerTalkPages(['cheertalks', 'listInfinite', size], 'cheer-talks', size),
  reportedInfinite: ({ size }: CheerTalkSizePayload) =>
    cheerTalkPages(['cheertalks', 'reportedInfinite', size], 'cheer-talks/reported', size),
  blockedInfinite: ({ size }: CheerTalkSizePayload) =>
    cheerTalkPages(['cheertalks', 'blockedInfinite', size], 'cheer-talks/blocked', size),
};

const memberQueryKeys = {
  info: queryOptions({
    queryKey: ['members', 'info'],
    queryFn: () => fetcher.get<MemberInfoType>('members/info'),
  }),
};

export const queryKeys = {
  leagues: leagueQueryKeys,
  players: playerQueryKeys,
  teams: teamQueryKeys,
  cheertalks: cheerTalkQueryKeys,
  games: gameQueryKeys,
  members: memberQueryKeys,
};
