# packages 작업 지침

`packages/*`를 만들거나 고치거나 삭제할 때 따른다.

## 패키지화 기준

- 코드는 앱의 `src/`에서 시작한다. spectator와 manager가 **지금** 함께 쓸 때만 패키지로 올린다.
- 옮길 곳은 기존 패키지에서 먼저 찾는다. 새 패키지는 기존 패키지의 경계에 맞지 않을 때만 만든다.
- 사용하는 앱이 하나로 줄면 그 앱의 `src/`로 되돌리고 패키지를 삭제한다. 사용처가 없는 export는 삭제한다.

## 패키지별 경계

- **`api-base`** — 공통 네트워크 레이어(fetcher, 헤더, QueryClient 설정). 앱 화면에 의존하는 로직은 앱의 `src/api/`에 둔다.
- **`icons`** — 공유 아이콘. 앱에서 임시 아이콘을 정의하지 않고 여기에 추가한다.
- **`ui`** — 재사용 UI 프리미티브·컴포넌트. 앱별 문구와 도메인 의존 props는 앱에서 조립할 때 넣는다. 디자인 토큰도 여기서 제공한다. 값은 `src/token/`에만 두고, `src/_styles/globals.css.ts`가 CSS 변수로 만들며, `css/theme.css`에서 Tailwind 클래스로 연결한다. 컴포넌트는 `token/color`를 직접 쓰지 않고 `globals.css.ts`의 `tokens`를 쓴다. `body` 같은 전역 스타일은 앱의 `globals.css`에 둔다.
- **`toolkit`** — 두 앱이 함께 쓰는 순수 함수. React에 의존하지 않는다.

## 빌드

- 앱은 `dist`를 import한다. 패키지 소스를 고치면 `pnpm turbo build --filter='./packages/*'`를 실행해야 앱에 반영된다.
- 출력은 ESM 전용이다.
- `api-base`, `icons`, `toolkit`은 `@hcc/rolldown-config`(`tooling/rolldown-config`)를 공유한다. `ui`는 vanilla-extract와 Storybook 때문에 Vite를 쓴다.
- `preserveModules`를 유지한다. 파일을 하나로 합치면 `'use client'`가 서버 전용 모듈(`api-base`의 `getQueryClient`)까지 번지거나 사라진다.
- 런타임에 import하는 패키지는 `dependencies`나 `peerDependencies`에 적는다. 여기에 없으면 `dist`에 함께 번들된다.

## 아이콘 추가

1. `icons/src/components/{brand,semantic}/`에 컴포넌트를 만든다.
2. 같은 폴더의 `index.ts`에서 export한다.
3. 패키지를 빌드한다.
