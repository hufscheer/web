import { queryOptions, useQuery, useSuspenseQuery } from '@tanstack/react-query';

import type { PlayerType } from '../players/types';
import type { TeamDetailPayload, TeamDetailType, TeamType, TeamUnitType } from './types';

import { fetcher } from '../fetcher';

export const teamQueries = {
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

export const useSuspenseManagerAllTeams = () => useSuspenseQuery(teamQueries.manager);

export const useManagerTeams = (units: string[], sportType: string) =>
  useQuery({
    ...teamQueries.managerList({ units, sportType }),
    enabled: units.length > 0,
  });

export const useSuspenseTeam = ({ id }: TeamDetailPayload) =>
  useSuspenseQuery(teamQueries.detail({ id }));

/** 고른 팀이 없으면(`teamId` 가 null) 요청하지 않는다. */
export const useTeamPlayers = (teamId: number | null) =>
  useQuery({ ...teamQueries.teamplayers({ id: teamId ?? 0 }), enabled: teamId !== null });

export const useTeamUnits = (sportType: string) => useQuery(teamQueries.units({ sportType }));

export const useSuspenseTeamUnits = (sportType: string) =>
  useSuspenseQuery(teamQueries.units({ sportType }));
