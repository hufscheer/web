# Previous leagues (대회)

The 대회 screen lists the school's leagues for one year and sport. Each card shows the winner (`우승`), runner-up (`준우승`), top scorer (`득점왕`) and fan stats (`폭풍응원`, `댓글폭발`), and links to the league page. A year filter switches between 2024 and the current year.

## Sub-features

- `prev-list` league cards for the selected year, default the current year.
- `prev-year` year badges set `?year=YYYY`.
- `prev-stats` card stats; `아직 경기 기록이 없어요` when stats fail, `아직 득점 기록이 없어요` when no scorers.
- `prev-open` card header opens `/leagues/<id>`.
- `prev-empty` no leagues: `아직 등록된 리그가 없어요`.

## How to get to it (user POV)

- Bottom nav `대회` from any main screen.

## Driving it with drive.mjs

Preconditions:

- `doctor` all `OK`. Org 8 soccer has `2026 외대 축구대잔치` (2026) and `2025 외대 축구대잔치` (2025).

- **List.** `goto:/org/8/soccer` `click:role=link[name="대회"]` `url:/org/8/soccer/previous` `see:text=2026 외대 축구대잔치` `shot:prev-2026`. `network.jsonl` has `GET /api/leagues?year=...` plus `statistics` and `top-scorers` per league.
- **Year filter.** Same call: `click:role=link[name="2025"]` `url:year=2025` `see:text=2025 외대 축구대잔치` `shot:prev-2025`.
- **Open league.** Same call: `click:role=link[name*="2025 외대 축구대잔치"]` `url:/leagues/1003`.
- **Empty.** `goto:/org/10/basketball/previous?year=2024` and `see:text=아직 등록된 리그가 없어요` if that combination is empty (check with curl first).

## Gotchas

- Year badges start at 2024 and end at the current year. A year outside that range shows no active badge.
- Card stats load per league, after the list. Wait with `see:` on a stat label, not a sleep.
