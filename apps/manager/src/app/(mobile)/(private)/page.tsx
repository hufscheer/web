import { Suspense } from '@suspensive/react';

import { Header } from '~/components/layout';

import { BottomMenu } from './_components/bottom-menu';
import { MatchOverview } from './_components/match-overview';
import { QueryErrorBoundary } from './_components/query-error-boundary';

const Page = () => {
  return (
    <>
      <Header />

      <div className="column-between h-full w-full overflow-hidden">
        <QueryErrorBoundary message="진행 중인 경기를 불러오지 못했어요.">
          <Suspense fallback={<div />} clientOnly>
            <MatchOverview />
          </Suspense>
        </QueryErrorBoundary>

        <BottomMenu />
      </div>
    </>
  );
};

export default Page;
