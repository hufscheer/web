---
paths:
  - 'apps/*/src/**/*.tsx'
---

# 로딩과 오류 UI 규칙

데이터를 조회하는 화면을 만들거나 고칠 때 따른다. 쿼리와 mutation을 정의하는 규칙은 [`api.md`](api.md)에, 쓰는 규칙은 [`api-usage.md`](api-usage.md)에 있다.

목표는 두 가지다. 조회 하나가 실패해도 나머지 화면은 남는다. 이미 보이던 내용은 다시 조회하는 동안 사라지지 않는다.

## 기본 형태

영역마다 오류 경계를 바깥에, `Suspense`를 안쪽에 둔다.

```tsx
<QueryErrorBoundary message="응원톡을 불러오지 못했어요.">
  <Suspense clientOnly fallback={<TabSpinner />}>
    <CheerTalk gameId={id} />
  </Suspense>
</QueryErrorBoundary>
```

| 앱               | 오류 경계                                                   | 스피너                 |
| ---------------- | ----------------------------------------------------------- | ---------------------- |
| spectator        | `org/[orgId]/_components/query-error-boundary.tsx`          | `game/tab-spinner.tsx` |
| manager 모바일   | `(mobile)/(private)/_components/query-error-boundary.tsx`   | `page-spinner.tsx`     |
| manager 데스크톱 | `(desktop)/_components/query-boundary.tsx`(`Suspense` 포함) | 스켈레톤이 기본값      |

## 어떤 훅을 쓰나

| 상황                                                        | 사용                                                 |
| ----------------------------------------------------------- | ---------------------------------------------------- |
| 없으면 영역을 그릴 수 없는 데이터                           | `useSuspenseQuery`, 둘 이상이면 `useSuspenseQueries` |
| 없어도 나머지를 그릴 수 있는 데이터, 조건부 조회(`enabled`) | `useQuery`. `isPending`과 `isError`를 직접 처리한다  |
| 자식이 쓸 데이터                                            | 부모에서 `usePrefetchQuery`                          |

- `useQuery`에서 `data = []`처럼 기본값만 주고 `isError`를 무시하지 않는다. 실패가 "데이터 없음"으로 보인다.

## 경계 두기

- 경계는 컴포넌트마다가 아니라 함께 나타나고 함께 실패해도 되는 영역마다 하나씩 둔다. 한 경계 안의 여러 자식이 각자 조회하면 부모에서 `usePrefetchQuery`로 함께 시작한다(manager `league-sections.tsx`).
- 입력창, 필터, 탭, 제목은 경계 밖에 둔다. 안에 두면 조회할 때마다 사라지고 포커스를 잃는다.
- 모달과 시트는 틀을 먼저 열고 내용만 경계로 감싼다. 경계를 모달 밖에 두면 실패했을 때 아무것도 열리지 않는다(spectator `score-modal.tsx`).
- 여러 단계 폼은 단계마다 경계를 둔다. 폼 상태는 경계 밖에 두어야 실패해도 입력한 값이 남는다(manager `create-game.tsx`).
- 조회하지 않는 컴포넌트는 감싸지 않는다. `useSearchParams`나 `clientOnly` 때문에 `Suspense`가 필요하면 `fallback={null}`을 쓴다.
- `clientOnly`를 쓰면 서버 HTML에 fallback만 남는다. 서버에서 미리 받아 `HydrationBoundary`로 넘긴 화면에는 쓰지 않는다(spectator 홈).

## 로딩

- `Suspense`에는 `fallback`을 준다. 팝업처럼 보여 줄 자리가 없는 것만 `fallback={null}`로 둔다.
- 스켈레톤과 스피너는 처음 불러올 때만 보인다. 검색어나 필터가 바뀌면 이전 내용을 두고 새 내용이 오면 바꾼다. key에 넣는 값은 `useDeferredValue`나 `startTransition`으로 늦추고, 기다리는 동안 목록을 흐리게 한다(manager `player-list.tsx`).
- 스켈레톤은 실제 내용과 모양, 높이를 맞춘다. 높이를 알 수 없으면 스피너를 쓴다.
- 로딩 영역은 `@hcc/ui`의 `LoadingRegion`으로 감싼다. 자리는 바로 차지하고 모양은 200ms 뒤에 나타나며, 스크린 리더에는 영역마다 한 번만 알린다. `Skeleton`은 읽히지 않는다. 안에 넣는 `Spinner`에는 `aria-hidden`을 준다.
- `loading.tsx`는 서버가 요청마다 데이터를 기다리는 라우트에만 둔다(spectator `leagues/[id]`).

