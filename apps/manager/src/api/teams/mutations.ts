import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { TeamType } from './types';

import { fetcher } from '../fetcher';
import { teamQueries } from './queries';

export type TeamFormType = Pick<
  TeamType,
  'name' | 'unit' | 'teamColor' | 'teamPlayers' | 'sportType'
> & {
  logoImageUrl: string | File;
};

const postTeams = (request: TeamFormType) => {
  return fetcher.post<void>('teams', { json: request });
};

export const useCreateTeams = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: postTeams,
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: teamQueries.all });
    },
  });
};

type DeleteTeamLogoPayload = {
  id: number;
};

const postDeleteTeamLogo = ({ id }: DeleteTeamLogoPayload) => {
  return fetcher.post<void>(`teams/${id}/delete-logo`);
};

export const useDeleteTeamLogo = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: postDeleteTeamLogo,
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: teamQueries.all });
    },
  });
};

type DeleteTeamPlayerPayload = {
  teamPlayerId: number;
};

export const deleteTeamPlayer = ({ teamPlayerId }: DeleteTeamPlayerPayload) => {
  return fetcher.delete<void>(`team-players/${teamPlayerId}`, { json: null });
};

export const useDeleteTeamPlayer = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: deleteTeamPlayer,
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: teamQueries.all });
    },
  });
};

type DeleteTeamsPayload = {
  id: number;
};

const deleteTeams = ({ id }: DeleteTeamsPayload) => {
  return fetcher.delete<void>(`teams/${id}`, { json: null });
};

export const useDeleteTeams = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: deleteTeams,
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: teamQueries.all });
    },
  });
};

type UpdateTeamsPayload = {
  id: number;
} & Omit<TeamFormType, 'logoImageUrl'> & {
    logoImageUrl: TeamFormType['logoImageUrl'] | null;
  };

const patchTeams = ({ id, ...request }: UpdateTeamsPayload) => {
  return fetcher.patch<void>(`teams/${id}`, { json: request });
};

export const useUpdateTeams = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: patchTeams,
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: teamQueries.all });
    },
  });
};
