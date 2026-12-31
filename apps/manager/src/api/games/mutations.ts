import { useMutation, useQueryClient } from '@tanstack/react-query';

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

export const useCreateGames = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: postGames,
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: leagueQueries.all }),
        qc.invalidateQueries({ queryKey: gameQueries.all }),
      ]);
    },
  });
};

type DeleteGamesPayload = {
  leagueId: number;
  gameId: number;
};

const deleteGames = ({ leagueId, gameId }: DeleteGamesPayload) => {
  return fetcher.delete<void>(`leagues/${leagueId}/${gameId}`, { json: null });
};

export const useDeleteGames = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: deleteGames,
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: leagueQueries.all }),
        qc.invalidateQueries({ queryKey: gameQueries.all }),
      ]);
    },
  });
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

export const useUpdateGames = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: putGames,
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: leagueQueries.all }),
        qc.invalidateQueries({ queryKey: gameQueries.all }),
      ]);
    },
  });
};
