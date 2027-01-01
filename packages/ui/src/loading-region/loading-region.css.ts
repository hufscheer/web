import { keyframes } from '@vanilla-extract/css';

import { componentStyle } from '../_styles/component-style';

const fadeIn = keyframes({
  from: { opacity: 0 },
});

// 자리는 바로 차지하고 모양만 늦게 보인다. 응답이 빠르면 스켈레톤이 번쩍이지 않는다
export const loadingRegion = componentStyle({
  position: 'relative',
  animation: `${fadeIn} 200ms ease-out 200ms both`,
});

export const label = componentStyle({
  position: 'absolute',
  width: 1,
  height: 1,
  overflow: 'hidden',
  clipPath: 'inset(50%)',
  whiteSpace: 'nowrap',
});
