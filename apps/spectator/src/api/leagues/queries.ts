import { getQueryClient } from '@hcc/api-base';
import { queryOptions, useQuery, useSuspenseQuery } from '@tanstack/react-query';

import type { GameListResponse } from '../games/types';
import type {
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
  LeagueTeamType,
  LeagueTeamsPayload,
  LeagueTopScorersPayload,
  LeagueTopScorersType,
  LeagueType,
} from './types';

import { fetcher } from '../fetcher';

export const leagueQueries = {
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

export const fetchLeague = (payload: LeagueDetailPayload) =>
  getQueryClient().query(leagueQueries.detail(payload));

type Options = { refetchInterval: number | false };

export const useLeagueCheerCount = (
  payload: LeagueCheerCountPayload,
  { refetchInterval }: Options,
) => useQuery({ ...leagueQueries.cheerCount(payload), refetchInterval });

export const useSuspenseLeagueRecentGames = (payload?: LeagueRecentGamesPayload) =>
  useSuspenseQuery(leagueQueries.recentGames(payload));

export const fetchLeagueRecentGames = (payload?: LeagueRecentGamesPayload) =>
  getQueryClient().query(leagueQueries.recentGames(payload));

export const useSuspenseLeagueRecentSummary = (payload?: LeagueRecentSummaryPayload) =>
  useSuspenseQuery(leagueQueries.recentSummary(payload));

export const useSuspenseLeagueStatistics = (payload: LeagueStatisticsPayload) =>
  useSuspenseQuery(leagueQueries.statistics(payload));

export const fetchLeagueTeams = (payload: LeagueTeamsPayload) =>
  getQueryClient().query(leagueQueries.teams(payload));

export const useSuspenseLeagueTopScorers = (payload: LeagueTopScorersPayload) =>
  useSuspenseQuery(leagueQueries.topScorers(payload));

export const useSuspenseLeagues = (payload: LeagueListPayload) =>
  useSuspenseQuery(leagueQueries.list(payload));
