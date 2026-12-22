# Spectator verification map

This directory is the maintained source for verifying user-facing spectator behavior. Read this index before driving, then use the matching feature file as the recipe.

## Screen map

```mermaid
flowchart TD
  root["/ (any path without org)"] -->|cookie hcc org| home
  root -->|no cookie| welcome["/welcome<br/>학교 선택 → 시작하기"]
  legacy["?org=ID"] -->|308| home
  welcome -->|시작하기| home

  subgraph main["(main) layout: header 학교 변경 · sport tab ⚽축구/🏀농구 · nav 홈/대회/팀"]
    home["홈 /org/ID/SPORT<br/>진행 리그 경기 카드"]
    previous["대회 /previous?year=<br/>연도별 리그 카드"]
    teams["팀 /teams?units=<br/>팀 카드 · 득점왕 모달"]
  end

  home -->|리그명| league
  previous -->|리그 카드| league["리그 /leagues/ID?round=&teams=<br/>라운드 탭 · 팀 필터 · 대진표"]
  teams -->|팀명| team["팀 상세 /teams/ID"]
  teams -->|최근 경기| game
  home -->|경기 카드 / 중계 / 응원| game
  league --> game
  team --> game
  game["경기 /games/ID?tab=cheer|lineup|timeline|video"]
  game --> cheer["응원 (쓰기): 응원 VS · 응원톡 전송 · 신고<br/>STOMP /topic/games/ID"]
```

## Baseline preconditions

- Launch with `.claude/skills/verify-spectator/scripts/spectator.sh up <RUN_ID>` and require `doctor` all `OK`.
- Backend is `https://dev-api.hufscheer.com` (shared, not seeded by this skill). Fixtures that existed on 2026-12-06:
  - Orgs: `8` 한국외대, `9` 경희대, `10` 트로이카.
  - Soccer league `1001` "2026 외대 축구대잔치" (rounds 8강/준결승/결승, bracket enabled, team `AI융합전공` = leagueTeamId `1008`).
  - Soccer game `1001` (정치외교학과 vs 경제학부, FINISHED, has cheer talks). Team `1001`.
  - Basketball league `1002`, game `1007` (FINISHED).
  - Every dev league was finished: no PLAYING game exists.
- Fixture gone? Re-discover with curl, e.g. `curl -s 'https://dev-api.hufscheer.com/leagues?year=2026&size=50&sportType=SOCCER&organizationId=8'`, then `curl -s 'https://dev-api.hufscheer.com/games?league_id=<id>&state=FINISHED&size=3'`.
- Never drive an instance that this run did not start.

## Driving conventions

- `--base http://localhost:<PORT>` (not `127.0.0.1`: redirects land on `localhost` and the org cookie would split).
- Every `/org/<id>/...` visit sets the org cookie. Start each journey from a fresh `drive.mjs` call (fresh browser, no cookie) unless the recipe says otherwise.
- Prefer roles and accessible names. Names with emoji need `name*=`.
- Soccer and basketball share the same screens. Prove both sports when a change touches shared code under `app/org/[orgId]/_components` or `_hooks`.
- One `--out` folder per feature ID: `$E/<feature-id>`.

## Proof and skip reporting

- Capture the action and the resulting state (`url:`/`see:` after each click, then `shot:`).
- Read-only proof: `steps.log` all `PASS`, a `shot:` of the end state, and the expected `GET` lines in `network.jsonl`.
- Write proof: the `POST` line in `network.jsonl` with 2xx status and a second read showing the new state.
- Report an unreachable journey with the step that failed and the missing precondition. Do not report it as verified through another path.

## Feature entry contract

Each feature file starts with an H1 title and one paragraph describing the user-visible behavior, then exactly four H2 sections: `Sub-features`, `How to get to it (user POV)`, `Driving it with drive.mjs` (starts with `Preconditions:`), `Gotchas`. Keep implementation details out except stable handles, URLs and API paths needed as proof.

## Features

- [Org entry and routing](./org-entry.md): `/welcome` school picker, cookie restore, legacy `?org=`, invalid org, 404.
- [App shell navigation](./shell-navigation.md): bottom nav 홈/대회/팀, sport tab, 학교 변경 sheet, 뒤로.
- [Home](./home.md): ongoing league game cards, cheer-count, empty state.
- [Previous leagues (대회)](./previous.md): year filter and league result cards.
- [Teams (팀)](./teams.md): unit filter, team cards, 득점왕 modal, team detail.
- [League detail](./league.md): round tabs, team filter, bracket sheet, game list.
- [Game detail](./game.md): 응원/라인업/타임라인/영상 tabs, banner, basketball quarter scores.
- [Cheering (writes)](./cheer.md): 응원 VS, cheer-talk send, report, realtime talks.
