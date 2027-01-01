import { Suspense } from '@suspensive/react';
import { notFound } from 'next/navigation';

import { PageSpinner } from '~/app/(mobile)/(private)/_components/page-spinner';
import { QueryErrorBoundary } from '~/app/(mobile)/(private)/_components/query-error-boundary';
import { Header } from '~/components/layout';

import { LeagueEditContainer } from './_components/form-section';
import { LeagueDeleteMenu } from './_components/league-delete';

type Props = {
  params: Promise<{ id: number }>;
};

const Page = async ({ params }: Props) => {
  const { id: _id } = await params;

  if (!_id || Number.isNaN(Number(_id))) notFound();
  const id = Number(_id);

  return (
    <>
      <Header title="대회 정보 수정" arrow menu={<LeagueDeleteMenu leagueId={id} />} />
      <div className="h-full">
        <QueryErrorBoundary message="대회 정보를 불러오는 중에 오류가 발생했어요.">
          <Suspense fallback={<PageSpinner />} clientOnly>
            <LeagueEditContainer leagueId={id} />
          </Suspense>
        </QueryErrorBoundary>
      </div>
      {/* <div className="column h-full overflow-y-auto">{id}</div> */}
    </>
  );
};

export default Page;
