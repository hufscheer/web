# Games

Inside a league the operator creates a game in three steps (game info, lineup, video), edits it, and deletes it. Each game card on the league page has `경기 진행` (live timeline) and `경기 정보 수정`.

## Sub-features

- `game-create` `/leagues/<id>/create-game`: step `경기 정보` (`[placeholder="명칭"]`, round `combobox >> nth=0`, `[placeholder="시작 일시"]` (`datetime-local`), team selects `combobox >> nth=1|2`), step `라인업` (per-team tab buttons named after the team, `선수 검색 열기` → dialog `선수 검색` → `선발`/`후보`, then `주장 지정`), step `경기 영상` (`[placeholder="영상 URL"]`, `완료`) → `POST /api/leagues/<id>/games` 201, toast `경기가 생성되었어요`.
- `game-create-guard` `경기 생성` stays disabled until name, round, start time, both teams, a starter and a captain for each team are set.
- `game-edit` `/leagues/<id>/<sport>/<gameId>`: same three steps, last button `경기 수정` → `PUT /api/leagues/<id>/<gameId>` 200.
- `game-delete` text `삭제` → modal `삭제한 게임은 다시 복구할 수 없어요` → `삭제` → `DELETE /api/leagues/<id>/<gameId>` 204.

## How to get to it (user POV)

- `대회 관리` → league → `경기 생성`, or a game card's `경기 정보 수정`.

## Driving it with drive.mjs

Preconditions:

- Logged in. A `[verify]` league whose two teams each have a player (see [leagues](./leagues.md)).

- **Create.** Define `L=('click:role=button[name="선수 검색 열기"]' 'click:role=dialog[name="선수 검색"] >> role=button[name="선발"]' 'press:Escape' 'click:role=button[name="주장 지정"]')`. Steps: `goto:/leagues` `click:role=link[name*="<RUN_ID> 대회"]` `click:role=link[name="경기 생성"]` `see:[placeholder="명칭"]` `see:role=button[name="경기 생성"][disabled]` `fill:[placeholder="명칭"]::[verify] <RUN_ID> 경기` `click:role=combobox >> nth=0` `click:role=option[name="결승"]` `fill:[placeholder="시작 일시"]::2026-12-06T23:30` `click:role=combobox >> nth=1` `click:role=option[name="[verify] <RUN_ID> A"]` `click:role=combobox >> nth=2` `click:role=option[name="[verify] <RUN_ID> B"]` `click:role=button[name="다음 단계"]` `"${L[@]}"` `click:role=button[name="[verify] <RUN_ID> B"]` `"${L[@]}"` `click:role=button[name="다음 단계"]` `see:[placeholder="영상 URL"]` `click:role=button[name="완료"]` `api:POST /games` `see:text=경기가 생성되었어요` `see:text=[verify] <RUN_ID> A` `shot:created`. The game id is in the URL of `경기 진행`.
- **Edit.** `goto:/leagues/<id>` `click:role=link[name="경기 정보 수정"]` `see:[placeholder="명칭"]` `fill:[placeholder="명칭"]::[verify] <RUN_ID> 경기 수정` `click:role=button[name="다음 단계"]` `click:role=button[name="다음 단계"]` `click:role=button[name="경기 수정"]` `api:PUT /api/leagues/<id>/<gameId>` `url-not:/<gameId>`. Reread: `curl https://dev-api.hufscheer.com/games/<gameId>` shows the new `gameName`.
- **Delete (cleanup, after timeline rows).** On the edit page `click:text=삭제` `see:text=삭제한 게임은 다시 복구할 수 없어요` `click:role=button[name="삭제"]` `api:DELETE /api/leagues/<id>/<gameId>`; `GET /games/<gameId>` is then 404.

## Gotchas

- Game cards show team names, not the game name; wait for `text=[verify] <RUN_ID> A`.
- The last create step's button is `완료`; `경기 생성` is a shortcut on the lineup step.
- The first visit to the lineup step can sit on a spinner while Next compiles; a second run is fast. Wait with `see:role=button[name="이전 단계"]`.
- The player search dialog stays open after `선발`; close it with `press:Escape`.
- Not driven: lineup edits on an existing game (`PATCH .../lineup-players/...`).
