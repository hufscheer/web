import { useSocket } from '@hcc/api-base';
import { useQueryClient } from '@tanstack/react-query';
import { throttle } from 'es-toolkit/function';
import { useEffect, useMemo } from 'react';

import { type CheerTalkType, gameQueries } from '~/api';

const SOCKET_BUFFER_LIMIT = 200;
// 응원톡이 몰리면 한 건마다 목록 전체를 다시 그리지 않도록 묶어서 넣는다
const FLUSH_INTERVAL_MS = 200;

/**
 * 응원톡 알림을 받아 캐시에 쌓는다. 응원 탭은 다른 탭으로 옮기면 사라지므로 경기 화면이 열려 있는 동안
 * 살아 있는 곳(GameLiveSync)에서 부른다.
 */
export const useGameCheerTalkSocket = (gameId: number) => {
  const queryClient = useQueryClient();

  const receive = useMemo(() => {
    let received: CheerTalkType[] = [];
    const flush = throttle(() => {
      const talks = received;
      received = [];
      queryClient.setQueryData(gameQueries.cheertalkLive({ gameId }).queryKey, (prev = []) =>
        [...prev, ...talks].slice(-SOCKET_BUFFER_LIMIT),
      );
    }, FLUSH_INTERVAL_MS);

    return {
      add: (talk: CheerTalkType) => {
        received.push(talk);
        flush();
      },
      flush,
    };
  }, [queryClient, gameId]);

  useEffect(() => () => receive.flush.flush(), [receive]);

  useSocket<CheerTalkType>({
    url: process.env.NEXT_PUBLIC_SOCKET_URL || '',
    destination: `/topic/games/${gameId}`,
    callback: receive.add,
    // 끊긴 동안의 응원톡은 알림이 오지 않는다
    onReconnect: () =>
      queryClient.invalidateQueries({ queryKey: gameQueries.cheertalk({ gameId }).queryKey }),
  });

  // 경기 화면을 나가면 알림을 받지 못한다. 다시 들어올 때 목록을 새로 받게 한다
  useEffect(
    () => () => {
      void queryClient.invalidateQueries({
        queryKey: gameQueries.cheertalk({ gameId }).queryKey,
        refetchType: 'none',
      });
    },
    [queryClient, gameId],
  );
};
