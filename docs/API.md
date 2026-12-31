# API 레이어 규칙

`packages/api-base`와 각 앱의 `src/api/`를 고칠 때 따른다. 두 앱의 구조와 규칙은 같다.

## 구조

| 위치                            | 역할                                                                   |
| ------------------------------- | ---------------------------------------------------------------------- |
| `packages/api-base`             | fetcher 생성, QueryClient 기본 옵션, `HTTPError` 재수출                |
| `src/api/fetcher.ts`            | 앱의 기본 URL과 공통 응답 처리(manager의 401). `src/api` 안에서만 쓴다 |
| `src/api/<도메인>/queries.ts`   | 쿼리 정의(`gameQueries`)                                               |
| `src/api/<도메인>/mutations.ts` | 요청 함수와 mutation 정의(`gameMutations`)                             |
| `src/api/<도메인>/types.ts`     | 요청·응답 타입                                                         |
| `src/api/index.ts`              | 앱에 공개하는 이름                                                     |

- 도메인 폴더는 `games`, `leagues`, `teams`, `players`처럼 서버 자원의 복수형 kebab-case다. 엔드포인트가 아니라 바꾸는 자원을 기준으로 고른다. 예를 들어 라인업은 `game-teams/...`로 요청해도 `games`에 둔다.
- 한 파일에 주제가 섞여 길어지면 `<주제>-` 접두사로 나눈다(`games/lineup-mutations.ts`, `games/timeline-types.ts`).
- 여러 도메인이 쓰는 보조 함수만 `src/api` 바로 아래에 둔다(`pagination.ts`). 한 도메인만 쓰면 그 도메인 파일에 둔다.
- `src/api`에는 React 훅을 두지 않는다. 옵션만 정의하고, 훅은 쓰는 쪽에서 부른다.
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

- 컴포넌트에서 쿼리 정의를 직접 넘긴다. `useQuery`만 감싼 훅은 만들지 않는다.
- `enabled`, `refetchInterval`, `select`처럼 화면마다 다른 옵션은 정의를 펼치고 덧붙인다.

```tsx
const { data: game } = useSuspenseQuery(gameQueries.detail({ gameId }));
const { data: teams = [] } = useQuery({
  ...teamQueries.manager,
  select: (teams) => teams.filter((team) => team.sportType === sportType),
});
```

- 한 컴포넌트에서 서로 기다릴 필요가 없는 suspense 조회가 둘 이상이면 `useSuspenseQueries`로 묶는다. `useSuspenseQuery`를 이어 쓰면 앞 응답이 온 뒤에 다음 요청이 나간다. 자식이 쓸 조회는 부모에서 `usePrefetchQuery`로 함께 시작한다.
- 옵션을 넘기는 것 말고 로직이 더 있을 때만 훅으로 만든다. 컴포넌트 하나에서 쓰면 그 파일 안에(`team-info.tsx`의 `useTeamWithSummaryPlaceholder`), 한 라우트의 여러 컴포넌트에서 쓰면 가까운 `_hooks/`에, 여러 라우트에서 쓰면 `src/hooks`에 둔다.
- 무효화, `setQueryData`, `queryClient.query`에도 같은 정의를 쓴다.
- 사용처가 없는 쿼리·mutation 정의는 두지 않는다.
- `fetchQuery`, `prefetchQuery`, `ensureQueryData`는 deprecated다. `queryClient.query(options)`를 쓴다. 미리 불러오기는 `.catch(noop)`으로 오류를 무시한다.

## 서버에서 조회 (spectator)

- 서버 컴포넌트도 쿼리 정의를 그대로 써서 `getQueryClient().query(leagueQueries.detail({ leagueId }))`로 조회한다. 이 호출을 감싼 `fetch*` 함수를 만들지 않는다.
- `getQueryClient()`는 요청마다 하나이고 `staleTime`이 60초라서, 한 요청 안의 같은 조회(`generateMetadata`와 `page`)는 캐시를 함께 쓴다.
- 결과를 서버에서 바로 쓰면 오류를 그대로 던지거나 화면에 맞게 처리한다. `HydrationBoundary`로 넘기려고 미리 불러오기만 하면 `.catch(noop)`을 붙인다. 붙이지 않으면 요청이 실패할 때 페이지 전체가 오류가 되고, 페이지 안의 `ErrorBoundary`가 잡지 못한다. `noop`은 `@tanstack/react-query`에서 가져온다.
- `HydrationBoundary`는 서버에서 받은 데이터를 클라이언트 훅이 같은 key로 읽을 때만 쓴다. props로 넘기면 필요 없다.

## mutation

- 요청 함수와 `<도메인 단수>Mutations` 객체를 `mutations.ts`에 둔다. 객체의 각 항목은 `mutationOptions`를 돌려주는 함수다. 요청 함수 이름은 HTTP 메서드로 시작하고(`postTimelineScore`), payload 타입 이름은 `<동작><대상>Payload`다.
- 무효화는 `mutationOptions`의 `onSuccess`에 둔다. 네 번째 인자의 `client`를 쓰고 Promise를 돌려준다. 그래야 새 데이터가 온 뒤에 `isPending`이 풀린다.
- 저장 한 번에 요청을 여러 개 보내면 `onSuccess` 대신 `invalidateOnce`(manager `src/api/invalidate-once.ts`)를 펼치고, 화면에서는 도메인의 `batch` mutation 안에서 보낸다. 모두 끝난 뒤 `onSettled`에서 한 번만 무효화하고, 일부만 성공해도 다시 받는다.
- 토스트, 이동, 폼 초기화 같은 화면 동작은 화면에 둔다. `mutate`의 두 번째 인자로 넘기거나 `useMutation`에 `onError`를 덧붙인다.
- **정의를 펼친 뒤 `onSuccess`를 다시 쓰지 않는다.** 정의의 `onSuccess`를 덮어써서 무효화가 오류 없이 사라진다.

