import { createGlobalTheme, createGlobalThemeContract, globalLayer } from '@vanilla-extract/css';

import { color } from '../token/color';
import { app, zIndex } from '../token/layout';

// Tailwind의 theme 레이어와 이름을 맞춰, 앱이 @layer base에서 토큰을 재정의할 수 있게 한다.
const themeLayer = globalLayer('theme');

// 토큰을 추가하면 Tailwind 클래스로 쓸 수 있도록 css/theme.css에도 연결한다.
const values = { color, zIndex, app };

// 변수 이름은 경로에서 만든다. 예: zIndex.modal은 --z-index-modal이 된다.
export const tokens = createGlobalThemeContract(values, (_, path) =>
  path.join('-').replace(/[A-Z]/g, (char) => `-${char.toLowerCase()}`),
);

createGlobalTheme(':root', tokens, { '@layer': themeLayer, ...values });
