import { createThemeCss, type Theme } from './create-theme-css';

export interface ThemeStyleProps {
  theme?: Theme;
}

// 빌드가 이 모듈에 styles.css import를 넣는다(vite.config.ts).
export const ThemeStyle = ({ theme }: ThemeStyleProps) => {
  if (!theme) return null;

  const css = createThemeCss(theme);

  // href와 precedence가 있으면 React가 <head>로 옮겨, 본문보다 먼저 적용된다. href에는 공백을 쓸 수 없다.
  return (
    <style href={encodeURIComponent(css)} precedence="hcc-theme">
      {css}
    </style>
  );
};
