'use client';

import type { ComponentProps } from 'react';

import { Collapsible } from '@base-ui/react';
import { LoadingRegion, Skeleton } from '@hcc/ui';
import { Suspense } from '@suspensive/react';
import { useSuspenseQuery } from '@tanstack/react-query';

import { gameQueries } from '~/api';
import { QuarterScore } from '~/app/org/[orgId]/_components/game/banner/quarter-score';
import { ScoreBoard } from '~/app/org/[orgId]/_components/game/banner/score-board';
import { QueryErrorBoundary } from '~/app/org/[orgId]/_components/query-error-boundary';
import { cn } from '~/utils/cn';

type Props = {
  gameId: number;
};

export const Banner = ({ gameId }: Props) => {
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

        <QuarterScoreToggle gameId={gameId} />
      </div>
    </>
  );
};

/* ----- skeleton ----- */

export const BannerSkeleton = () => {
  return (
    <LoadingRegion className="animate-none" label="경기 정보 불러오는 중">
      <Skeleton className="h-[120px] rounded-none bg-(--color-primary-100)" />
    </LoadingRegion>
  );
};

/* ----- quarter score toggle ----- */

interface QuarterScoreToggleProps {
  gameId: number;
}

const QuarterScoreToggle = ({ gameId }: QuarterScoreToggleProps) => {
  return (
    <Collapsible.Root className="flex flex-col items-center">
      <Collapsible.Panel className="w-full pt-3">
        <QueryErrorBoundary message="쿼터별 점수를 불러오지 못했어요.">
          <Suspense fallback={<Skeleton className="h-20 rounded-lg" />}>
            <QuarterScore gameId={gameId} />
          </Suspense>
        </QueryErrorBoundary>
      </Collapsible.Panel>
      <Collapsible.Trigger
        render={(props, state) => <QuarterScoreTrigger open={state.open} {...props} />}
      />
    </Collapsible.Root>
  );
};

/* ----- quarter score trigger ----- */

interface QuarterScoreTriggerProps extends ComponentProps<'button'> {
  open: boolean;
}

const QuarterScoreTrigger = ({ className, open, ...props }: QuarterScoreTriggerProps) => {
  return (
    <button
      className={cn(
        'my-2.5 cursor-pointer px-1.5 text-center text-xs text-greyscale-300 underline',
        className,
      )}
      {...props}
    >
      {open ? '닫기' : '쿼터별 점수 열기'}
    </button>
  );
};
