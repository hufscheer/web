import { createGlobalTheme, globalLayer, globalStyle } from '@vanilla-extract/css';

import { tokens, values } from './contract';

// Tailwind와 레이어 이름과 순서를 맞춘다. 앱은 @layer base에서 토큰을 재정의할 수 있고,
// components에 둔 스타일은 Tailwind 클래스로 덮어쓸 수 있다.
const themeLayer = globalLayer('theme');
const baseLayer = globalLayer('base');

createGlobalTheme(':root', tokens, { '@layer': themeLayer, ...values });

// 레이어 안에 있으므로 앱의 globals.css에서 @layer base로 덮어쓸 수 있다.
globalStyle('html, body', {
  '@layer': { [baseLayer]: { height: '100%' } },
});

globalStyle('body', {
  '@layer': {
    [baseLayer]: {
      display: 'flex',
      flexDirection: 'column',
      minHeight: '100%',
      paddingBottom: 'env(safe-area-inset-bottom)',
      fontFamily: [
        "'Pretendard Variable'",
        'Pretendard',
        '-apple-system',
        'BlinkMacSystemFont',
        'system-ui',
        'Roboto',
        "'Helvetica Neue'",
        "'Segoe UI'",
        "'Apple SD Gothic Neo'",
        "'Noto Sans KR'",
        "'Malgun Gothic'",
        "'Apple Color Emoji'",
        "'Segoe UI Emoji'",
        "'Segoe UI Symbol'",
        'sans-serif',
      ].join(', '),
      textRendering: 'optimizeLegibility',
      WebkitFontSmoothing: 'antialiased',
      WebkitTextSizeAdjust: '100%',
      MozOsxFontSmoothing: 'grayscale',
      overflowX: 'hidden',
      overflowY: 'scroll',
      scrollbarGutter: 'stable',
      backgroundColor: tokens.color.neutral[50],
    },
  },
});

export { tokens };
