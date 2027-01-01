'use client';

import type { ComponentType } from 'react';

import type { SportType } from '~/api';

import { useSport } from '~/hooks/useSport';

import { QuarterScoreToggle } from './quarter-score-toggle';

interface Props {
  gameId: number;
}

const BANNER_DETAIL_BY_SPORT = {
  SOCCER: null,
  BASKETBALL: QuarterScoreToggle,
} satisfies Record<SportType, ComponentType<Props> | null>;

/** 점수판 아래에 붙는 종목 전용 영역 */
export const BannerDetail = ({ gameId }: Props) => {
  const Detail = BANNER_DETAIL_BY_SPORT[useSport()];
  return Detail && <Detail gameId={gameId} />;
};
