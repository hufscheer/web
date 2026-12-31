'use client';

import { tokens, Typography } from '@hcc/ui';
import { useSuspenseQuery } from '@tanstack/react-query';

import { type GameStateType, gameQueries, leagueQueries } from '~/api';
import { GameCard } from '~/app/(mobile)/(private)/_components/game-card';

type Props = {
  id: number;
  state: GameStateType;
};

export const GameList = ({ id, state }: Props) => {
  const { data } = useSuspenseQuery(gameQueries.list({ league_id: id, state, size: 100 }));
  const { data: league } = useSuspenseQuery(leagueQueries.detail({ leagueId: id }));

  return (
    <div>
      <div className="border-b border-neutral-50 bg-white px-5 py-4">
        <Typography weight="semibold" lineHeight="none">
          {state === 'PLAYING' ? '진행 중' : state === 'FINISHED' ? '종료' : '예정'}
        </Typography>
      </div>

      {data.content.length > 0 && data.content[0]?.games?.length > 0 ? (
        data.content[0].games.map((game) => (
          <GameCard key={game.id}>
            <GameCard.Header {...game} leagueId={id} sportType={league.sportType} />
            <GameCard.TeamGroup>
              {game.gameTeams.map((team) => (
                <GameCard.Team key={team.gameTeamId} {...team} />
              ))}
            </GameCard.TeamGroup>
            <GameCard.Menu state={state} leagueId={id} id={game.id} sportType={league.sportType} />
          </GameCard>
        ))
      ) : (
        <Typography
          className="bg-white p-5 text-center"
          color={tokens.color.neutral[500]}
          fontSize={14}
          weight="medium"
          lineHeight="none"
        >
          경기 데이터가 없어요.
        </Typography>
      )}
    </div>
  );
};

export const GameListError = () => {
  return (
    <Typography
      className="bg-white p-5 text-center"
      color={tokens.color.neutral[500]}
      fontSize={14}
      weight="medium"
      lineHeight="none"
    >
      경기 데이터를 불러오는 중에 오류가 발생했어요.
    </Typography>
  );
};
