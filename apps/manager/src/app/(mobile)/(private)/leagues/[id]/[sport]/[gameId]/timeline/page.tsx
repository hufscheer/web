import { ErrorBoundary, Suspense } from '@suspensive/react';
import { notFound } from 'next/navigation';

import { PageSpinner } from '~/app/(mobile)/(private)/_components/page-spinner';
import { QueryErrorBoundary } from '~/app/(mobile)/(private)/_components/query-error-boundary';
import { TimelineDeleteMenu } from '~/app/(mobile)/(private)/leagues/[id]/_components/timeline/timeline-delete';
import { TimelineDeleteProvider } from '~/app/(mobile)/(private)/leagues/[id]/_components/timeline/timeline-delete-context';
import { Header } from '~/components/layout';
import { parseSport } from '~/utils/sport';

import { TimelineClient } from './_components/timeline-client';

type Props = {
  params: Promise<{ id: string; sport: string; gameId: string }>;
};

const Page = async ({ params }: Props) => {
  const { id: _leagueId, sport, gameId: _gameId } = await params;
  parseSport(sport);

  const leagueId = Number(_leagueId);
  const gameId = Number(_gameId);

  if (Number.isNaN(leagueId) || Number.isNaN(gameId)) notFound();

  return (
    <TimelineDeleteProvider>
      <div className="flex min-h-[100dvh] flex-col bg-white">
        <Header
          title="경기 진행"
          menu={
            <ErrorBoundary fallback={<div>오류</div>}>
              <Suspense clientOnly fallback={null}>
                <TimelineDeleteMenu />
              </Suspense>
            </ErrorBoundary>
          }
          arrow
        />
        <div className="flex-1 overflow-y-auto">
          <QueryErrorBoundary message="타임라인을 불러오는 중에 오류가 발생했어요.">
            <Suspense clientOnly fallback={<PageSpinner />}>
              <TimelineClient key={gameId} leagueId={leagueId} gameId={gameId} />
            </Suspense>
          </QueryErrorBoundary>
        </div>
      </div>
    </TimelineDeleteProvider>
  );
};

export default Page;
