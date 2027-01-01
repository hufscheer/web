'use client';

import type { ComponentType } from 'react';

import type { SportType } from '~/api';

import { useSport } from '~/hooks/useSport';

import { BasketballTimelineClient } from './basketball/basketball-timeline-client';
import { SoccerTimelineClient } from './soccer/soccer-timeline-client';

interface Props {
  leagueId: number;
  gameId: number;
}

const TIMELINE_CLIENT_BY_SPORT = {
  SOCCER: SoccerTimelineClient,
  BASKETBALL: BasketballTimelineClient,
} satisfies Record<SportType, ComponentType<Props>>;

export const TimelineClient = (props: Props) => {
  const Client = TIMELINE_CLIENT_BY_SPORT[useSport()];
  return <Client {...props} />;
};
