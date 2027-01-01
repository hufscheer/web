import { Spinner } from '@hcc/ui';
import { Suspense } from '@suspensive/react';
import { notFound } from 'next/navigation';

import { QueryErrorBoundary } from '~/app/(mobile)/(private)/_components/query-error-boundary';
import { Header } from '~/components/layout';

import { TipBanner } from '../_components/tip-banner';
import { FormSection } from './form-section';
import { PlayerDeleteMenu } from './player-delete-menu';

type Props = {
  params: Promise<{ id: number }>;
};

const Page = async ({ params }: Props) => {
  const { id: _id } = await params;

  if (!_id || Number.isNaN(_id)) {
    notFound();
  }

  const id = Number(_id);

  return (
    <>
      <Header title="선수 수정" menu={<PlayerDeleteMenu id={id} />} arrow />

      <div className="column-between h-full overflow-hidden">
        <QueryErrorBoundary message="선수 정보를 불러오지 못했어요.">
          <Suspense
            fallback={
              <div className="center p-5">
                <Spinner size="lg" color="neutral" />
              </div>
            }
            clientOnly
          >
            <FormSection id={id} />
          </Suspense>
        </QueryErrorBoundary>
        <TipBanner />
      </div>
    </>
  );
};

export default Page;
