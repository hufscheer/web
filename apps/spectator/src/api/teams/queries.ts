import { getQueryClient } from '@hcc/api-base';
import { queryOptions } from '@tanstack/react-query';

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

export const fetchTeam = (payload: TeamDetailPayload) =>
  getQueryClient().query(teamQueries.detail(payload));
