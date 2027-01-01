import type { Metadata } from 'next';

import { Suspense } from '@suspensive/react';

import { TeamListSkeleton } from '~/app/org/[orgId]/_components/card-list-skeleton';
import { QueryErrorBoundary } from '~/app/org/[orgId]/_components/query-error-boundary';
import { TeamTab } from '~/app/org/[orgId]/_components/teams/team-tab';
import { SPORT_TYPE } from '~/app/org/[orgId]/basketball/_constants';

export const metadata: Metadata = { title: '팀' };

export default function Page() {
  return (
    <div className="flex flex-1 flex-col">
      <QueryErrorBoundary>
        <Suspense clientOnly fallback={<TeamListSkeleton />}>
          <TeamTab sport={SPORT_TYPE} />
        </Suspense>
      </QueryErrorBoundary>
    </div>
  );
}
