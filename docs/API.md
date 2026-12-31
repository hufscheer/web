# API 레이어 규칙

`packages/api-base`와 각 앱의 `src/api/`를 고칠 때 따른다. 두 앱의 구조와 규칙은 같다.

## 구조

| 위치 | 역할 |
| --- | --- |
| `packages/api-base` | fetcher 생성, QueryClient 기본 옵션, `HTTPError` 재수출 |
| `src/api/fetcher.ts` | 앱의 기본 URL과 공통 응답 처리(manager의 401). `src/api` 안에서만 쓴다 |
| `src/api/<도메인>/queries.ts` | 쿼리 정의(`gameQueries`)와 그 정의를 쓰는 조회 훅, 서버용 `fetch*` 함수 |
| `src/api/<도메인>/mutations.ts` | 요청 함수와 mutation 훅 |
| `src/api/<도메인>/types.ts` | 요청·응답 타입 |
| `src/api/index.ts` | 앱에 공개하는 이름 |

- 도메인 폴더는 `games`, `leagues`, `teams`, `players`처럼 서버 자원의 복수형 kebab-case다. 엔드포인트가 아니라 바꾸는 자원을 기준으로 고른다. 예를 들어 라인업은 `game-teams/...`로 요청해도 `games`에 둔다.
- 한 파일에 주제가 섞여 길어지면 `<주제>-` 접두사로 나눈다(`games/lineup-mutations.ts`, `games/timeline-types.ts`). 훅마다 파일을 만들지 않는다.
- 여러 도메인이 쓰는 보조 함수만 `src/api` 바로 아래에 둔다(`pagination.ts`). 한 도메인만 쓰면 그 도메인 파일에 둔다.
- 새 파일은 `src/api/index.ts`에 추가한다. 타입만 있는 파일은 `export type *`로 내보낸다. 밖에서 쓰지 않는 요청 함수와 payload 타입은 export하지 않는다.
- `src/api` 밖에서는 `~/api`에서만 import한다. `~/api/games/queries` 같은 하위 경로는 쓰지 않는다.
- `src/api` 안에서는 상대 경로를 쓴다(`./types`, `../fetcher`, `../games/queries`). `index.ts`를 거치지 않는다.
- TanStack Query는 `@tanstack/react-query`에서 바로 가져온다. 버전은 `pnpm-workspace.yaml`의 `catalog` 한 곳에서 정한다. 앱과 `api-base`의 버전이 갈리면 QueryClient context를 공유하지 못한다.
- `HTTPError`는 `@hcc/api-base`에서 가져온다. fetcher가 던지는 것과 같은 클래스여야 `instanceof`가 맞다. `ky`를 직접 쓰는 곳은 S3에 바로 올리는 `useUploadImage` 하나다.

## 쿼리 정의

- key와 `queryFn`은 `<도메인>/queries.ts`의 `<도메인 단수>Queries` 객체에서 `queryOptions`로 함께 정의한다. 무한 스크롤은 `infiniteQueryOptions`로 `initialPageParam`과 `getNextPageParam`까지 정의한다.
- key는 `[도메인, 이름, payload]` 순서다. 응답을 바꾸는 값은 모두 key에 넣는다. `players.infinite`, `cheertalks.*Infinite`, spectator `leagues.recentGames`는 이전 key 모양을 유지하느라 이 순서와 조금 다르다. 새 쿼리의 기준으로 삼지 않는다.
- 여러 payload를 한 번에 무효화할 상위 key는 실제로 쓸 때만 `all`, `allLineup`처럼 `all`로 시작하는 이름으로 추가한다.

```ts
detail: (payload: GameDetailPayload) =>
  queryOptions({
    queryKey: ['games', 'detail', payload],
    queryFn: () => fetcher.get<GameDetailType>(`games/${payload.gameId}`),
  }),
```

## 조회

- 컴포넌트에서 하나만 조회할 때는 `src/api`의 훅을 쓴다. 컴포넌트에서 `useQuery(gameQueries...)`를 직접 부르지 않는다.
- 여러 쿼리를 묶거나(`useSuspenseQueries`, `useQueries`) 캐시를 다룰 때(무효화, `setQueryData`, `queryClient.query`)는 `gameQueries.*` 같은 쿼리 정의를 직접 넘긴다.
- 화면 전용 `select`가 필요하면 화면의 훅에서 쿼리 정의를 펼치고 `select`만 덮어쓴다(spectator의 `useCheerTalkById`).
- 훅 이름은 `use` + 대상이다. Suspense 훅은 `useSuspense`, 무한 스크롤은 `useSuspenseInfinite`로 시작한다.
- 사용처가 없는 훅과 쿼리 정의는 두지 않는다.
- `fetchQuery`, `prefetchQuery`, `ensureQueryData`는 deprecated다. `queryClient.query(options)`를 쓴다. 미리 불러오기는 `.catch(noop)`으로 오류를 무시한다.

## 서버에서 조회 (spectator)

- 서버 컴포넌트는 `fetchLeague` 같은 함수로 조회한다. `getQueryClient()`는 요청마다 하나이고 `staleTime`이 60초라서, 한 요청 안의 같은 조회(`generateMetadata`와 `page`)는 캐시를 함께 쓴다.
- `HydrationBoundary`는 서버에서 받은 데이터를 클라이언트 훅이 같은 key로 읽을 때만 쓴다. props로 넘기면 필요 없다.

## mutation

- 요청 함수를 훅 바로 위에 둔다. 요청 함수 이름은 HTTP 메서드로 시작하고(`postTimelineScore`), payload 타입 이름은 `<동작><대상>Payload`다. 훅 이름은 `useCreate*`, `useUpdate*`, `useDelete*`를 기본으로 한다.
- `onSuccess`에서 `invalidateQueries`의 Promise를 기다린다. 그래야 새 데이터가 온 뒤에 `isPending`이 풀린다.
- 화면에 없는 쿼리도 바로 다시 받아야 하면 `refetchType: 'all'`을 준다. `refetchQueries`는 쓰지 않는다.
- 같은 무효화를 반복하는 mutation은 파일 안의 공통 훅으로 묶는다. 라인업은 `useLineupMutation`, 경기 기록은 `useTimelineMutation`을 쓴다.

## 오류 처리

- fetcher는 실패한 응답을 `HTTPError`로 던지고 다시 시도하지 않는다.
- 조회 오류는 Error Boundary가 처리한다.
- mutation 오류 문구는 spectator는 `handleHTTPError`, manager는 `parseHTTPError`로 만든다. 응답을 받지 못한 오류(네트워크 끊김, 시간 초과)도 안내한다.

## 강제 수단

| 규칙 | 강제 수단 |
| --- | --- |
| 앱에서 `ky`, `~/api/*` 하위 경로를 import하지 않는다 | oxlint `no-restricted-imports` (`pnpm lint`, CI) |
| 쿼리 데이터 타입은 `queryFn`에서 나온다 | `queryOptions` 추론 (`pnpm typecheck`, CI) |
| 서버와 브라우저의 QueryClient 기본 옵션, fetcher 동작 | `packages/api-base`의 테스트 (`pnpm test:run`, CI) |
| 단일 조회는 훅으로, 무효화 범위, 이름 | 강제 수단 없음. 리뷰에서 확인 |
