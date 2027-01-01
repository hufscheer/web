import { BasketballIcon, SportsAndOutdoorsIcon } from '@hcc/icons';

import type { SportType } from '~/api';

export const BALL_ICON = {
  SOCCER: SportsAndOutdoorsIcon,
  BASKETBALL: BasketballIcon,
} satisfies Record<SportType, typeof SportsAndOutdoorsIcon>;
