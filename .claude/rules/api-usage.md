---
paths:
  - 'apps/*/src/{app,components,hooks,utils}/**/*.{ts,tsx}'
---

# API 사용 규칙

화면과 훅에서 데이터를 조회하거나 저장할 때 따른다. 쿼리와 mutation을 정의하는 규칙은 [`api.md`](api.md)에 있다.

- `src/api` 밖에서는 `~/api`에서만 import한다. `~/api/games/queries` 같은 하위 경로는 쓰지 않는다.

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
- `fetchQuery`, `prefetchQuery`, `ensureQueryData`는 deprecated다. `queryClient.query(options)`를 쓴다. 미리 불러오기는 `.catch(noop)`으로 오류를 무시한다.

## 서버에서 조회 (spectator)

- 서버 컴포넌트도 쿼리 정의를 그대로 써서 `getQueryClient().query(leagueQueries.detail({ leagueId }))`로 조회한다. 이 호출을 감싼 `fetch*` 함수를 만들지 않는다.
- `getQueryClient()`는 요청마다 하나이고 `staleTime`이 60초라서, 한 요청 안의 같은 조회(`generateMetadata`와 `page`)는 캐시를 함께 쓴다.
- 결과를 서버에서 바로 쓰면 오류를 그대로 던지거나 화면에 맞게 처리한다. `HydrationBoundary`로 넘기려고 미리 불러오기만 하면 `.catch(noop)`을 붙인다. 붙이지 않으면 요청이 실패할 때 페이지 전체가 오류가 되고, 페이지 안의 `ErrorBoundary`가 잡지 못한다. `noop`은 `@tanstack/react-query`에서 가져온다.
- `HydrationBoundary`는 서버에서 받은 데이터를 클라이언트 훅이 같은 key로 읽을 때만 쓴다. props로 넘기면 필요 없다.

## mutation 호출

- 토스트, 이동, 폼 초기화 같은 화면 동작은 화면에 둔다. `mutate`의 두 번째 인자로 넘기거나 `useMutation`에 `onError`를 덧붙인다.
- **정의를 펼친 뒤 `onSuccess`를 다시 쓰지 않는다.** 정의의 `onSuccess`를 덮어써서 무효화가 오류 없이 사라진다.

```tsx
const { mutate } = useMutation({ ...gameMutations.cheer(), onError: showCheerError }); // 무효화 유지
mutate(payload, { onSuccess: closeSheet }); // 무효화 유지
useMutation({ ...gameMutations.cheer(), onSuccess: closeSheet }); // 금지: 무효화가 사라진다
```

## 오류 처리

fetcher가 응답을 해석해 두 종류로 던지고, 화면은 종류와 문구만 본다. 다시 시도하지는 않는다.

```text
요청 → fetcher
  ├─ NetworkError  응답을 받지 못함(연결 끊김, 시간 초과)
  └─ HTTPError     response.status, userMessage(보여 줘도 되는 서버 문구. 없으면 undefined)
       ├─ 401      → manager `src/api/fetcher.ts`가 로그인 화면으로 보낸다
       ├─ 조회     → Error Boundary (async-ui.md)
       └─ mutation → spectator `handleHTTPError`, manager `parseHTTPError` (`src/utils/http-error.ts`)
```

- 둘 다 `@hcc/api-base`에서 가져온다. 연결 문제를 `TypeError`로 판별하지 않는다. 코드 버그도 `TypeError`다.
- **화면에서 `error.response`의 본문을 읽지 않는다.** fetcher가 이미 읽어 다시 읽을 수 없다. 서버 문구는 `userMessage`를 쓴다. `displayMessage`와 4xx의 `message`만 담긴다. 5xx의 `message`는 내부 오류 문구일 수 있어 버린다.
- 서버 문구가 없을 때의 문구는 화면이 넘긴다. 응답을 받지 못한 오류도 안내한다.
- 조회 오류의 경계를 두는 방법은 [`async-ui.md`](async-ui.md)에 있다.

## 강제 수단

| 규칙                                                                                                  | 강제 수단                                                                      |
| ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| 앱에서 `ky`, `~/api/*` 하위 경로를 import하지 않는다                                                  | oxlint `no-restricted-imports` (`pnpm lint`, CI)                               |
| 결과를 쓰지 않는 `queryClient.query()`에 `.catch`를 붙인다. `Promise.all` 안의 호출은 검사하지 못한다 | oxlint `hcc/prefetch-catch` (`scripts/oxlint-plugin-hcc.mjs`, `pnpm lint`, CI) |
| 한 함수에서 `useSuspenseQuery`를 이어 부르지 않는다                                                   | oxlint `hcc/no-serial-suspense` (`pnpm lint`, CI)                              |
| 정의를 펼친 뒤 `onSuccess`를 덮어쓰지 않는다                                                          | oxlint `hcc/no-on-success-override` (`pnpm lint`, CI)                          |