## 오류

- 문구에는 무엇을 불러오지 못했는지 쓴다. "기록 없음" 같은 빈 상태 문구로 보여 주지 않는다.
- 오류는 사용자가 할 일이 달라질 때만 나눈다. 경계 컴포넌트가 아래처럼 처리하므로 화면에서 다시 나누지 않는다.

  | 오류                              | 안내                                       |
  | --------------------------------- | ------------------------------------------ |
  | `NetworkError`(응답을 받지 못함)  | 인터넷 연결 확인, 다시 시도                |
  | 404                               | 찾을 수 없음. 다시 시도를 보여 주지 않는다 |
  | 그 밖의 `HTTPError`와 렌더링 오류 | 화면이 넘긴 문구, 다시 시도                |

- 상태 코드마다 오류 클래스를 만들지 않는다. `error.response.status`로 구분한다. 조회는 성공했지만 보여 줄 데이터가 없는 상황은 오류로 던지지 않고 조건문으로 빈 상태를 보여 준다(spectator `lineup-tab`).
- 기기가 오프라인이면 조회는 실패하지 않고 멈췄다가, 연결되면 이어진다. 그동안은 루트 레이아웃의 `OfflineBanner`가 안내한다.
- 다시 시도하면 실패한 영역만 다시 받는다. `window.location.reload()`를 쓰지 않는다.
- 여러 영역이 같은 조회를 쓰면 그 조회의 오류는 바깥 경계에서 한 번만 안내한다(spectator `require-game.tsx`).
- `fallback={null}`인 오류 경계는 없어도 되는 장식에만 쓴다. 사용자가 누른 동작의 결과에는 쓰지 않는다.
- 이벤트 핸들러와 mutation의 오류는 경계가 잡지 못한다. 토스트나 폼 안의 문구로 알린다([`api-usage.md`](api-usage.md)의 오류 처리).
- `error.tsx`는 경계가 잡지 못한 오류를 마지막으로 받는다. 화면 전체가 바뀌므로 영역별 경계를 대신하지 않는다. 재시도는 `useQueryErrorResetBoundary` 대신 `queryClient.resetQueries`로 실패한 조회를 직접 초기화한다. 앞의 방법은 다른 컴포넌트가 초기화 표시를 먼저 지우면 회복되지 않는다.

## 확인

1. 응답을 1~2초 늦춘다. 영역마다 로딩이 보이고, 데이터가 왔을 때 아래 내용이 밀리지 않아야 한다.
2. 조회를 하나씩 500으로 실패시킨다. 그 영역만 안내로 바뀌고 `다시 시도` 한 번으로 회복해야 한다.

`.claude/skills/`의 `verify-spectator`, `verify-manager`로 dev API에 붙어 확인할 수 있다.

## 아직 따르지 않는 곳

새 코드의 기준으로 삼지 않는다. 고치면 이 목록에서 지운다.

- 영역별 경계 없이 `error.tsx`에 기대는 곳: spectator 대회 상세의 대회 정보와 팀 목록. 서버에서 조회하며, 없으면 필터와 목록을 그릴 수 없다.

## 강제 수단

| 규칙                                                  | 강제 수단                                                                                     |
| ----------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `Suspense`에 `fallback`을 준다                        | oxlint `hcc/suspense-fallback` (`pnpm lint`, CI)                                              |
| 한 함수에서 `useSuspenseQuery`를 이어 부르지 않는다   | oxlint `hcc/no-serial-suspense` (`pnpm lint`, CI). 부모와 자식에 나뉜 직렬 조회는 잡지 못한다 |
| 오류 경계를 둔다, 문구, 스켈레톤 높이, `isError` 처리 | 강제 수단 없음. 위 "확인"으로 본다                                                            |
