import { createGlobalThemeContract } from '@vanilla-extract/css';

import { color } from '../token/color';
import { app, zIndex } from '../token/layout';

export const values = { color, zIndex, app };

// 변수 이름은 경로에서 만든다. 예: zIndex.modal은 --z-index-modal이 된다.
export const tokens = createGlobalThemeContract(values, (_, path) =>
  path.join('-').replace(/[A-Z]/g, (char) => `-${char.toLowerCase()}`),
);
