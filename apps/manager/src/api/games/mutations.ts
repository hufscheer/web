import { mutationOptions } from '@tanstack/react-query';

import type { GameQuarterType, GameStateType } from './types';

import { fetcher } from '../fetcher';
import { leagueQueries } from '../leagues/queries';
import { gameQueries } from './queries';

export type GameFormTeamType = {
  teamId: number;
  leagueTeamId: number;
  lineupPlayers: {
    teamPlayerId: number;
    state: 'STARTER' | 'CANDIDATE';
    isCaptain: boolean;
    position: string | null;
  }[];
};

export type GameFormType = {
  leagueId: number;
  name: string;
  round: number;
  quarter: string;
  state: GameStateType;
  startTime: string;
  videoId: string;
  team1: GameFormTeamType;
  team2: GameFormTeamType;
  thirdPlaceMatch: boolean;
};

const postGames = ({ leagueId, ...request }: GameFormType) => {
  return fetcher.post<void>(`leagues/${leagueId}/games`, { json: request });
};

type DeleteGamesPayload = {
  leagueId: number;
  gameId: number;
};

const deleteGames = ({ leagueId, gameId }: DeleteGamesPayload) => {
  return fetcher.delete<void>(`leagues/${leagueId}/${gameId}`, { json: null });
};

export type GameUpdateFormType = {
  leagueId: number;
  gameId: number;
  name: string;
  round: number;
  thirdPlaceMatch: boolean;
  quarter: GameQuarterType['key'];
  state: GameStateType;
  startTime: string;
  videoId: string;
};

const putGames = ({ leagueId, gameId, ...request }: GameUpdateFormType) => {
  return fetcher.put<void>(`leagues/${leagueId}/${gameId}`, { json: request });
};

export const gameMutations = {
  create: () =>
    mutationOptions({
      mutationFn: postGames,
      onSuccess: (_data, _payload, _onMutateResult, { client }) =>
        Promise.all([
          client.invalidateQueries({ queryKey: leagueQueries.all }),
          client.invalidateQueries({ queryKey: gameQueries.all }),
        ]),
    }),
  update: () =>
    mutationOptions({
      mutationFn: putGames,
      onSuccess: (_data, _payload, _onMutateResult, { client }) =>
        Promise.all([
          client.invalidateQueries({ queryKey: leagueQueries.all }),
          client.invalidateQueries({ queryKey: gameQueries.all }),
        ]),
    }),
  delete: () =>
    mutationOptions({
      mutationFn: deleteGames,
      onSuccess: (_data, _payload, _onMutateResult, { client }) =>
        Promise.all([
          client.invalidateQueries({ queryKey: leagueQueries.all }),
          client.invalidateQueries({ queryKey: gameQueries.all }),
        ]),
    }),
};
