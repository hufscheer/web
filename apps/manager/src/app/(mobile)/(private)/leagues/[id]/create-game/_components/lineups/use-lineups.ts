import { useSuspenseQuery } from '@tanstack/react-query';
import { useFormContext } from 'react-hook-form';

import type { TeamNum } from '~/app/(mobile)/(private)/leagues/[id]/create-game/constants';

import { type GameFormType, leagueQueries, type LeagueTeamsPlayerType } from '~/api';
import { getStarterLimit } from '~/constants/leagues';

export type TeamInfo = { teamName: string; leagueTeamId: number } | undefined;
export type TeamPlayer = LeagueTeamsPlayerType;

export type TeamBucket = {
  info: TeamInfo;
  players: TeamPlayer[];
};

export const useLineupsData = (leagueId: number) => {
  const { data: league } = useSuspenseQuery(leagueQueries.detail({ leagueId }));
  const { data: teams } = useSuspenseQuery(leagueQueries.teams({ leagueId }));

  const { watch } = useFormContext<GameFormType>();
  const [team1Id, team2Id] = watch(['team1.leagueTeamId', 'team2.leagueTeamId']);

  const team1 = teams.find((t) => t.leagueTeamId === Number(team1Id));
  const team2 = teams.find((t) => t.leagueTeamId === Number(team2Id));

  const { data: team1Players } = useSuspenseQuery(
    leagueQueries.teamsPlayers({
      leagueTeamId: team1?.leagueTeamId || 0,
    }),
  );
  const { data: team2Players } = useSuspenseQuery(
    leagueQueries.teamsPlayers({
      leagueTeamId: team2?.leagueTeamId || 0,
    }),
  );

  const teamBuckets: Record<TeamNum, TeamBucket> = {
    1: { info: team1, players: team1Players },
    2: { info: team2, players: team2Players },
  };

  return {
    teamBuckets,
    starterLimit: getStarterLimit(league.sportType),
    sportType: league.sportType,
  };
};
