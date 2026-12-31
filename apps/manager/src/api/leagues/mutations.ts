import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { BracketEntryType, LeagueDetailType } from './types';

import { fetcher } from '../fetcher';
import { leagueQueries } from './queries';

export type LeagueFormType = Pick<
  LeagueDetailType,
  | 'name'
  | 'maxRound'
  | 'startAt'
  | 'endAt'
  | 'teamIds'
  | 'sportType'
  | 'bracketEnabled'
  | 'thirdPlaceMatchEnabled'
>;

const postLeagues = (request: LeagueFormType) => {
  return fetcher.post<void>('leagues', { json: request });
};

export const useCreateLeagues = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: postLeagues,
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: leagueQueries.all });
    },
  });
};

type DeleteLeagueTeamsPayload = {
  leagueId: number;
  teamIds: number[];
};

export const deleteLeagueTeams = ({ leagueId, teamIds }: DeleteLeagueTeamsPayload) => {
  return fetcher.delete<void>(`leagues/${leagueId}/teams`, { json: { teamIds } });
};

export const useDeleteLeagueTeams = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: deleteLeagueTeams,
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: leagueQueries.all });
    },
  });
};

type DeleteLeaguesPayload = {
  leagueId: number;
};

const deleteLeagues = ({ leagueId }: DeleteLeaguesPayload) => {
  return fetcher.delete<void>(`leagues/${leagueId}`, { json: null });
};

export const useDeleteLeagues = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: deleteLeagues,
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: leagueQueries.all });
    },
  });
};

type UpdateBracketPayload = {
  leagueId: number;
  size: number;
  entries: BracketEntryType[];
};

const putBracket = ({ leagueId, ...request }: UpdateBracketPayload) => {
  return fetcher.put<void>(`leagues/${leagueId}/bracket`, { json: request });
};

export const useUpdateBracket = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: putBracket,
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: leagueQueries.all });
    },
  });
};

type UpdateLeagueTeamsPayload = {
  leagueId: number;
} & Pick<LeagueDetailType, 'teamIds'>;

const postLeagueTeams = ({ leagueId, ...request }: UpdateLeagueTeamsPayload) => {
  return fetcher.post<void>(`leagues/${leagueId}/teams`, { json: request });
};

export const useUpdateLeagueTeams = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: postLeagueTeams,
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: leagueQueries.all });
    },
  });
};

type UpdateLeaguesPayload = {
  leagueId: number;
} & Pick<LeagueDetailType, 'name' | 'maxRound' | 'startAt' | 'endAt' | 'thirdPlaceMatchEnabled'>;

const putLeagues = ({ leagueId, ...request }: UpdateLeaguesPayload) => {
  return fetcher.put<void>(`leagues/${leagueId}`, { json: request });
};

export const useUpdateLeagues = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: putLeagues,
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: leagueQueries.all });
    },
  });
};
