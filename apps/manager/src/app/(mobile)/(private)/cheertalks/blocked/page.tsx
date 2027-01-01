import { Spinner } from '@hcc/ui';
import { Suspense } from '@suspensive/react';

import { QueryErrorBoundary } from '~/app/(mobile)/(private)/_components/query-error-boundary';
import { Header } from '~/components/layout';

import { BlockedList } from './blocked-list';

const Page = () => {
  return (
    <>
      <Header title="응원톡 관리" arrow />

      <div className="column h-full gap-1.5 overflow-y-auto bg-white px-5 py-4">
        <QueryErrorBoundary message="가려진 응원톡을 불러오지 못했어요.">
          <Suspense
            fallback={
              <div className="center p-5">
                <Spinner size="lg" color="neutral" />
              </div>
            }
            clientOnly
          >
            <BlockedList />
          </Suspense>
        </QueryErrorBoundary>
      </div>
    </>
  );
};

export default Page;
