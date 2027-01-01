'use client';

import type { ComponentProps } from 'react';

import { Collapsible } from '@base-ui/react';
import { Skeleton } from '@hcc/ui';
import { Suspense } from '@suspensive/react';

import { QueryErrorBoundary } from '~/app/org/[orgId]/_components/query-error-boundary';
import { cn } from '~/utils/cn';

import { QuarterScore } from './quarter-score';

interface QuarterScoreToggleProps {
  gameId: number;
}

export const QuarterScoreToggle = ({ gameId }: QuarterScoreToggleProps) => {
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
