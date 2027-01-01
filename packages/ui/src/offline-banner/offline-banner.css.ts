import { componentStyle } from '../_styles/component-style';
import { tokens } from '../_styles/globals.css';
import { zIndex } from '../token/layout';

export const region = componentStyle({
  position: 'fixed',
  insetInline: 0,
  // 하단 내비게이션과 입력창을 가리지 않는다
  bottom: 'calc(env(safe-area-inset-bottom) + 88px)',
  zIndex: zIndex.overlay,
  display: 'flex',
  justifyContent: 'center',
  paddingInline: 20,
  pointerEvents: 'none',
});

export const banner = componentStyle({
  borderRadius: 999,
  backgroundColor: tokens.color.toast,
  color: tokens.color.white,
  paddingBlock: 10,
  paddingInline: 16,
  fontSize: 14,
  fontWeight: 500,
  lineHeight: 1.4,
  textAlign: 'center',
  wordBreak: 'keep-all',
});
