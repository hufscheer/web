# Home

Home (`/org/<id>/<sport>`) shows the school's current league for the sport: the league name, cheer-talk count and game cards (`예정`, `Live`, `경기 종료`). Each card links to the game. If the school has no ongoing league for that sport, an empty state invites the user to the other sport.

## Sub-features

- `home-league` league header links to `/leagues/<id>` and shows `<n>개의 응원톡 💬`.
- `home-cards` game cards show state badge, teams and score; team rows link to `/games/<id>`; buttons `중계` and `응원`.
- `home-cta` after the first card: `응원하러 가기` if any game is live, else `지난 경기 보러가기`; both open the game's `?tab=cheer`.
- `home-cheer-count` while a game is live the cheer count refreshes every 10 s (`GET /api/leagues/<id>/cheer-count`).
- `home-empty` no league: `아직 등록된 리그가 없어요` and `다른 경기 보러 가기` (switches sport).
- `home-error` API failure: `알 수 없는 오류가 발생했어요. 잠시 후 다시 시도해 주세요.`

## How to get to it (user POV)

- `시작하기` on `/welcome`, bottom nav `홈`, the header logo, or the sport tab.

## Driving it with drive.mjs

Preconditions:

- `doctor` all `OK`.
- Check what the backend returns first: `curl -s 'https://dev-api.hufscheer.com/leagues/recent/games?sportType=SOCCER&organizationId=8'`. An empty array means only `home-empty` is reachable for that org/sport.

- **Empty state.** When the recent-games response is `[]`: `goto:/org/8/soccer` `see:text=아직 등록된 리그가 없어요` `shot:home-empty` `click:role=button[name*="다른 경기 보러 가기"]` `url:/org/8/basketball`.
- **League cards.** When it is not empty: `goto:/org/<id>/<sport>` `see:text=<leagueName>` `shot:home` then `click:role=link[name*="<leagueName>"]` `url:/leagues/<leagueId>`. `network.jsonl` has `GET /api/leagues/recent/games` 200.
- **Card to game.** `click:role=link[name*="<team A> 로고 <team A>"]` `url:/games/<gameId>`.
- **Cheer-count polling.** Needs a PLAYING game. Use `api:GET cheer-count` twice in one call, 10 s apart. Without a live game report FAIL: "no PLAYING game on dev".

## Gotchas

- On 2026-12-06 dev org 8 soccer returned `[]` even though `/leagues?year=2026` listed finished leagues. Home shows only leagues the backend counts as recent; an empty home is not a bug by itself.
- Home data is fetched on the server and hydrated, so the first `GET` may not appear in `network.jsonl`. Prove data with `see:` on the league name, not only the network log.
- `응원` on a card adds `?cheer=1`, which the game page ignores; it still lands on the cheer tab because that is the default.
