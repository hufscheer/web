# CLAUDE.md

Claude Code가 이 레포지토리에서 작업할 때 참고하는 단일 지침 문서. 작업 시작 전 이 문서와 [`.claude/rules/domain.md`](.claude/rules/domain.md)의 도메인 용어를 먼저 숙지한다.

## Project overview

훕치치(hcc) — 한국외대 스포츠 경기 중계 플랫폼. 매니저가 대회·게임을 운영하고 관객이 실시간 관람·응원하는 서비스.

- **Monorepo**: Turborepo + pnpm (`pnpm@10`, `node >= 20`)
- **Frontend**: React 19, Next.js 16 (App Router), TypeScript
- **Styling**: 앱은 Tailwind CSS 4, `@hcc/ui`는 vanilla-extract(일부 기존 컴포넌트는 CSS Modules)
- **Data**: TanStack Query(버전은 pnpm `catalog`), `ky`(`@hcc/api-base` 경유), 실시간 갱신은 STOMP WebSocket(`@stomp/stompjs`)
- **Tooling**: oxlint, oxfmt, Vitest(`packages/api-base`, `packages/toolkit`, `apps/manager`)
- **Deploy**: Vercel

> **대회(League) · 게임(Game) · 응원톡(CheerTalk) 같은 도메인 명사가 등장하면** `.claude/rules/domain.md`에서 정의를 먼저 확인한다. 영문 표기는 코드·타입·라우트에 그대로 사용된다.

## Workspace layout

### Apps (`apps/`)

- **`spectator`** — 관객용 앱. 실시간 경기 정보 조회·응원톡·응원횟수. **읽기 중심**이며 운영/관리 기능은 넣지 않는다.
- **`manager`** — 매니저용 대시보드. 모바일 화면(`src/app/(mobile)`)과 `/desktop` 경로의 데스크톱 화면(`src/app/(desktop)`)이 있다. 대회·게임 생성, 라인업·점수·타임라인 입력. 관객 전용 읽기 최적화 기능은 넣지 않는다.

### Packages (`packages/` → 패키지명 `@hcc/*`)

두 앱이 함께 쓰는 코드: `api-base`(네트워크), `icons`, `ui`(컴포넌트·디자인 토큰), `toolkit`(순수 함수). 패키지를 추가·수정·삭제하거나 코드를 패키지로 옮기기 전에 [`packages/CLAUDE.md`](packages/CLAUDE.md)를 읽는다. 패키지화 기준, 패키지별 경계, 빌드 규칙, 아이콘 추가 절차가 있다.

## Working principles

