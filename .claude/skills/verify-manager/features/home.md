# Home and menu

After login the operator sees the home screen: the organization's leagues with their in-progress games, a `전체 경기` link per league, and a bottom menu to the four management areas.

## Sub-features

- `home-overview` one block per league from `GET /api/leagues/manager`, each with a `전체 경기` link to `/leagues/<id>`.
- `home-menu` bottom menu links `대회 관리` → `/leagues`, `응원톡 관리` → `/cheertalks`, `선수 관리` → `/players`, `팀 관리` → `/teams` (redirects to `/teams/soccer`).
- `home-back` sub-screens have a header button `뒤로`.

## How to get to it (user POV)

- Log in; home is `/`.

## Driving it with drive.mjs

Preconditions:

- Logged in (`--state`), `doctor` `OK session valid`.

- **Overview.** `goto:/` `api:GET leagues/manager` `see:text=2026 외대 축구대잔치` `shot:home`.
- **Menu.** `goto:/` `click:role=link[name="대회 관리"]` `url:/leagues` `click:role=button[name="뒤로"]` `url-not:/leagues` `click:role=link[name="팀 관리"]` `url:/teams/soccer`. Repeat with `응원톡 관리` (`url:/cheertalks`) and `선수 관리` (`url:/players`).

## Gotchas

- `api:` after `goto:` can miss a request that finished during the page load wait. If `api:` times out but the call is in `network.jsonl`, wait with `see:` on data text instead.
- League names come from shared dev data; check `GET /api/leagues/manager` if `2026 외대 축구대잔치` is gone.
