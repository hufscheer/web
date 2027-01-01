'use client';

import { usePrefetchInfiniteQuery, usePrefetchQuery } from '@tanstack/react-query';

import { gameQueries } from '~/api';
import { CheerTalkList } from '~/app/org/[orgId]/_components/game/cheer-talk/cheer-talk-list';
import { useCheerTalkStream } from '~/app/org/[orgId]/_hooks/useCheerTalkStream';

import { CheerTalkTimeline } from './cheer-talk-timeline';

interface Props {
  gameId: number;
}

export const CheerTalk = ({ gameId }: Props) => {
  // 아래 훅과 CheerTalkTimeline 이 차례로 기다리므로 함께 미리 받는다
  usePrefetchInfiniteQuery(gameQueries.cheertalk({ gameId }));
  usePrefetchQuery(gameQueries.timeline({ gameId }));
  const stream = useCheerTalkStream(gameId);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex-shrink-0">
        <CheerTalkTimeline gameId={gameId} />
      </div>

      <CheerTalkList gameId={gameId} {...stream} />
    </div>
  );
};
