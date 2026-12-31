import { createGlobalTheme, globalLayer, globalStyle } from '@vanilla-extract/css';

import { tokens, values } from './contract';

// Tailwind와 레이어 이름과 순서를 맞춘다. 앱은 ThemeStyle로 토큰을 재정의할 수 있고,
// components에 둔 스타일은 Tailwind 클래스로 덮어쓸 수 있다.
const themeLayer = globalLayer('theme');
const baseLayer = globalLayer('base');
// 하위 레이어라서 CSS를 불러오는 순서와 관계없이 앱의 @layer base가 우선한다.
const defaultLayer = globalLayer({ parent: baseLayer }, 'hcc');

createGlobalTheme(':root', tokens, { '@layer': themeLayer, ...values });

globalStyle('html, body', {
  '@layer': { [defaultLayer]: { height: '100%' } },
});

globalStyle('body', {
  '@layer': {
    [defaultLayer]: {
      display: 'flex',
      flexDirection: 'column',
      minHeight: '100%',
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

// Tailwind 초기화 스타일(* { padding: 0 })보다 우선하도록 하위 레이어에 넣지 않는다.
globalStyle('body', {
  '@layer': { [baseLayer]: { paddingBottom: 'env(safe-area-inset-bottom)' } },
});

export { tokens };
