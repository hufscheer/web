'use client';

import { useSuspenseGame } from '~/api';
import { ScoreBoard } from '~/app/org/[orgId]/_components/game/banner/score-board';
import { Skeleton } from '~/components/skeleton';

type Props = {
  gameId: number;
};

export const Banner = ({ gameId }: Props) => {
  const { data } = useSuspenseGame({ gameId });
  const [homeTeam, awayTeam] = data.gameTeams;

  return (
    <>
      <div className="flex w-full flex-col bg-(--color-primary-100) px-10">
        <ScoreBoard
          startTime={data.startTime}
          homeTeam={homeTeam}
          awayTeam={awayTeam}
          gameState={data.state}
          quarter={data.gameQuarter.label}
        />
      </div>
    </>
  );
};

/* ----- skeleton ----- */

export const BannerSkeleton = () => {
  return (
    <>
      <Skeleton className="h-24 bg-(--color-primary-100)" />
    </>
  );
};
