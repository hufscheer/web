import type { ComponentProps, ReactNode } from 'react';

import { cn } from '~/utils/cn';

interface ScreenProps extends ComponentProps<'div'> {
  /** 화면 높이에 고정하고 내부 영역만 스크롤한다. */
  fixed?: boolean;
  /** 하단 고정 바. `navbar-height`만큼 본문 여백을 확보한다. */
  bottomBar?: ReactNode;
}

/** 화면의 높이, 배경, 하단 Safe Area를 결정하는 최상위 틀. 세로 패딩은 안쪽 요소에 준다. */
export const Screen = ({ fixed, bottomBar, className, children, ...props }: ScreenProps) => {
  return (
    <div
      className={cn(
        'relative flex flex-col bg-white',
        fixed ? 'h-dvh' : 'min-h-dvh',
        bottomBar ? 'pb-navbar-height' : 'pb-safe-bottom',
        className,
      )}
      {...props}
    >
      {children}
      {bottomBar}
    </div>
  );
};
