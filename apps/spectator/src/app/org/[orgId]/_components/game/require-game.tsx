'use client';

import { useSuspenseQuery } from '@tanstack/react-query';

import { gameQueries } from '~/api';

/**
 * 경기 정보는 점수판, 응원 수, 탭이 모두 쓴다. 받지 못하면 영역마다가 아니라 바깥 경계에서 한 번만 안내한다.
 * 다시 시도할 때 다른 영역보다 먼저 조회를 시작하도록 맨 앞에 둔다.
 */
export const RequireGame = ({ gameId }: { gameId: number }) => {
  useSuspenseQuery(gameQueries.detail({ gameId }));
  return null;
};
