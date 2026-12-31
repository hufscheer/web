import { HTTPError } from '@hcc/api-base';
import {
  queryOptions,
  useQuery,
  useSuspenseInfiniteQuery,
  useSuspenseQuery,
} from '@tanstack/react-query';

import type { LeagueCheerTalkPayload } from '../cheer-talks/types';
import type {
  BracketType,
  LeagueCheerCountType,
  LeagueDetailPayload,
  LeagueDetailType,
  LeagueStatisticsType,
  LeagueTeamType,
  LeagueTeamsPayload,
  LeagueTeamsPlayerType,
  LeagueTeamsPlayersPayload,
  LeagueTopScorerType,
  LeagueType,
} from './types';

import { cheerTalkPages } from '../cheer-talks/pages';
import { fetcher } from '../fetcher';

const nullIfNotFound = async <T>(request: Promise<T>) => {
  try {
    return await request;
  } catch (error) {
    if (error instanceof HTTPError && error.response.status === 404) return null;
    throw error;
  }
};

export const leagueQueries = {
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

export const useSuspenseLeague = (payload: LeagueDetailPayload) =>
  useSuspenseQuery(leagueQueries.detail(payload));

export const useSuspenseInfiniteLeagueCheerTalkBlock = (payload: LeagueCheerTalkPayload) =>
  useSuspenseInfiniteQuery(leagueQueries.cheerTalksBlockedInfinite(payload));

export const useSuspenseInfiniteLeagueCheerTalkReport = (payload: LeagueCheerTalkPayload) =>
  useSuspenseInfiniteQuery(leagueQueries.cheerTalksReportedInfinite(payload));

export const useSuspenseInfiniteLeagueCheerTalks = (payload: LeagueCheerTalkPayload) =>
  useSuspenseInfiniteQuery(leagueQueries.cheerTalksInfinite(payload));

export const useLeagueTeams = (payload: LeagueTeamsPayload) =>
  useQuery(leagueQueries.teams(payload));

export const useSuspenseLeagueTeams = (payload: LeagueTeamsPayload) =>
  useSuspenseQuery(leagueQueries.teams(payload));

export const useSuspenseLeagueTeamsPlayers = (payload: LeagueTeamsPlayersPayload) =>
  useSuspenseQuery(leagueQueries.teamsPlayers(payload));

export const useSuspenseLeaguesHome = () => useSuspenseQuery(leagueQueries.home);

export const useLeaguesLeague = () => useQuery(leagueQueries.league);

export const useSuspenseLeaguesLeague = () => useSuspenseQuery(leagueQueries.league);
