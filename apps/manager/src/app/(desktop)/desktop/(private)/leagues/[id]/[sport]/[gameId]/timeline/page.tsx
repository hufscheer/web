import { notFound } from 'next/navigation';

import { QueryBoundary } from '~/app/(desktop)/_components/query-boundary';
import { parseSport } from '~/utils/sport';

import { GameConsole } from './_components/game-console';

type Props = {
  params: Promise<{ id: string; sport: string; gameId: string }>;
};

const Page = async ({ params }: Props) => {
  const { sport, gameId: rawGameId } = await params;
  const gameId = Number(rawGameId);
  const sportType = parseSport(sport);
  if (Number.isNaN(gameId)) notFound();

  return (
    <QueryBoundary>
      <GameConsole key={gameId} gameId={gameId} sportType={sportType} />
    </QueryBoundary>
  );
};

export default Page;