```tsx
const { mutate } = useMutation({ ...gameMutations.cheer(), onError: showCheerError }); // 무효화 유지
mutate(payload, { onSuccess: closeSheet }); // 무효화 유지
useMutation({ ...gameMutations.cheer(), onSuccess: closeSheet }); // 금지: 무효화가 사라진다
```

- 화면에 없는 쿼리도 바로 다시 받아야 하면 `refetchType: 'all'`을 준다. `refetchQueries`는 쓰지 않는다.
- 같은 무효화를 반복하면 파일 안의 함수로 묶는다(`invalidateLineup`, `invalidateGame`).

## 오류 처리

- fetcher는 실패한 응답을 `HTTPError`로 던지고 다시 시도하지 않는다.
- 조회 오류는 Error Boundary가 처리한다.
- mutation 오류 문구는 spectator는 `handleHTTPError`, manager는 `parseHTTPError`로 만든다. 응답을 받지 못한 오류(네트워크 끊김, 시간 초과)도 안내한다.

## 로딩과 오류 UI

- 스켈레톤과 스피너는 처음 불러올 때만 보인다. 검색어나 필터가 바뀌면 이전 내용을 두고 새 내용이 오면 바꾼다. key에 넣는 값은 `useDeferredValue`나 `startTransition`으로 늦추고, 기다리는 동안 목록을 흐리게 한다(manager `player-list.tsx`).
- 입력창, 필터, 제목은 `Suspense` 밖에 둔다. 안에 두면 조회할 때마다 사라지고 포커스를 잃는다.
- 경계는 컴포넌트마다가 아니라 함께 나타날 영역마다 하나씩 둔다. 한 경계 안의 여러 자식이 각자 조회하면 부모에서 `usePrefetchQuery`로 함께 시작한다(manager `league-sections.tsx`).
- 조회하는 컴포넌트를 감싼 `Suspense`에는 `fallback`을 준다. 비워 두는 것은 팝업처럼 자리가 없는 것뿐이다. 조회하지 않는 컴포넌트는 감싸지 않는다.
- 스켈레톤은 실제 내용과 높이를 맞춘다. 높이를 알 수 없으면 스피너를 쓴다.
- 로딩 영역은 `@hcc/ui`의 `LoadingRegion`으로 감싼다. 자리는 바로 차지하고 모양은 200ms 뒤에 나타나며, 스크린 리더에는 영역마다 한 번만 알린다. `Skeleton`은 읽히지 않는다. 안에 넣는 `Spinner`에는 `aria-hidden`을 준다.
- `loading.tsx`는 서버가 요청마다 데이터를 기다리는 라우트에만 둔다(spectator `leagues/[id]`).
- 조회 오류는 앱의 `QueryErrorBoundary`(manager 데스크톱은 `QueryBoundary`)로 감싼다. 다시 시도하면 그 영역의 실패한 조회만 다시 받는다. 페이지를 새로고침하지 않는다.
- 경계가 잡지 못한 오류는 `error.tsx`가 마지막으로 받는다. 화면 전체가 바뀌므로 영역별 경계를 대신하지 않는다.
- 여러 영역이 같은 조회를 쓰면 그 조회의 오류는 바깥 경계에서 한 번만 안내한다(spectator `require-game.tsx`).
- 오류를 "기록 없음" 같은 빈 상태 문구로 보여 주지 않는다.

## 강제 수단

| 규칙                                                                                                  | 강제 수단                                                                      |
| ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| 앱에서 `ky`, `~/api/*` 하위 경로를 import하지 않는다                                                  | oxlint `no-restricted-imports` (`pnpm lint`, CI)                               |
| 쿼리 데이터 타입은 `queryFn`에서 나온다                                                               | `queryOptions` 추론 (`pnpm typecheck`, CI)                                     |
| 서버와 브라우저의 QueryClient 기본 옵션, fetcher 동작                                                 | `packages/api-base`의 테스트 (`pnpm test:run`, CI)                             |
| `src/api`에 TanStack Query 훅을 두지 않는다                                                           | oxlint `no-restricted-imports` (`pnpm lint`, CI)                               |
| `src/api`에서 `getQueryClient`를 쓰지 않는다(`fetch*` 래퍼 금지)                                      | oxlint `no-restricted-imports` (`pnpm lint`, CI)                               |
| 결과를 쓰지 않는 `queryClient.query()`에 `.catch`를 붙인다. `Promise.all` 안의 호출은 검사하지 못한다 | oxlint `hcc/prefetch-catch` (`scripts/oxlint-plugin-hcc.mjs`, `pnpm lint`, CI) |
| `onSuccess`를 덮어쓰지 않는다, 무효화 범위, 이름                                                      | 강제 수단 없음. 리뷰에서 확인                                                  |
