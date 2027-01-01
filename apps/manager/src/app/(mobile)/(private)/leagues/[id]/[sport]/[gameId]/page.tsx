import { notFound } from 'next/navigation';

import { FormSection } from '~/app/(mobile)/(private)/leagues/[id]/_components/game-edit/form-section';
import { GameDeleteMenu } from '~/app/(mobile)/(private)/leagues/[id]/_components/game-edit/game-delete-menu';
import { Header } from '~/components/layout';
import { parseSport } from '~/utils/sport';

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
    <>
      <Header
        title="경기 수정"
        menu={<GameDeleteMenu leagueId={leagueId} gameId={gameId} />}
        arrow
      />

      <div className="column-between h-full overflow-hidden">
        <FormSection leagueId={leagueId} gameId={gameId} />
      </div>
    </>
  );
};

export default Page;
