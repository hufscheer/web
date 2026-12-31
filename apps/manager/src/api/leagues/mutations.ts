import { mutationOptions } from '@tanstack/react-query';

import type { BracketEntryType, LeagueDetailType } from './types';

import { fetcher } from '../fetcher';
import { invalidateOnce, runBatch } from '../invalidate-once';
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

type DeleteLeagueTeamsPayload = {
  leagueId: number;
  teamIds: number[];
};

export const deleteLeagueTeams = ({ leagueId, teamIds }: DeleteLeagueTeamsPayload) => {
  return fetcher.delete<void>(`leagues/${leagueId}/teams`, { json: { teamIds } });
};

type DeleteLeaguesPayload = {
  leagueId: number;
};

const deleteLeagues = ({ leagueId }: DeleteLeaguesPayload) => {
  return fetcher.delete<void>(`leagues/${leagueId}`, { json: null });
};

type UpdateBracketPayload = {
  leagueId: number;
  size: number;
  entries: BracketEntryType[];
};

const putBracket = ({ leagueId, ...request }: UpdateBracketPayload) => {
  return fetcher.put<void>(`leagues/${leagueId}/bracket`, { json: request });
};

type UpdateLeagueTeamsPayload = {
  leagueId: number;
} & Pick<LeagueDetailType, 'teamIds'>;

const postLeagueTeams = ({ leagueId, ...request }: UpdateLeagueTeamsPayload) => {
  return fetcher.post<void>(`leagues/${leagueId}/teams`, { json: request });
};

type UpdateLeaguesPayload = {
  leagueId: number;
} & Pick<LeagueDetailType, 'name' | 'maxRound' | 'startAt' | 'endAt' | 'thirdPlaceMatchEnabled'>;

const putLeagues = ({ leagueId, ...request }: UpdateLeaguesPayload) => {
  return fetcher.put<void>(`leagues/${leagueId}`, { json: request });
};

export const leagueMutations = {
  /** 대회 정보와 참가 팀을 함께 저장할 때 요청들을 묶는다 */
  batch: () => mutationOptions({ mutationFn: runBatch, ...invalidateOnce(leagueQueries.all) }),
  create: () =>
    mutationOptions({
      mutationFn: postLeagues,
      onSuccess: (_data, _payload, _onMutateResult, { client }) =>
        client.invalidateQueries({ queryKey: leagueQueries.all }),
    }),
  update: () => mutationOptions({ mutationFn: putLeagues, ...invalidateOnce(leagueQueries.all) }),
  delete: () =>
    mutationOptions({
      mutationFn: deleteLeagues,
      onSuccess: (_data, _payload, _onMutateResult, { client }) =>
        client.invalidateQueries({ queryKey: leagueQueries.all }),
    }),
  addTeams: () =>
    mutationOptions({ mutationFn: postLeagueTeams, ...invalidateOnce(leagueQueries.all) }),
  deleteTeams: () =>
    mutationOptions({ mutationFn: deleteLeagueTeams, ...invalidateOnce(leagueQueries.all) }),
  updateBracket: () =>
    mutationOptions({
      mutationFn: putBracket,
      onSuccess: (_data, _payload, _onMutateResult, { client }) =>
        client.invalidateQueries({ queryKey: leagueQueries.all }),
    }),
};
