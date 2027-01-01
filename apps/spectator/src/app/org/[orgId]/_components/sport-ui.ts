import { BasketballIcon, SportsAndOutdoorsIcon } from '@hcc/icons';

import type { SportType } from '~/api';

type SportUI = {
  BallIcon: typeof SportsAndOutdoorsIcon;
};

/** 여러 화면이 함께 쓰는 종목별 UI. 한 화면에서만 쓰면 그 화면 폴더의 `*-sport-ui.ts`에 둔다 */
export const SPORT_UI = {
  SOCCER: { BallIcon: SportsAndOutdoorsIcon },
  BASKETBALL: { BallIcon: BasketballIcon },
} satisfies Record<SportType, SportUI>;
