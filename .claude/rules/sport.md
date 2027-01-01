---
paths:
  - 'apps/spectator/src/**/*.{ts,tsx}'
---

# 종목별 차이 처리 규칙 (spectator)

종목(`SportType`)에 따라 값, UI, 동작이 달라지는 코드를 추가하거나 고칠 때 따른다. 화면에서 종목 이름을 비교하지 않고 설정에서 꺼내 쓴다.

## 차이를 정의하는 곳

위에서부터 처음 맞는 것을 쓴다.

| 질문 | 방법 |
| --- | --- |
| 서버 값으로 구분되나? | `switch (record.type)`. 예: 자책골, 선수 교체 |
| 문자열이나 숫자인가? | `constants/sports.ts`의 `SPORTS`. 예: 이름, 이모지, 득점 단위, URL 세그먼트 |
| 여러 화면이 쓰는 컴포넌트나 아이콘인가? | `app/org/[orgId]/_components/sport-ui.ts`의 `SPORT_UI` |
| 한 화면에서만 쓰는 UI나 동작인가? | `_components/<화면>/<화면>-sport-ui.ts`의 `<화면>_SPORT_UI`. 예: `GAME_SPORT_UI` |

- 설정은 `satisfies Record<SportType, …>`로 선언한다. 종목을 추가할 때 빠진 곳이 컴파일 오류가 된다.
- 종목 목록이 필요하면 `SPORT_TYPES`를 쓴다. 배열이나 정규식에 종목을 직접 적지 않는다.
- 한 화면 전용 컴포넌트를 `SPORT_UI`에 넣지 않는다. 그 컴포넌트가 다른 화면의 번들에도 들어간다.
- `SPORTS`에는 React 컴포넌트를 넣지 않는다. `proxy.ts`도 이 파일을 쓴다.

## 종목을 얻는 방법

| 위치 | 방법 |
| --- | --- |
| `[sport]` 아래의 `page.tsx`, `layout.tsx` | `parseSport((await params).sport)`. 없는 종목이면 404 |
| `[sport]` 안에서만 쓰는 클라이언트 컴포넌트 | `useSport()` |
| 순수 함수, `[sport]` 밖에서도 쓰는 컴포넌트(`Header.LinkLogo`) | 인자나 prop으로 받는다 |
| 데이터에 종목이 있을 때 | 그 값. 예: `team.sportType` |

- `SPORTS`, `SPORT_UI` 객체를 서버 컴포넌트에서 클라이언트 컴포넌트로 넘기지 않는다. 컴포넌트와 함수는 직렬화되지 않는다.

## 쓰는 방법

```tsx
const sport = useSport();
const { scoreUnit } = SPORTS[sport];
const { BallIcon } = SPORT_UI[sport];
```

- 설정을 직접 꺼낸다. `getSportEmoji()` 같은 getter를 만들지 않는다.
- 변수, prop, 인자 이름은 `sport`다. `sportType`은 API 필드에만 쓴다.

## 강제 수단

| 규칙 | 강제 수단 |
| --- | --- |
| 종목 이름을 비교하지 않는다 | oxlint `hcc/no-sport-comparison` (`pnpm lint`, CI) |
| 모든 종목을 설정에 채운다 | `satisfies Record<SportType, …>` (`pnpm typecheck`, CI) |
| `골`, 축구공 아이콘처럼 한 종목의 값을 화면에 직접 쓰지 않는다 | 강제 수단 없음. 두 종목 화면을 모두 보고 확인한다 |
