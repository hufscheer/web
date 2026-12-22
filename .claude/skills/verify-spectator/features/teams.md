# Teams (팀)

The 팀 screen lists every team of the school for the sport, filterable by college/unit. Each team card shows its top scorers (`득점왕 🙋‍♂️`) and recent games (`최근 경기 💥`). Tapping the scorer section opens a ranking modal; the team name opens the team detail page with its game history.

## Sub-features

- `teams-list` team cards with scorers and recent games.
- `teams-units` unit badges set `?units=<name>,...`; `전체` clears; units without teams are disabled.
- `teams-scorers` scorer modal `<team> 득점왕` with columns `순위`, `학번`, `이름`, `득점`, closed with `×`.
- `teams-game` a recent-game row opens `/games/<id>`.
- `team-detail` `/teams/<id>` shows the team and its games (`기록` for finished games, `중계`/`응원` otherwise); empty: `아직 경기 기록이 없어요`.
- `teams-empty` `아직 등록된 팀이 없어요` with `다른 팀 보러 가기`.

## How to get to it (user POV)

- Bottom nav `팀`, then a team card.

## Driving it with drive.mjs

Preconditions:

- `doctor` all `OK`. Org 8 soccer has units (e.g. `영어대학`) and team `1001`.

- **List + unit filter.** `goto:/org/8/soccer` `click:role=link[name="팀"]` `url:/org/8/soccer/teams` `see:text=득점왕` `click:role=button[name="영어대학"]` `url:units=` `shot:teams-filtered`. `network.jsonl` has `GET /api/teams/summary?units=...`.
- **Scorer modal.** `goto:/org/8/soccer/teams` `click:text=득점왕` `see:role=dialog` `shot:scorers` `click:role=button[name="×"]` `gone:role=dialog`.
- **Team detail.** `goto:/org/8/soccer/teams/1001` `see:role=button[name="뒤로"]` `shot:team-detail`. `network.jsonl` has `GET /api/teams/1001` and `GET /api/teams/1001/games`.

## Gotchas

- Section titles are rendered as `득점왕` plus a separate emoji, so `text=득점왕 🙋‍♂️` does not match. Use `text=득점왕`.
- The unit filter uses `history: 'replace'`; Back leaves the screen instead of undoing the filter.
- The modal close button is named `×`, not `닫기`.
- The full team list is long (about 8000 px at 390 wide); full-page shots are large.
