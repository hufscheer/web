import { notFound } from 'next/navigation';

import { QueryBoundary } from '~/app/(desktop)/_components/query-boundary';
import { parseSport } from '~/utils/sport';

import { GameEdit } from './_components/game-edit';

type Props = { params: Promise<{ id: string; sport: string; gameId: string }> };

const GameEditPage = async ({ params }: Props) => {
  const { id, sport, gameId: rawGameId } = await params;
  const leagueId = Number(id);
  const gameId = Number(rawGameId);
  const sportType = parseSport(sport);
  if (!Number.isFinite(leagueId) || !Number.isFinite(gameId)) notFound();

  return (
    <QueryBoundary>
      <GameEdit leagueId={leagueId} gameId={gameId} sportType={sportType} />
    </QueryBoundary>
  );
};

export default GameEditPage;
