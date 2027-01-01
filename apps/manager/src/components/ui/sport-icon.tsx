import type { ComponentProps } from 'react';

import { BasketballIcon, SportsAndOutdoorsIcon } from '@hcc/icons';

import type { SportType } from '~/api';

const ICON_BY_SPORT = {
  SOCCER: SportsAndOutdoorsIcon,
  BASKETBALL: BasketballIcon,
} satisfies Record<SportType, typeof SportsAndOutdoorsIcon>;

interface Props extends ComponentProps<typeof SportsAndOutdoorsIcon> {
  sport: SportType;
}

export const SportIcon = ({ sport, size = 16, ...props }: Props) => {
  const Icon = ICON_BY_SPORT[sport];
  return <Icon size={size} {...props} />;
};
