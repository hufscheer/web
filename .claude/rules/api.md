---
paths:
  - 'packages/api-base/**'
  - 'apps/*/src/api/**'
---

# API 정의 규칙

`packages/api-base`와 각 앱의 `src/api/`를 고칠 때 따른다. 두 앱의 구조와 규칙은 같다. 화면과 훅에서 쓰는 규칙(조회, mutation 호출, 오류 처리)은 [`api-usage.md`](api-usage.md)에 있다.

## 구조

| 위치                            | 역할                                                                   |
| ------------------------------- | ---------------------------------------------------------------------- |
| `packages/api-base`             | fetcher 생성, QueryClient 기본 옵션, `HTTPError`와 `NetworkError`      |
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
- `src/api` 안에서는 상대 경로를 쓴다(`./types`, `../fetcher`, `../games/queries`). `index.ts`를 거치지 않는다.
- TanStack Query는 `@tanstack/react-query`에서 바로 가져온다. 버전은 `pnpm-workspace.yaml`의 `catalog` 한 곳에서 정한다. 앱과 `api-base`의 버전이 갈리면 QueryClient context를 공유하지 못한다.
- `HTTPError`는 `@hcc/api-base`에서 가져온다. fetcher가 던지는 것과 같은 클래스여야 `instanceof`가 맞다. `ky`를 직접 쓰는 곳은 S3에 바로 올리는 `useUploadImage` 하나다.

## 쿼리 정의

- key와 `queryFn`은 `<도메인>/queries.ts`의 `<도메인 단수>Queries` 객체에서 `queryOptions`로 함께 정의한다. 무한 스크롤은 `infiniteQueryOptions`로 `initialPageParam`과 `getNextPageParam`까지 정의한다.
- key는 `[도메인, 이름, payload]` 순서다. 응답을 바꾸는 값은 모두 key에 넣는다. `players.infinite`, `cheertalks.*Infinite`, spectator `leagues.recentGames`는 이전 key 모양을 유지하느라 이 순서와 조금 다르다. 새 쿼리의 기준으로 삼지 않는다.
- 여러 payload를 한 번에 무효화할 상위 key는 실제로 쓸 때만 `all`, `allLineup`처럼 `all`로 시작하는 이름으로 추가한다.
- 사용처가 없는 쿼리·mutation 정의는 두지 않는다.

```ts
detail: (payload: GameDetailPayload) =>
  queryOptions({
    queryKey: ['games', 'detail', payload],
    queryFn: () => fetcher.get<GameDetailType>(`games/${payload.gameId}`),
  }),
```

## mutation 정의

- 요청 함수와 `<도메인 단수>Mutations` 객체를 `mutations.ts`에 둔다. 객체의 각 항목은 `mutationOptions`를 돌려주는 함수다. 요청 함수 이름은 HTTP 메서드로 시작하고(`postTimelineScore`), payload 타입 이름은 `<동작><대상>Payload`다.
- 무효화는 `mutationOptions`의 `onSuccess`에 둔다. 네 번째 인자의 `client`를 쓰고 Promise를 돌려준다. 그래야 새 데이터가 온 뒤에 `isPending`이 풀린다.
- 저장 한 번에 요청을 여러 개 보내면 `onSuccess` 대신 `invalidateOnce`(manager `src/api/invalidate-once.ts`)를 펼치고, 화면에서는 도메인의 `batch` mutation 안에서 보낸다. 모두 끝난 뒤 `onSettled`에서 한 번만 무효화하고, 일부만 성공해도 다시 받는다.
- 화면에 없는 쿼리도 바로 다시 받아야 하면 `refetchType: 'all'`을 준다. `refetchQueries`는 쓰지 않는다.
- 같은 무효화를 반복하면 파일 안의 함수로 묶는다(`invalidateLineup`, `invalidateGame`).

## 오류

- `api-base`는 화면 문구를 정하지 않는다. 던지는 오류의 종류와 처리 흐름은 [`api-usage.md`](api-usage.md)의 오류 처리에 있다.

## 강제 수단

| 규칙                                                                                                  | 강제 수단                                                                      |
| ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| 쿼리 데이터 타입은 `queryFn`에서 나온다                                                               | `queryOptions` 추론 (`pnpm typecheck`, CI)                                     |
| 서버와 브라우저의 QueryClient 기본 옵션, fetcher 동작                                                 | `packages/api-base`의 테스트 (`pnpm test:run`, CI)                             |
| `src/api`에 TanStack Query 훅을 두지 않는다                                                           | oxlint `no-restricted-imports` (`pnpm lint`, CI)                               |
| `src/api`에서 `getQueryClient`를 쓰지 않는다(`fetch*` 래퍼 금지)                                      | oxlint `no-restricted-imports` (`pnpm lint`, CI)                               |
| 무효화 범위, 이름                                                                                     | 강제 수단 없음. 리뷰에서 확인                                                  |
