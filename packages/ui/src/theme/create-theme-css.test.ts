import { describe, expect, it } from 'vitest';

import { createThemeCss } from './create-theme-css';

describe('createThemeCss', () => {
  it('지정한 토큰만 CSS 변수로 재정의한다', () => {
    expect(
      createThemeCss({
        color: { white: '#fefefe', primary: { 600: 'red' } },
        zIndex: { modal: '2000' },
        app: { maxWidth: '480px' },
      }),
    ).toBe(
      ':root{--color-white:#fefefe;--color-primary-600:red;--z-index-modal:2000;--app-max-width:480px;}',
    );
  });

  it('값이 없는 토큰은 기본값을 유지한다', () => {
    expect(createThemeCss({ color: { white: undefined, primary: {} } })).toBe(':root{}');
  });

  it('정의되지 않은 토큰은 타입 오류이며 출력하지 않는다', () => {
    // @ts-expect-error 없는 토큰
    expect(createThemeCss({ color: { primary: { 650: 'red' } } })).toBe(':root{}');
  });
});
