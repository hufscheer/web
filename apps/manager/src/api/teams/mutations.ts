import { mutationOptions } from '@tanstack/react-query';

import type { TeamType } from './types';

import { fetcher } from '../fetcher';
import { invalidateOnce, runBatch } from '../invalidate-once';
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

type DeleteTeamLogoPayload = {
  id: number;
};

const postDeleteTeamLogo = ({ id }: DeleteTeamLogoPayload) => {
  return fetcher.post<void>(`teams/${id}/delete-logo`);
};

type DeleteTeamPlayerPayload = {
  teamPlayerId: number;
};

export const deleteTeamPlayer = ({ teamPlayerId }: DeleteTeamPlayerPayload) => {
  return fetcher.delete<void>(`team-players/${teamPlayerId}`, { json: null });
};

type DeleteTeamsPayload = {
  id: number;
};

const deleteTeams = ({ id }: DeleteTeamsPayload) => {
  return fetcher.delete<void>(`teams/${id}`, { json: null });
};

type UpdateTeamsPayload = {
  id: number;
} & Omit<TeamFormType, 'logoImageUrl'> & {
    logoImageUrl: TeamFormType['logoImageUrl'] | null;
  };

const patchTeams = ({ id, ...request }: UpdateTeamsPayload) => {
  return fetcher.patch<void>(`teams/${id}`, { json: request });
};

export const teamMutations = {
  /** 팀 정보와 빠진 선수를 함께 저장할 때 요청들을 묶는다 */
  batch: () => mutationOptions({ mutationFn: runBatch, ...invalidateOnce(teamQueries.all) }),
  create: () =>
    mutationOptions({
      mutationFn: postTeams,
      onSuccess: (_data, _payload, _onMutateResult, { client }) =>
        client.invalidateQueries({ queryKey: teamQueries.all }),
    }),
  update: () => mutationOptions({ mutationFn: patchTeams, ...invalidateOnce(teamQueries.all) }),
  delete: () =>
    mutationOptions({
      mutationFn: deleteTeams,
      onSuccess: (_data, _payload, _onMutateResult, { client }) =>
        client.invalidateQueries({ queryKey: teamQueries.all }),
    }),
  deleteLogo: () =>
    mutationOptions({
      mutationFn: postDeleteTeamLogo,
      onSuccess: (_data, _payload, _onMutateResult, { client }) =>
        client.invalidateQueries({ queryKey: teamQueries.all }),
    }),
  deletePlayer: () =>
    mutationOptions({ mutationFn: deleteTeamPlayer, ...invalidateOnce(teamQueries.all) }),
};
