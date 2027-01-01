import type { ComponentProps } from 'react';

import { BasketballIcon, SportsAndOutdoorsIcon } from '@hcc/icons';

import type { SportType } from '~/api';

import { useSport } from '~/hooks/useSport';

const BALL_ICON_BY_SPORT = {
  SOCCER: SportsAndOutdoorsIcon,
  BASKETBALL: BasketballIcon,
} satisfies Record<SportType, typeof SportsAndOutdoorsIcon>;

export const BallIcon = (props: ComponentProps<typeof SportsAndOutdoorsIcon>) => {
  const Icon = BALL_ICON_BY_SPORT[useSport()];
  return <Icon {...props} />;
};
