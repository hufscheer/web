import type { Metadata } from 'next';

import { Suspense } from '@suspensive/react';

import { LeagueListSkeleton } from '~/app/org/[orgId]/_components/card-list-skeleton';
import { LeagueCardList } from '~/app/org/[orgId]/_components/previous/league-card-list';
import { YearFilter } from '~/app/org/[orgId]/_components/previous/year-filter';
import { QueryErrorBoundary } from '~/app/org/[orgId]/_components/query-error-boundary';
import { SPORT_TYPE } from '~/app/org/[orgId]/basketball/_constants';

export const metadata: Metadata = { title: '대회' };

// 연도를 서버에서 searchParams 로 읽으므로 캐시하지 않고 요청마다 그린다(상위 layout 의 ISR 에서 뺀다)
export const dynamic = 'force-dynamic';

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function Page({ searchParams }: PageProps) {
  const currentYear = new Date().getFullYear();
  const selectedYear = Number((await searchParams).year) || currentYear;

  return (
    <div className="flex flex-1 flex-col">
      <YearFilter selectedYear={selectedYear} />
      <div className="column flex-1 px-5">
        <QueryErrorBoundary>
          <Suspense clientOnly fallback={<LeagueListSkeleton />}>
            <LeagueCardList year={selectedYear} sport={SPORT_TYPE} />
          </Suspense>
        </QueryErrorBoundary>
      </div>
    </div>
  );
}
