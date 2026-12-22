# League detail

The league page (`/leagues/<id>`) shows one league's games by round. The user picks a round tab, can filter by one or more teams, and can open the bracket image. Games list live first, then scheduled, then finished.

## Sub-features

- `league-rounds` round tabs (`예선`, `16강`, `8강`, `준결승`, `결승`, `3,4위전`) set `?round=<n>`; default is the league's max round.
- `league-teams` team buttons toggle `?teams=<leagueTeamId>,...`.
- `league-bracket` `대진표 보기` opens a `대진표` sheet when the league has a bracket; fallback `대진표 이미지를 준비 중입니다.`
- `league-games` game cards link to `/games/<id>`.
- `league-empty` basketball with a filter that matches nothing: `선택한 팀의 경기 데이터가 없어요`.

## How to get to it (user POV)

- League name on home, a league card on 대회.

## Driving it with drive.mjs

Preconditions:

- `doctor` all `OK`. Soccer league `1001` has tabs `8강`, `준결승`, `결승`, team `AI융합전공` (leagueTeamId `1008`) and `bracketEnabled: true`.

- **Round + team + bracket.** `goto:/org/8/soccer/leagues/1001` `click:role=tab[name="결승"]` `url:round=2` `click:role=button[name="AI융합전공"]` `url:teams=1008` `click:role=button[name="대진표 보기"]` `see:role=dialog` `shot:league` `press:Escape`. `network.jsonl` has `GET /api/leagues/1001`, `GET /api/leagues/1001/teams` and `GET /api/games?...league_id=1001...`.
- **Open a game.** `goto:/org/8/soccer/leagues/1001` `click:role=link[name*="정치외교학과 로고 정치외교학과"]` `url:/games/1001`.

## Gotchas

- Round tabs are `role=tab`, not links, even though they change the URL.
- `round` is the number of teams in the round (`결승` = `2`, `8강` = `8`), not an index.
- `text=<team name>` hits the team filter button before the game card and toggles `?teams=`. A game card is one `link` named `<A> 로고 <A> <score> <B> 로고 <B> <score>`; match it with `name*=`.
- Without a filter, the team list is the league's teams for the selected round only.
