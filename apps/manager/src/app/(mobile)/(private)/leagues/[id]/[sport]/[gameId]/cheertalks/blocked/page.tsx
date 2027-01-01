import { Spinner } from '@hcc/ui';
import { Suspense } from '@suspensive/react';
import { notFound } from 'next/navigation';

import { QueryErrorBoundary } from '~/app/(mobile)/(private)/_components/query-error-boundary';
import { BlockedList } from '~/app/(mobile)/(private)/leagues/[id]/_components/game-cheertalk/blocked-list';
import { Header } from '~/components/layout';
import { parseSport } from '~/utils/sport';

type Props = {
  params: Promise<{ id: string; sport: string; gameId: string }>;
};

const Page = async ({ params }: Props) => {
  const { id: _id, sport, gameId: _gameId } = await params;
  parseSport(sport);

  if (!_gameId || Number.isNaN(Number(_gameId))) notFound();
  if (!_id || Number.isNaN(Number(_id))) notFound();
  const gameId = Number(_gameId);
  const leagueId = Number(_id);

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
            <BlockedList gameId={gameId} leagueId={leagueId} />
          </Suspense>
        </QueryErrorBoundary>
      </div>
    </>
  );
};

export default Page;
