'use client';

import { tokens, Typography } from '@hcc/ui';
import { useSuspenseQueries } from '@tanstack/react-query';

import { gameQueries } from '~/api';
import { CandidateList } from '~/app/org/[orgId]/_components/game/lineup-tab/candidate-list';

import { PlayerList } from './player-list';

type Props = {
  gameId: number;
};

export const LineupTab = ({ gameId }: Props) => {
  const [{ data: game }, { data: lineup }] = useSuspenseQueries({
    queries: [gameQueries.detail({ gameId }), gameQueries.lineup({ gameId })],
  });

  if (game.gameTeams.length !== 2 || lineup.length !== 2) {
    return (
      <Typography
        className="p-5 text-center"
        color={tokens.color.neutral[500]}
        fontSize={14}
        weight="medium"
      >
        아직 라인업이 등록되지 않았습니다.
      </Typography>
    );
  }

  return (
    <div className="bg-white pb-5">
      <PlayerList gameTeams={game.gameTeams} lineup={lineup} />
      <CandidateList gameTeams={game.gameTeams} lineup={lineup} />
    </div>
  );
};
