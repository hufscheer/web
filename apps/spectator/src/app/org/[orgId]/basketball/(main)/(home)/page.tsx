import type { Metadata } from 'next';

import { getQueryClient } from '@hcc/api-base';
import { ErrorBoundary, Suspense } from '@suspensive/react';
import { dehydrate, HydrationBoundary, noop } from '@tanstack/react-query';
import { redirect } from 'next/navigation';

import { leagueQueries } from '~/api';
import { ErrorMessage } from '~/app/org/[orgId]/_components/error-message';
import { RecentTabSkeleton } from '~/app/org/[orgId]/_components/home/recent-tab-skeleton';
import { InstallGuidePopup } from '~/app/org/[orgId]/_components/install-guide-popup';
import { SPORT_TYPE } from '~/app/org/[orgId]/basketball/_constants';

import { RecentTab } from './_components/tab';

export const metadata: Metadata = { title: '홈' };

type Props = {
  params: Promise<{ orgId?: string }>;
};

export default async function Page({ params }: Props) {
  const qc = getQueryClient();
  const orgId = (await params).orgId;

  const organizationId = orgId ? Number(orgId) : undefined;
  if (!organizationId) {
    redirect('/welcome');
  }

  await qc.query(leagueQueries.recentGames({ sportType: SPORT_TYPE, organizationId })).catch(noop);

  return (
    <div className="flex flex-1 flex-col justify-between gap-3">
      <ErrorBoundary fallback={<ErrorMessage />}>
        <HydrationBoundary state={dehydrate(qc)}>
          <Suspense fallback={<RecentTabSkeleton />}>
            <div className="flex flex-1 px-5">
              <RecentTab />
            </div>
          </Suspense>
        </HydrationBoundary>
      </ErrorBoundary>
      <InstallGuidePopup />
    </div>
  );
}
