'use client';

import type { ComponentType } from 'react';

import { LoadingRegion, Skeleton } from '@hcc/ui';
import { useSuspenseQuery } from '@tanstack/react-query';

import type { SportType } from '~/api';

import { gameQueries } from '~/api';
import { ScoreBoard } from '~/app/org/[orgId]/_components/game/banner/score-board';
import { useSport } from '~/hooks/useSport';
import { cn } from '~/utils/cn';

import { QuarterScoreToggle } from './quarter-score-toggle';

type SportBanner = {
  /** 점수판 아래에 붙는 종목 전용 영역 */
  Detail: ComponentType<{ gameId: number }> | null;
  skeletonClassName: string;
};

const BANNER_BY_SPORT = {
  SOCCER: { Detail: null, skeletonClassName: 'h-[84px]' },
  BASKETBALL: { Detail: QuarterScoreToggle, skeletonClassName: 'h-[120px]' },
} satisfies Record<SportType, SportBanner>;

type Props = {
  gameId: number;
};

export const Banner = ({ gameId }: Props) => {
  const sport = useSport();
  const { Detail } = BANNER_BY_SPORT[sport];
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

        {Detail && <Detail gameId={gameId} />}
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
          BANNER_BY_SPORT[sport].skeletonClassName,
        )}
      />
    </LoadingRegion>
  );
};
