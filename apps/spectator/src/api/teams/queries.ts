import { getQueryClient } from '@hcc/api-base';
import { queryOptions, useQuery, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';

import type { GameType } from '../games/types';
import type {
  TeamDetailPayload,
  TeamDetailType,
  TeamGamesPayload,
  TeamListPayload,
  TeamPlayerType,
  TeamSummaryType,
  TeamUnitAvailabilityType,
  TeamUnitsPayload,
} from './types';

import { fetcher } from '../fetcher';

export const teamQueries = {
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

export const useTeamWithSummaryPlaceholder = (payload: TeamDetailPayload) => {
  const queryClient = useQueryClient();

  return useQuery({
    ...teamQueries.detail(payload),
    placeholderData: () =>
      queryClient
        .getQueriesData<TeamSummaryType[]>({ queryKey: teamQueries.allSummary })
        .flatMap(([, summaries]) => summaries ?? [])
        .find((summary) => summary.teamDetail.teamId === payload.id)?.teamDetail,
    throwOnError: true,
  });
};

export const fetchTeam = (payload: TeamDetailPayload) =>
  getQueryClient().query(teamQueries.detail(payload));

export const useSuspenseTeamGames = (payload: TeamGamesPayload) =>
  useSuspenseQuery(teamQueries.games(payload));

export const useSuspenseTeamPlayers = (payload: TeamDetailPayload) =>
  useSuspenseQuery(teamQueries.players(payload));

export const useSuspenseTeamUnitAvailability = (payload: TeamUnitsPayload) =>
  useSuspenseQuery(teamQueries.units(payload));

export const useSuspenseTeamsSummary = (payload: TeamListPayload) =>
  useSuspenseQuery(teamQueries.summary(payload));
