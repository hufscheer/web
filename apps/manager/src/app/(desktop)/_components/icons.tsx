import type { ComponentProps, ComponentType } from 'react';

import {
  BasketballIcon as BaseBasketballIcon,
  FoulIcon as BaseFoulIcon,
  TradeIcon as BaseTradeIcon,
} from '@hcc/icons';

import { cn } from '~/utils/cn';

export * from '@hcc/icons';

type IconProps = ComponentProps<typeof BaseTradeIcon>;

// 패키지 아이콘 몇 개는 모바일 디자인대로 기본색이 있다. 데스크탑은 전부 글자 색을 따른다
const followTextColor = (Icon: ComponentType<IconProps>, displayName: string) => {
  const Wrapped = ({ className, ...props }: IconProps) => (
    <Icon
      color="inherit"
      {...props}
      className={cn('[&_[data-backing]]:fill-none [&_path]:text-inherit', className)}
    />
  );
  Wrapped.displayName = displayName;
  return Wrapped;
};

export const BasketballIcon = followTextColor(BaseBasketballIcon, 'BasketballIcon');
export const FoulIcon = followTextColor(BaseFoulIcon, 'FoulIcon');
export const TradeIcon = followTextColor(BaseTradeIcon, 'TradeIcon');
