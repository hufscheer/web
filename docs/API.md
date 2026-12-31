# API 레이어 규칙

`packages/api-base`와 각 앱의 `src/api/`를 고칠 때 따른다. 두 앱의 구조와 규칙은 같다.

## 구조

| 위치 | 역할 |
| --- | --- |
| `packages/api-base` | fetcher 생성, QueryClient 기본 옵션, TanStack Query와 `HTTPError` 재수출 |
| `src/api/fetcher.ts` | 앱의 기본 URL과 공통 응답 처리(manager의 401). `src/api` 안에서만 쓴다 |
| `src/api/queryKey.ts` | 모든 쿼리의 key, 요청 함수, 페이지 규칙 |
| `src/api/queries/` | 조회 훅과 서버용 `fetch*` 함수 |
| `src/api/mutations/` | 요청 함수와 mutation 훅 |
| `src/api/types/` | 요청·응답 타입 |

- `src/api` 밖에서는 `~/api`에서만 import한다. `~/api/queries/...` 같은 하위 경로는 쓰지 않는다.
- `src/api` 안에서는 상대 경로를 쓴다(`../types`, `../fetcher`, `../queryKey`).
- TanStack Query와 `HTTPError`는 `@hcc/api-base`에서 가져온다. `ky`를 직접 쓰는 곳은 S3에 바로 올리는 `useUploadImage` 하나다.

## 쿼리 정의

- key와 `queryFn`은 `queryKey.ts`에서 `queryOptions`로 함께 정의한다. 무한 스크롤은 `infiniteQueryOptions`로 `initialPageParam`과 `getNextPageParam`까지 정의한다.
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

- 컴포넌트에서 하나만 조회할 때는 `src/api/queries`의 훅을 쓴다. 컴포넌트에서 `useQuery(queryKeys...)`를 직접 부르지 않는다.
- 여러 쿼리를 묶거나(`useSuspenseQueries`, `useQueries`) 캐시를 다룰 때(무효화, `setQueryData`, `queryClient.query`)는 `queryKeys.*`를 직접 넘긴다.
- 화면 전용 `select`가 필요하면 화면의 훅에서 `queryKeys.*`를 펼치고 `select`만 덮어쓴다(spectator의 `useCheerTalkById`).
- 훅 이름은 `use` + 대상이다. Suspense 훅은 `useSuspense`, 무한 스크롤은 `useSuspenseInfinite`로 시작한다. 파일 이름은 두 접두사를 뺀 훅 이름이다.
- 사용처가 없는 훅과 쿼리 정의는 두지 않는다.
- `fetchQuery`, `prefetchQuery`, `ensureQueryData`는 deprecated다. `queryClient.query(options)`를 쓴다. 미리 불러오기는 `.catch(noop)`으로 오류를 무시한다.

## 서버에서 조회 (spectator)

- 서버 컴포넌트는 `fetchLeague` 같은 함수로 조회한다. `getQueryClient()`는 요청마다 하나이고 `staleTime`이 60초라서, 한 요청 안의 같은 조회(`generateMetadata`와 `page`)는 캐시를 함께 쓴다.
- `HydrationBoundary`는 서버에서 받은 데이터를 클라이언트 훅이 같은 key로 읽을 때만 쓴다. props로 넘기면 필요 없다.

## mutation

- 요청 함수와 훅을 한 파일에 둔다. 훅 이름은 `useCreate*`, `useUpdate*`, `useDelete*`를 기본으로 한다.
- `onSuccess`에서 `invalidateQueries`의 Promise를 기다린다. 그래야 새 데이터가 온 뒤에 `isPending`이 풀린다.
- 화면에 없는 쿼리도 바로 다시 받아야 하면 `refetchType: 'all'`을 준다. `refetchQueries`는 쓰지 않는다.
- 라인업을 바꾸면 `allLineup`과 `allLineupPlaying`을 함께 무효화한다. 두 응답에 같은 선수의 상태가 들어 있다.

## 오류 처리

- fetcher는 실패한 응답을 `HTTPError`로 던지고 다시 시도하지 않는다.
- 조회 오류는 Error Boundary가 처리한다.
- mutation 오류 문구는 spectator는 `handleHTTPError`, manager는 `parseHTTPError`로 만든다. 응답을 받지 못한 오류(네트워크 끊김, 시간 초과)도 안내한다.

## 강제 수단

| 규칙 | 강제 수단 |
| --- | --- |
| 앱에서 `@tanstack/react-query`, `ky`, `~/api/*` 하위 경로를 import하지 않는다 | oxlint `no-restricted-imports` (`pnpm lint`, CI) |
| 쿼리 데이터 타입은 `queryFn`에서 나온다 | `queryOptions` 추론 (`pnpm typecheck`, CI) |
| 서버와 브라우저의 QueryClient 기본 옵션, fetcher 동작 | `packages/api-base`의 테스트 (`pnpm test:run`, CI) |
| 단일 조회는 훅으로, 무효화 범위, 이름 | 강제 수단 없음. 리뷰에서 확인 |
