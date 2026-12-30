# Live timeline

During a game the operator records events on `/leagues/<id>/<sport>/<gameId>/timeline` (heading `경기 진행`): game state, goals or points, substitutions, and cards (soccer) or fouls (basketball). Rows can be deleted. Spectators see the result on the game page.

## Sub-features

- `tl-progress` `상태 변경` → dialog `상태 변경` with the next allowed state (e.g. `전반전 시작`, from `GET .../available-progress`) → `타임라인 등록` → modal `<name> 처리 할게요` → `등록` → `POST /api/games/<g>/timelines/progress` 201.
- `tl-score` `득점 추가` → dialog `득점 추가` (`combobox "쿼터"` options 전반/후반/연장전/승부차기, team buttons, `combobox "선수"`, checkbox `자책골`, spinbutton minute, `어시스트 선수 추가`) → `타임라인 등록` → `POST .../timelines/score` 201.
- `tl-delete` `타임라인 삭제` → row buttons `득점 기록 삭제`, `쿼터 기록 삭제` → modal `이 타임라인을 삭제할게요` → `삭제` → `DELETE .../timelines/<t>` 204; `완료` leaves delete mode.
- `tl-spectator` spectator shows the league on home with `Live`, and the scorer on the game's timeline tab.
- `tl-replace`, `tl-card` (soccer `교체`, `경고`) and `tl-foul` (basketball `파울`): buttons exist; not driven.

## How to get to it (user POV)

- League page → a game card's `경기 진행`.

## Driving it with drive.mjs

Preconditions:

- Logged in. A `[verify]` game created by this run (see [games](./games.md)).

- **Start.** `goto:/leagues/<id>` `click:role=link[name="경기 진행"]` `url:/<gameId>/timeline` `click:role=button[name="상태 변경"]` `click:role=button[name="전반전 시작"]` `click:role=button[name="타임라인 등록"]` `see:text=처리 할게요` `click:role=button[name="등록"]` `api:POST timelines/progress` `gone:role=dialog` `shot:started`.
- **Score.** `click:role=button[name="득점 추가"]` `click:role=combobox[name="쿼터"]` `click:role=option[name="전반"]` `click:role=dialog >> role=button[name="[verify] <RUN_ID> A"]` `click:role=combobox[name="선수"]` `click:role=option >> nth=0` `fill:role=dialog >> role=spinbutton::5` `click:role=button[name="타임라인 등록"]` `api:POST timelines/score` `gone:role=dialog` `shot:scored`. Reread: `GET https://dev-api.hufscheer.com/games/<gameId>` shows `score: 1` and quarter `FIRST_HALF`.
- **Spectator check.** With verify-spectator on the same backend: `goto:/org/8/soccer` `see:text=[verify] <RUN_ID> 대회` `see:text=Live`; `goto:/org/8/soccer/games/<gameId>` `click:role=tab[name="타임라인"]` `see:text=<player name>`.
- **Delete rows (cleanup).** `click:role=button[name="타임라인 삭제"]` `click:role=button[name="득점 기록 삭제"]` `see:text=이 타임라인을 삭제할게요` `click:role=button[name="삭제"]` `api:DELETE timelines/` `click:role=button[name="쿼터 기록 삭제"]` `click:role=button[name="삭제"]` `api:DELETE timelines/` `click:role=button[name="완료"]`. Reread: score `0`, quarter `PRE_GAME`.

## Gotchas

- Only drive a game this run created: a state change on a real game shows live to fans.
- A started `[verify]` game unlocks the spectator write journeys (cheer VS, cheer talk) that dev data otherwise cannot reach. Run them before deleting the rows.
- `상태 변경` shows only the next legal state; the list is empty until `available-progress` returns.
