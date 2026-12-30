# App shell navigation

Home, 대회 and 팀 share one layout: a header with the logo and a `학교 변경` button, a sport tab (`⚽ 축구` / `🏀 농구`), and a bottom navigation bar (`홈`, `대회`, `팀`). Detail pages (league, team, game) replace this with a header that has a `뒤로` button.

## Sub-features

- `nav-bottom` bottom nav switches between home, `/previous` and `/teams`; the active item has `aria-current="page"`.
- `nav-sport` sport tab swaps the sport segment and keeps the rest of the path.
- `nav-org-switch` `학교 변경` opens a sheet listing the other schools; `선택완료` swaps the org segment.
- `nav-back` `뒤로` on detail pages returns to the previous page.

## How to get to it (user POV)

- Any home, 대회 or 팀 screen after choosing a school.
- Any league, team or game detail screen for `뒤로`.

## Driving it with drive.mjs

Preconditions:

- `doctor` all `OK`. Org `8` and `9` exist.

- **Bottom nav.** `goto:/org/8/soccer` `click:role=link[name="대회"]` `url:/org/8/soccer/previous` `click:role=link[name="팀"]` `url:/org/8/soccer/teams` `click:role=link[name="홈"]` `url:/org/8/soccer` `shot:nav`. The ARIA snapshot does not print `aria-current`; the URL steps are the proof.
- **Sport tab keeps the path.** `goto:/org/8/soccer/teams` `click:role=tab[name*="농구"]` `url:/org/8/basketball/teams` `shot:sport`.
- **Org switch keeps the path.** `goto:/org/8/soccer/previous` `click:role=button[name="학교 변경"]` `see:text=응원할 학교를 선택해주세요` `click:role=radio[name*="경희대"]` `click:role=button[name="선택완료"]` `url:/org/9/soccer/previous` `shot:org-switched`.
- **Back.** `goto:/org/8/soccer/previous` `click:role=link[name="2026 외대 축구대잔치"]` `url:/leagues/1001` `click:role=button[name="뒤로"]` `url:/previous`.

## Gotchas

- The sport tab's accessible names are `⚽ 축구` and `🏀 농구` (with a space). `name="🏀농구"` never matches; use `name*="농구"`.
- The sport tab uses `router.replace`, so browser Back does not return to the previous sport.
- The org sheet lists only the other schools, never the current one. `선택완료` is disabled until a school is picked.
- If the league card link name differs, take it from a `shot:` of `/previous`.
