'use client';

import { useGameCheerTalkSocket } from '~/app/org/[orgId]/_hooks/useGameCheerTalkSocket';
import { useGameTimelineSync } from '~/app/org/[orgId]/_hooks/useGameTimelineSync';

type Props = {
  gameId: number;
};

export const GameLiveSync = ({ gameId }: Props) => {
  useGameTimelineSync(gameId);
  useGameCheerTalkSocket(gameId);

  return null;
};
