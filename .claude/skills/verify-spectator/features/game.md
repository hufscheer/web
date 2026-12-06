# Game detail

The game page (`/games/<id>`) shows a score banner and four tabs: `응원` (cheer VS bar and cheer talk), `라인업`, `타임라인` and `영상`. The tab lives in `?tab=`; a missing or unknown tab falls back to `응원`. Basketball adds a quarter-score panel under the banner.

## Sub-features

- `game-banner` teams, score, state.
- `game-tabs` tabs `응원`/`라인업`/`타임라인`/`영상` set `?tab=cheer|lineup|timeline|video`.
- `game-tab-fallback` `?tab=bogus` redirects to `?tab=cheer`.
- `game-lineup` starters and `후보선수 보기`; error `아직 라인업이 등록되지 않았습니다.`
- `game-timeline` events in order; finished games show `경기가 종료되었습니다.` and `경기 결과 - x:y`.
- `game-video` highlight video, or `경기 하이라이트가 등록되지 않았어요`.
- `game-quarters` basketball only: `쿼터별 점수 열기` loads `GET /api/games/<id>/quarter-scores`.

## How to get to it (user POV)

- A game card on home, league, team detail, or a recent-game row on 팀.

## Driving it with drive.mjs

Preconditions:

- `doctor` all `OK`. Soccer game `1001` and basketball game `1007` exist (both FINISHED).

- **Tabs.** `goto:/org/8/soccer/games/1001` `see:role=tabpanel[name="응원"]` `click:role=tab[name="라인업"]` `url:tab=lineup` `click:role=tab[name="타임라인"]` `url:tab=timeline` `see:text=경기가 종료되었습니다.` `click:role=tab[name="영상"]` `url:tab=video` `shot:game-video`. `network.jsonl` has `GET /api/games/1001/lineup`, `/timeline`, `/video`.
- **Fallback.** `goto:/org/8/soccer/games/1001?tab=bogus` `url:tab=cheer`.
- **Basketball quarters.** `goto:/org/8/basketball/games/1007` `click:role=button[name="쿼터별 점수 열기"]` `api:GET quarter-scores` `shot:quarters`.

## Gotchas

- Tabs are `role=tab` (links styled as tabs are not exposed as `link`).
- A plain `/games/<id>` URL stays without `?tab=`; only an invalid value redirects. Do not wait for `url:tab=cheer` after a bare `goto`.
- The game page uses the detail header (`뒤로`), not the bottom nav.
