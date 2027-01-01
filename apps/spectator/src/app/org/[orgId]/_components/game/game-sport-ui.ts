import type { ComponentType } from 'react';

import type { ScoreRecordType, SportType } from '~/api';

import { QuarterScoreToggle } from './banner/quarter-score-toggle';

type GameSportUI = {
  /** 점수판 아래에 붙는 종목 전용 영역 */
  BannerDetail: ComponentType<{ gameId: number }> | null;
  bannerSkeletonClassName: string;
  getScoreLabel: (record: ScoreRecordType) => string;
  foulLabel: string;
};

/** 경기 화면에서 종목마다 다른 부분. 종목 전용 컴포넌트를 불러오므로 다른 화면에서는 import하지 않는다 */
export const GAME_SPORT_UI = {
  SOCCER: {
    BannerDetail: null,
    bannerSkeletonClassName: 'h-[84px]',
    getScoreLabel: ({ assistPlayerName }) =>
      assistPlayerName ? `${assistPlayerName} 도움` : '득점',
    foulLabel: '',
  },
  BASKETBALL: {
    BannerDetail: QuarterScoreToggle,
    bannerSkeletonClassName: 'h-[120px]',
    getScoreLabel: ({ score, assistPlayerName }) => {
      if (score === 1) return '자유투';
      return assistPlayerName ? `${score}점슛 ${assistPlayerName} 도움` : `${score}점슛`;
    },
    foulLabel: '파울',
  },
} satisfies Record<SportType, GameSportUI>;
