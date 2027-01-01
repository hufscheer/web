---
paths:
  - 'apps/{spectator,manager}/src/**/*.{ts,tsx}'
---

# 종목별 차이 처리 규칙

종목(`SportType`)에 따라 값, UI, 동작이 달라지는 코드를 추가하거나 고칠 때 따른다. 화면에서 종목 이름을 비교하지 않고 설정에서 꺼내 쓴다. spectator와 manager가 같은 규칙을 따르며, 예시의 경로는 spectator 기준이다.

## 차이를 정의하는 곳

위에서부터 처음 맞는 것을 쓴다.

| 질문 | 방법 |
| --- | --- |
| 서버 값으로 구분되나? | `switch (record.type)`. 예: 자책골, 선수 교체 |
| UI가 다른가? | 종목을 스스로 고르는 컴포넌트를 만든다. 예: `BallIcon`, `BannerDetail` |
| 종목의 기본 정보(이름, 이모지, URL 세그먼트)이거나 여러 폴더가 쓰는 값인가? | `constants/sports.ts`의 `SPORTS` |
| 한 폴더 안에서만 쓰는 값이나 문구인가? | 쓰는 파일 안의 `<대상>_BY_SPORT`. 계산이 필요하면 `sport`를 받는 순수 함수로 감싼다. 예: `getRecordSubtitle(record, sport)` |

- 설정은 모듈 수준의 객체로 두고 `satisfies Record<SportType, …>`로 선언한다. 종목을 추가할 때 빠진 곳이 컴파일 오류가 된다.
- `Partial<Record<SportType, …>>`이나 `?? 기본값`을 쓰지 않는다. 빠진 종목이 드러나지 않는다.
- 종목 목록이 필요하면 `SPORT_TYPES`를 쓴다. 배열이나 정규식에 종목을 직접 적지 않는다.
- 설정을 만들기 전에 같은 값이 `SPORTS`나 다른 `Record<SportType`에 있는지 검색한다. 다른 폴더에서도 필요해지면 복사하지 말고 `SPORTS`로 옮긴다.
- `SPORTS`에는 React 컴포넌트를 넣지 않는다. 경로 헬퍼와 `proxy.ts`도 이 파일을 쓴다.

### UI는 컴포넌트가 고른다

쓰는 쪽은 종목에 따라 무엇이 나오는지 모른다. `Banner`는 `<BannerDetail>`을 놓기만 하고, 그것이 쿼터 점수인지, 비어 있는지는 `BannerDetail`이 정한다.

```tsx
// game/banner/banner-detail.tsx
const BANNER_DETAIL_BY_SPORT = {
  SOCCER: null,
  BASKETBALL: QuarterScoreToggle,
} satisfies Record<SportType, ComponentType<Props> | null>;

export const BannerDetail = ({ gameId }: Props) => {
  const Detail = BANNER_DETAIL_BY_SPORT[useSport()];
  return Detail && <Detail gameId={gameId} />;
};
```

- 설정 객체는 고르는 컴포넌트와 같은 파일에 두고 export하지 않는다.
- 설정에는 모듈에 정의된 컴포넌트만 넣는다. 렌더링 중에 컴포넌트를 만들면 상태가 초기화된다.
- 컴포넌트 파일은 쓰는 곳들의 가장 가까운 공통 폴더에 둔다. 여러 화면이 쓰면 spectator는 `app/org/[orgId]/_components/`, manager는 `components/ui/`다.
- 화면 하나가 종목마다 크게 다르면 화면 단위로 고른다. 예: manager 모바일의 `TimelineClient`. 일부만 다르면 공통 틀에 종목 전용 입력을 `children`으로 넣는다. 예: manager 데스크톱 기록 입력의 `ScoreForm`, `SubstituteForm`
- JSX를 반환하는 `get…` 함수 대신 컴포넌트를 만든다. 예: `RecordIcon`

### 종목 훅은 `useSport()` 하나만 둔다

정적 객체에서 값을 꺼내는 일은 훅이 아니다. `use<대상>BySport` 같은 훅을 만들지 않는다.

## 종목을 얻는 방법

| 위치 | 방법 |
| --- | --- |
| `[sport]` 아래의 `page.tsx`, `layout.tsx` | `parseSport((await params).sport)`. 없는 종목이면 404 |
| `[sport]` 안에서만 쓰는 클라이언트 컴포넌트 | `useSport()` |
| 순수 함수, `[sport]` 밖에서도 쓰는 컴포넌트(spectator `Header.LinkLogo`, manager `SportIcon`) | 인자나 prop으로 받는다 |
| 데이터에 종목이 있을 때 | 그 값. 예: `team.sportType` |

- `SPORTS` 값은 `SPORTS[sport].scoreUnit`처럼 직접 꺼낸다. `getSportEmoji()` 같은 getter를 만들지 않는다.
- 변수, prop, 인자 이름은 `sport`다. `sportType`은 API 필드와 그 응답을 옮긴 타입(manager 데스크톱 `_types`)에만 쓴다.

## 강제 수단

| 규칙 | 강제 수단 |
| --- | --- |
| 종목 이름을 비교하지 않는다 | oxlint `hcc/no-sport-comparison` (`pnpm lint`, CI) |
| 같은 값을 여러 설정에 중복해서 적지 않는다 | 강제 수단 없음. 리뷰에서 확인한다 |
| 종목별 UI는 그 UI를 맡은 컴포넌트가 고른다 | 강제 수단 없음. 리뷰에서 확인한다 |
| 모든 종목을 설정에 채운다 | `satisfies Record<SportType, …>` (`pnpm typecheck`, CI) |
| `골`, 축구공 아이콘처럼 한 종목의 값을 화면에 직접 쓰지 않는다 | 강제 수단 없음. 두 종목 화면을 모두 보고 확인한다 |
