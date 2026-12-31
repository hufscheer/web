'use client';

import { usePrefetchQuery } from '@tanstack/react-query';
import { Fragment } from 'react';

import { type GameStateType, gameQueries, leagueQueries } from '~/api';
import { QueryErrorBoundary } from '~/app/(mobile)/(private)/_components/query-error-boundary';

import { GameList } from './game-list';
import { LeagueOverview } from './league-overview';

const STATES = ['PLAYING', 'SCHEDULED', 'FINISHED'] satisfies GameStateType[];

export const LeagueSections = ({ id }: { id: number }) => {
  // 한 경계 안에서는 앞 영역이 멈추면 뒤 영역의 조회가 늦게 시작하므로 함께 미리 받는다
  usePrefetchQuery(leagueQueries.detail({ leagueId: id }));
  usePrefetchQuery(gameQueries.list({ league_id: id, state: 'PLAYING', size: 100 }));
  usePrefetchQuery(gameQueries.list({ league_id: id, state: 'SCHEDULED', size: 100 }));
  usePrefetchQuery(gameQueries.list({ league_id: id, state: 'FINISHED', size: 100 }));

  return (
    // 경기 목록도 대회 정보를 쓴다. 대회 정보가 실패하면 영역마다가 아니라 한 번만 안내한다
    <QueryErrorBoundary message="대회 정보를 불러오는 중에 오류가 발생했어요.">
      <LeagueOverview id={id} />

      {STATES.map((state) => (
        <Fragment key={state}>
          <hr className="h-0.5 w-full shrink-0 border-none bg-neutral-50" />

          <QueryErrorBoundary message="경기 데이터를 불러오는 중에 오류가 발생했어요.">
            <GameList id={id} state={state} />
          </QueryErrorBoundary>
        </Fragment>
      ))}
    </QueryErrorBoundary>
  );
};
