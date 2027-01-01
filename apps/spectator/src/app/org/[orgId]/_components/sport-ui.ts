import { BasketballIcon, SportsAndOutdoorsIcon } from '@hcc/icons';

import type { SportType } from '~/api';

type SportUI = {
  BallIcon: typeof SportsAndOutdoorsIcon;
};

/** 여러 폴더가 함께 쓰는 종목별 UI. 한 폴더 안에서만 쓰면 쓰는 파일에 둔다(.claude/rules/sport.md) */
export const SPORT_UI = {
  SOCCER: { BallIcon: SportsAndOutdoorsIcon },
  BASKETBALL: { BallIcon: BasketballIcon },
} satisfies Record<SportType, SportUI>;
