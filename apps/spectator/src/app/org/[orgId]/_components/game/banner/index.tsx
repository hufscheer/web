'use client';

import { LoadingRegion, Skeleton } from '@hcc/ui';
import { useSuspenseQuery } from '@tanstack/react-query';

import { gameQueries } from '~/api';
import { ScoreBoard } from '~/app/org/[orgId]/_components/game/banner/score-board';
import { GAME_SPORT_UI } from '~/app/org/[orgId]/_components/game/game-sport-ui';
import { useSport } from '~/hooks/useSport';
import { cn } from '~/utils/cn';

type Props = {
  gameId: number;
};

export const Banner = ({ gameId }: Props) => {
  const sport = useSport();
  const { BannerDetail } = GAME_SPORT_UI[sport];
  const { data } = useSuspenseQuery(gameQueries.detail({ gameId }));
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

        {BannerDetail && <BannerDetail gameId={gameId} />}
      </div>
    </>
  );
};

/* ----- skeleton ----- */

export const BannerSkeleton = () => {
  const sport = useSport();
  return (
    <LoadingRegion className="animate-none" label="경기 정보 불러오는 중">
      <Skeleton
        className={cn(
          'rounded-none bg-(--color-primary-100)',
          GAME_SPORT_UI[sport].bannerSkeletonClassName,
        )}
      />
    </LoadingRegion>
  );
};
