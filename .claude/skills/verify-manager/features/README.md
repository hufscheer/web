# Manager verification map

This directory is the maintained source for verifying user-facing manager behavior. Read this index before driving, then use the matching feature file as the recipe.

## Screen map

```mermaid
flowchart TD
  login["/auth/login<br/>이메일 · 비밀번호 · 로그인"] -->|POST manager/login, HCC_SES| home
  home["/ 홈<br/>전체 경기 · 하단 메뉴"]
  home -->|대회 관리| leagues["/leagues"]
  home -->|응원톡 관리| cheer["/cheertalks (+/blocked)"]
  home -->|선수 관리| players["/players"]
  home -->|팀 관리| teams["/teams/soccer|basketball"]

  leagues -->|대회 생성| lcreate["/leagues/create<br/>기본 정보 → 참가 팀 등록"]
  leagues --> league["/leagues/ID<br/>대회 내 경기 관리"]
  league -->|편집| lmanage["/leagues/ID/manage<br/>수정 · 삭제"]
  league -->|경기 생성| gcreate["/leagues/ID/create-game<br/>경기 정보 → 라인업 → 경기 영상"]
  league -->|경기 정보 수정| gedit["/leagues/ID/SPORT/GAME<br/>수정 · 삭제"]
  league -->|경기 진행| timeline["/leagues/ID/SPORT/GAME/timeline<br/>상태 변경 · 득점 · 교체 · 경고/파울 · 삭제"]
  leagues -->|응원톡 관리| lcheer["/leagues/ID/cheertalks (+/blocked)"]

  teams -->|새로운 팀 추가| tcreate["/teams/SPORT/create<br/>팀 정보 → 선수 등록"]
  teams --> tedit["/teams/SPORT/ID 수정 · 삭제"]
  players -->|새로운 선수 추가| pcreate["/players/create"]
  players --> pedit["/players/ID 수정 · 삭제"]

  timeline -.->|same backend| spectator["spectator 경기 화면 (verify-spectator)"]
```

## Baseline preconditions

- `manager.sh up`, then `manager.sh login`; `doctor` all `OK` including `session valid`.
- `login` needs `~/.config/verify-manager.env` (mode 600) with a dev manager account. The account on 2026-12-06 belongs to organization `8` (한국외대).
- Backend is the shared dev API `https://dev-api.hufscheer.com`.

## Data-safety rule (writes)

The user approved writes on the shared dev API **only to data the run creates itself**.

- Prefix every created entity with `[verify] <RUN_ID>`. Player student numbers: `9` + 8 digits from the clock (`9$(date +%m%d%H%M)`), inside the 9-10 digit rule.
- Never edit, delete, hide or unhide anything without that prefix.
- Build order (each step needs the previous): player → teams A and B (each with that player) → league (round 결승, teams A+B) → game (A vs B) → timeline. Cheer-talk moderation needs a talk posted from spectator on that game.
- Cleanup order, all through the UI: timeline rows → game → league → teams → player. Then reread: no `[verify]` league, team or player remains. A cheer talk cannot be deleted from either app; it disappears with its game.

## Driving conventions

- Every drive passes `--state <run>/instance/state.json`.
- `--base http://localhost:<PORT>` with the port `up` printed (3000/11114/11113).
- Start each drive from a list page and click into the entity (`click:a[href="/teams/soccer/<id>"]`). Read the id from the `/url:` line under the entity's name in a `shot:` aria file.
- Confirmation modals are in-page: `click:text=삭제` opens it, `click:role=button[name="삭제"]` confirms.
- Toasts confirm results, but the proof is the write line in `network.jsonl` plus a reread (list, detail, or the dev API).
- One `--out` folder per feature ID.

## Proof and skip reporting

- Read proof: steps all PASS, `shot:` of the end state, expected `GET` lines.
- Write proof: 2xx write line in `network.jsonl` (its `error` field holds the response body on 4xx/5xx) and a second view of the stored value.
- Unexpected `DIALOG` lines in `steps.log` or `PAGEERROR` lines in `console.log` are failures.
- Report an unreachable journey with the failing step and the missing precondition.

## Driven status (2026-12-06, run `run-20261206-2310`)

Every recipe below was driven end to end with a real login, including all writes and the full cleanup. Not driven: the basketball timeline sheets (파울), 교체 and 경고 sheets, the NL team assistant, lineup edits on an existing game, and the reported-talk tab's `신고 취소하기`.

## Features

- [Auth](./auth.md): login form, wrong password, logged-out access, session check.
- [Home and menu](./home.md): league overview and the four-item bottom menu.
- [Players](./players.md): search, create, invalid input, edit, delete.
- [Teams](./teams.md): create with logo and players, edit, delete.
- [Leagues](./leagues.md): create (2 steps), edit, delete.
- [Games](./games.md): create (info, lineup with captain, video), edit, delete.
- [Live timeline](./timeline.md): status change, score, delete rows; spectator sees it.
- [Cheer-talk moderation](./cheertalks.md): all/reported tabs, hide, unhide, blocked list.
