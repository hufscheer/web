import { infiniteQueryOptions, queryOptions } from '@hcc/api-base';

import type {
  OrganizationType,
  TimelinePayload,
  TimelineResponseType,
  CheerTalkListResponse,
  CheerTalkPayload,
  GameCheerPayload,
  GameCheerType,
  GameDetailPayload,
  GameLineupPayload,
  GameLineupType,
  GameListPayload,
  GameListResponse,
  GamesListPageResponse,
  GameQuarterScoresType,
  GameType,
  GameVideoPayload,
  GameVideoType,
  LeagueCheerCountPayload,
  LeagueCheerCountType,
  LeagueDetailPayload,
  LeagueDetailType,
  LeagueListPayload,
  LeagueRecentGamesPayload,
  LeagueRecentSummaryPayload,
  LeagueRecentSummaryType,
  LeagueStatisticsPayload,
  LeagueStatisticsType,
  LeagueTeamsPayload,
  LeagueTeamType,
  LeagueTopScorersPayload,
  LeagueTopScorersType,
  LeagueType,
  PushFollowsPayload,
  PushFollowsType,
  TeamDetailPayload,
  TeamDetailType,
  TeamGamesPayload,
  TeamListPayload,
  TeamPlayerType,
  TeamSummaryType,
  TeamUnitAvailabilityType,
  TeamUnitsPayload,
} from './types';

import { fetcher } from './fetcher';

const gameQueryKeys = {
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

const teamQueryKeys = {
  detail: (payload: TeamDetailPayload) =>
    queryOptions({
      queryKey: ['teams', 'detail', payload],
      queryFn: () => fetcher.get<TeamDetailType>(`teams/${payload.id}`),
    }),
  games: (payload: TeamGamesPayload) =>
    queryOptions({
      queryKey: ['teams', 'games', payload],
      queryFn: () => fetcher.get<GameType[]>(`teams/${payload.id}/games`),
    }),
  players: (payload: TeamDetailPayload) =>
    queryOptions({
      queryKey: ['teams', 'players', payload],
      queryFn: () => fetcher.get<TeamPlayerType[]>(`teams/${payload.id}/players`),
    }),
  /** 필터가 다른 모든 요약 목록의 상위 key */
  allSummary: ['teams', 'summary'] as const,
  summary: (payload: TeamListPayload) =>
    queryOptions({
      queryKey: ['teams', 'summary', payload],
      queryFn: () => {
        const params = new URLSearchParams();

        if (payload.units) {
          const units = Array.isArray(payload.units) ? payload.units : [payload.units];
          units.forEach((u) => params.append('units', u));
        }

        if (payload.sportType) params.append('sportType', payload.sportType);
        if (payload.organizationId) params.append('organizationId', String(payload.organizationId));

        return fetcher.get<TeamSummaryType[]>('teams/summary', {
          searchParams: params,
        });
      },
    }),
  units: (payload: TeamUnitsPayload) =>
    queryOptions({
      queryKey: ['teams', 'units', payload],
      queryFn: () =>
        fetcher.get<TeamUnitAvailabilityType[]>('teams/units', { searchParams: payload }),
    }),
};

const leagueQueryKeys = {
  list: (payload: LeagueListPayload) =>
    queryOptions({
      queryKey: ['leagues', 'list', payload],
      queryFn: () => fetcher.get<LeagueType[]>('leagues', { searchParams: payload }),
    }),
  detail: (payload: LeagueDetailPayload) =>
    queryOptions({
      queryKey: ['leagues', 'detail', payload],
      queryFn: () => fetcher.get<LeagueDetailType>(`leagues/${payload.leagueId}`),
    }),
  recentGames: (payload?: LeagueRecentGamesPayload) =>
    queryOptions({
      queryKey: ['leagues', 'recentGames', 'recent-games', payload],
      queryFn: () =>
        fetcher.get<GameListResponse[]>(`leagues/recent/games`, { searchParams: payload }),
    }),
  recentSummary: (payload?: LeagueRecentSummaryPayload) =>
    queryOptions({
      queryKey: ['leagues', 'recentSummary', payload],
      queryFn: () =>
        fetcher.get<LeagueRecentSummaryType>('leagues/recent-summary', { searchParams: payload }),
    }),
  cheerCount: (payload: LeagueCheerCountPayload) =>
    queryOptions({
      queryKey: ['leagues', 'cheerCount', payload],
      queryFn: () => fetcher.get<LeagueCheerCountType>(`leagues/${payload.leagueId}/cheer-count`),
    }),
  statistics: (payload: LeagueStatisticsPayload) =>
    queryOptions({
      queryKey: ['leagues', 'statistics', payload],
      queryFn: () => fetcher.get<LeagueStatisticsType>(`leagues/${payload.leagueId}/statistics`),
    }),
  topScorers: (payload: LeagueTopScorersPayload) =>
    queryOptions({
      queryKey: ['leagues', 'topScorers', payload],
      queryFn: () => fetcher.get<LeagueTopScorersType[]>(`leagues/${payload.leagueId}/top-scorers`),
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
};

const organizationQueryKeys = {
  list: queryOptions({
    queryKey: ['organizations', 'list'],
    queryFn: () => fetcher.get<OrganizationType[]>('organizations'),
  }),
};

const pushQueryKeys = {
  follows: (payload: PushFollowsPayload) =>
    queryOptions({
      queryKey: ['push', 'follows', payload],
      queryFn: () => fetcher.get<PushFollowsType>(`push/devices/${payload.deviceKey}/follows`),
    }),
};

export const queryKeys = {
  games: gameQueryKeys,
  teams: teamQueryKeys,
  leagues: leagueQueryKeys,
  organizations: organizationQueryKeys,
  push: pushQueryKeys,
};
