import type { Metadata } from 'next';

import { getQueryClient } from '@hcc/api-base';
import { Suspense } from '@suspensive/react';
import { dehydrate, HydrationBoundary, noop } from '@tanstack/react-query';
import { redirect } from 'next/navigation';

import { leagueQueries } from '~/api';
import { parseSport } from '~/app/org/[orgId]/[sport]/_utils';
import { RecentTab } from '~/app/org/[orgId]/_components/home/recent-tab';
import { RecentTabSkeleton } from '~/app/org/[orgId]/_components/home/recent-tab-skeleton';
import { InstallGuidePopup } from '~/app/org/[orgId]/_components/install-guide-popup';
import { QueryErrorBoundary } from '~/app/org/[orgId]/_components/query-error-boundary';

export const metadata: Metadata = { title: '홈' };

type Props = {
  params: Promise<{ orgId?: string; sport: string }>;
};

export default async function Page({ params }: Props) {
  const qc = getQueryClient();
  const { orgId, sport: slug } = await params;
  const sport = parseSport(slug);

  const organizationId = orgId ? Number(orgId) : undefined;
  if (!organizationId) {
    redirect('/welcome');
  }

  await qc.query(leagueQueries.recentGames({ sportType: sport, organizationId })).catch(noop);

  return (
    <div className="flex flex-1 flex-col justify-between gap-3">
      <QueryErrorBoundary>
        <HydrationBoundary state={dehydrate(qc)}>
          <Suspense fallback={<RecentTabSkeleton />}>
            <div className="flex flex-1 px-5">
              <RecentTab />
            </div>
          </Suspense>
        </HydrationBoundary>
      </QueryErrorBoundary>
      <InstallGuidePopup />
    </div>
  );
}