- 요청된 도메인 범위 안에서만 변경한다. 무관 파일은 건드리지 않는다.
- 로직은 앱의 `src/`에 둔다. spectator와 manager가 실제로 함께 쓸 때만 `packages/*`로 옮긴다.
- `src/api`의 쿼리, mutation 정의를 추가하거나 고치기 전에 [`.claude/rules/api.md`](.claude/rules/api.md)를, 화면과 훅에서 조회하거나 저장하기 전에 [`.claude/rules/api-usage.md`](.claude/rules/api-usage.md)를 읽고 따른다.
- 데이터를 조회하는 화면을 추가하거나 고치기 전에 [`.claude/rules/async-ui.md`](.claude/rules/async-ui.md)를 읽고 따른다. `Suspense`, 오류 경계, 스켈레톤, 재시도 규칙이 있다.
- 재사용 컴포넌트는 `@hcc/ui`에 두고, 앱별 화면은 그걸 조립해 구성한다. manager 데스크톱도 같다. 데스크톱의 기존 자체 컴포넌트(`_components/ui`)는 [#663](https://github.com/hufscheer/web/issues/663)에서 옮기는 중이므로, 새 화면은 `@hcc/ui`에 있는 것을 쓰고 같은 역할의 컴포넌트를 새로 만들지 않는다.

## Code conventions

### TypeScript

- 컴포넌트 props 타입은 `interface`, 그 밖의 타입은 모두 `type`으로 선언한다. 기존 코드에는 어긋난 선언이 남아 있고 별도 작업에서 바꾼다. oxlint로는 이 구분을 강제할 수 없으므로 리뷰에서 확인한다.
- `enum` 대신 `as const` 객체 맵을 사용한다.
- 타입 검증은 `satisfies` 연산자.
- `any`·무분별한 assertion 금지. 타입을 모르면 `unknown`으로 받고 좁힌다.

### Naming

- 불리언·상태 변수: `isLoading`, `hasError` 등 보조동사 prefix.
- 이벤트 핸들러: `handle` prefix (`handleClick`, `handleSubmit`).
- 디렉터리와 컴포넌트 파일: kebab-case (`team-filter/`, `score-badge.tsx`). 기존 PascalCase 파일은 새 파일의 기준이 아니다.
- 훅 파일: 훅 이름 그대로 camelCase (`useSocket.ts`).
- named export를 쓴다. default export는 Next.js 규약 파일(`page.tsx`, `layout.tsx`, `proxy.ts` 등), 설정·Storybook 파일, `lazy()`로 불러오는 컴포넌트에만 쓴다.

### Imports

- 상대 경로는 같은 폴더(`./`)와 바로 상위 폴더(`../`)의 하위 모듈까지만 허용한다. 예: `./timeline`, `../_components/game-card`.
- 2단계 이상 올라가는 경로(`../../`)는 금지한다. `~/`(= 해당 앱·패키지의 `src/`) 절대 경로를 사용한다. 동적 `import()`도 동일하다.
- `apps/*`와 `packages/*`의 정적 import는 oxlint `no-restricted-imports`가 error로 검사한다. 동적 `import()`는 검사하지 못하므로 직접 확인한다.

### React 19 / Next.js 16

- **Server Component 기본.** `'use client'`는 상호작용이 필요한 리프에만 둔다.
- 비동기 런타임 API는 `await` 필수: `cookies()`, `headers()`, `draftMode()`, `params`, `searchParams`.
- manager 모바일 폼은 `react-hook-form`을 쓴다.
- spectator의 URL 쿼리 상태는 `nuqs`로 관리한다. manager에는 `nuqs`가 없다.
- 로딩·에러 상태는 Suspense와 Error Boundary로 선언적으로 처리한다. 영역마다 오류 경계를 바깥에, `Suspense`를 안쪽에 둔다.
- 요청 인터셉션 파일은 두 앱 모두 `src/proxy.ts`다 (Next 16 규약, default export 이름은 `proxy`).

### Styling

- 토큰·테마 변수는 `@hcc/ui`에서. 하드코딩된 hex·px 지양.
- 컴포넌트는 모바일 레이아웃을 기본값으로 설계한다 (manager의 `/desktop` 화면은 예외).

### UX states

- 신규 기능은 **empty / loading / error** 세 상태를 모두 설계한다. 조회 실패를 empty로 보여 주지 않는다.
- 실시간 점수·쿼터·타임라인 데이터는 결측·지연·중복에 방어적으로 대응한다.

## Branch & commit

- `dev`는 QA, `wip-v2`는 운영 브랜치이자 기본 브랜치다.
- 작업 브랜치는 `dev`로 PR을 올린다. 운영 긴급 수정(`hotfix`)만 `wip-v2`로 바로 올린다. 운영 반영은 `dev` → `wip-v2` PR로 한다. `wip-v2`에 직접 올린 변경은 `.github/workflows/sync-qa.yml`이 `dev`에 자동으로 병합한다.
- 커밋 타입은 Conventional Commits에 `release`(운영 반영)와 `hotfix`(운영 긴급 수정)를 더해 쓴다. 예: `fix(manager): ...`

## Validation

레포지토리 루트에서 실행한다.

| 목적 | 명령 |
| --- | --- |
| 빌드 | `pnpm build` (앱 하나만: `pnpm build:manager`, `pnpm build:spectator`) |
| dev 서버 | `pnpm dev:manager`, `pnpm dev:spectator` |
| 린트 (타입 인지 규칙 포함) | `pnpm lint` (앱 하나만: `pnpm turbo lint --filter=manager -- --type-aware`) |
| 린트 자동 수정, 포맷 | `pnpm lint:fix`, `pnpm format` |
| 레포 규칙 검사 | `pnpm lint:repo` |
| 타입 검사 | `pnpm typecheck` |
| 단위 테스트 | `pnpm test:run` |

### Pre-commit 체크리스트

- `pnpm lint`, `pnpm lint:repo`, `pnpm typecheck`, `pnpm test:run`이 모두 통과하는가.
- 공유 패키지를 수정했다면 spectator와 manager 양쪽 영향을 확인했는가.
- UI를 바꿨다면 실제 화면을 눈으로 확인했는가. spectator와 manager 모바일은 모바일 폭에서, manager 데스크톱은 `/desktop`에서 본다.

### 규칙과 강제 수단

CI(`.github/workflows/ci.yml`)는 PR마다 `pnpm lint`, `pnpm lint:repo`, `pnpm typecheck`, `pnpm test:run`을 실행한다. 커밋 훅은 스테이징된 파일에 oxlint와 oxfmt만 돌리므로, 처리하지 않은 Promise 같은 타입 인지 규칙은 `pnpm lint`와 CI에서만 걸린다. CI는 포맷을 검사하지 않는다.

| 규칙 | 강제 수단 |
| --- | --- |
| spectator 종목 트리(`apps/spectator/src/app/org/[orgId]/<sport>/`)에는 종목별 파일만 둔다. 모든 종목에서 똑같은 코드는 `apps/spectator/src/app/org/[orgId]/_components/`(또는 `_hooks/`)에 둔다. | `scripts/check-sport-duplicates.mjs` (`pnpm lint:repo`, lint-staged, CI) |
| 화면에서 종목 이름을 비교하지 않는다(`sportType === 'SOCCER'`, `isBasketball`). 값 차이는 `satisfies Record<SportType, …>` 설정에, UI·동작 차이는 종목별 컴포넌트에 두고 설정에서 고른다. 서버 값으로 구분되면 `record.type`으로 분기한다. `[sport]`의 `page.tsx`는 파라미터 검증과 조립만 한다. 새 코드에 적용하며, 기존 위반은 [#664](https://github.com/hufscheer/web/issues/664)에서 고친다. | `Record`에서 빠진 종목은 `pnpm typecheck` (CI). 종목 이름 비교와 page 역할은 아직 잡는 도구가 없어 리뷰에서 확인(비교 검사는 #664에서 추가 예정). |
| `src/api/<도메인>/types.ts`의 필드 이름을 바꾸면 두 종목 트리의 모든 사용처를 함께 고친다. | `pnpm typecheck` (CI) |
| spectator 링크는 조직을 유지한다. URL은 `~/constants/routes`의 `routes`로 만들고 문자열 리터럴로 만들지 않는다. | 조직 화면용 `routes.*` 헬퍼는 타입으로 `orgId`를 요구한다. 리터럴 사용은 리뷰에서 확인. |
| 앱에서는 `ky`를 직접 import하지 않고, API 코드는 `~/api`에서만 가져온다([`.claude/rules/api-usage.md`](.claude/rules/api-usage.md)). | oxlint `no-restricted-imports` (`pnpm lint`, CI) |
| `Suspense`에는 `fallback`을 주고, 한 함수에서 `useSuspenseQuery`를 이어 부르지 않는다. mutation 정의를 펼친 뒤 `onSuccess`를 덮어쓰지 않는다. | oxlint `hcc/*` (`scripts/oxlint-plugin-hcc.mjs`, `pnpm lint`, CI) |
| 화면에서 `error.response`의 본문을 읽지 않는다. 서버 문구는 `HTTPError.userMessage`를, 저장 실패 문구는 앱의 `src/utils/http-error.ts`를 쓴다([`.claude/rules/api-usage.md`](.claude/rules/api-usage.md)). | 강제 수단 없음. 리뷰에서 확인. |
| manager의 세션 만료(401) 처리는 `apps/manager/src/api/fetcher.ts` 한 곳에 둔다. 화면별 토큰 검사를 추가하지 않는다. | 강제 수단 없음. 리뷰에서 확인. |
| 콘솔 출력은 `console.warn`·`console.error`만 쓴다. 훅은 조건문·반복문 밖에서 호출한다. | oxlint `no-console`, `rules-of-hooks` (`pnpm lint`, CI) |
| 커밋 메시지는 Conventional Commits를 따른다. | commitlint (`commit-msg` 훅) |
| `src/api/<도메인>/types.ts`의 필드를 바꾸기 전에 API 문서에서 응답 형태를 확인한다. 서버와 달라도 타입은 컴파일된다. | 강제 수단 없음(타입을 생성할 API 스키마가 없음). 판단. |

## 추가 참고

`.claude/rules/`의 문서는 `paths`에 맞는 파일을 읽거나 고칠 때 자동으로 로드된다. 로드되지 않았으면 직접 읽는다.

- 도메인 용어·엔티티 관계: [`.claude/rules/domain.md`](.claude/rules/domain.md)
- API 정의 규칙: [`.claude/rules/api.md`](.claude/rules/api.md)
- API 사용 규칙: [`.claude/rules/api-usage.md`](.claude/rules/api-usage.md)
- 로딩과 오류 UI 규칙: [`.claude/rules/async-ui.md`](.claude/rules/async-ui.md)
- 화면 변경을 dev API로 확인할 때: `.claude/skills/`의 `verify-manager`, `verify-spectator`
- 디자인·Next.js·React 성능 작업: `.agents/skills/`의 해당 skill을 먼저 읽는다.
