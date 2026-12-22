# Leagues

The operator creates a league in two steps (basic info, participating teams), edits it, and deletes it. The league page lists its games by state and links to game creation, editing and the live timeline.

## Sub-features

- `league-list` `/leagues` (heading `대회 관리`): link `대회 생성`, one link per league (name, state, team count, round, dates) and a `응원톡 관리` button.
- `league-create` `/leagues/create`: step 1 buttons `축구`/`농구`, `[placeholder="대회 이름"]`, date buttons `시작 일`/`종료 일` (calendar dialog + `확인`), `combobox "라운드"`, `다음 단계`; step 2 `새로운 팀 추가` opens dialog `팀 선택` (search, unit column, team column, `등록`); `대회 생성` → `POST /api/leagues` 201.
- `league-detail` `/leagues/<id>` (heading `대회 내 경기 관리`): sections 진행 중 / 예정 / 종료, links `경기 생성`, `편집`; empty `경기 데이터가 없어요.`
- `league-edit` `/leagues/<id>/manage` (heading `대회 정보 수정`): `다음 단계`, then `대회 생성` (sic) → `PUT /api/leagues/<id>` 200, toast `대회 정보가 수정되었어요`.
- `league-delete` text `삭제` → modal `삭제한 대회는 다시 복구할 수 없어요` → `삭제` → `DELETE /api/leagues/<id>` 200, toast `대회를 삭제했어요`.

## How to get to it (user POV)

- Bottom menu `대회 관리`.

## Driving it with drive.mjs

Preconditions:

- Logged in. Two `[verify] <RUN_ID>` teams (see [teams](./teams.md)). Today's date button name is `Today, <YYYY>년 <M>월 <D>일 <요일>`; read exact names from a `shot:` of the open calendar.

- **Create.** `goto:/leagues` `click:role=link[name="대회 생성"]` `url:/leagues/create` `click:role=button[name="축구"]` `fill:[placeholder="대회 이름"]::[verify] <RUN_ID> 대회` `click:role=button[name^="시작 일"]` `click:role=button[name="Today, 2026년 12월 6일 일요일"]` `click:role=button[name="확인"]` `gone:role=dialog` `click:role=button[name^="종료 일"]` `click:role=button[name="2026년 12월 31일 목요일"]` `click:role=button[name="확인"]` `gone:role=dialog` `click:role=combobox[name="라운드"]` `click:role=option[name="결승"]` `click:role=button[name="다음 단계"]` `click:role=button[name="새로운 팀 추가"]` `fill:role=dialog >> role=textbox::verify` `click:role=dialog >> text=영어대학` `click:role=dialog >> text=[verify] <RUN_ID> A` `click:role=dialog >> text=[verify] <RUN_ID> B` `click:role=button[name="등록"]` `gone:role=dialog` `click:role=button[name="대회 생성"]` `api:POST /api/leagues` `url-not:/create` `see:text=[verify] <RUN_ID> 대회` `shot:created`. The id is the `/url: /leagues/<id>` under that link.
- **Edit.** `goto:/leagues/<id>/manage` `see:role=button[name="다음 단계"]` `fill:[placeholder="대회 이름"]::[verify] <RUN_ID> 대회 수정` `click:role=button[name="다음 단계"]` `see:role=button[name="[verify] <RUN_ID> B"]` `click:role=button[name="대회 생성"]` `api:PUT /api/leagues/<id>` `see:text=대회 정보가 수정되었어요` `see:text=[verify] <RUN_ID> 대회 수정`.
- **Delete (cleanup, after its games).** `goto:/leagues/<id>/manage` `see:role=button[name="다음 단계"]` `click:text=삭제` `see:text=삭제한 대회는 다시 복구할 수 없어요` `click:role=button[name="삭제"]` `api:DELETE /api/leagues/<id>` `see:text=대회를 삭제했어요` `gone:text=[verify] <RUN_ID> 대회`.

## Gotchas

- Edit reached through the `편집` link from `/leagues/<id>` showed `0/2` teams in step 2 (no `GET /api/leagues/<id>/teams` was sent); opening `/leagues/<id>/manage` directly showed both teams. Saving the empty list could remove the league's teams. Use the direct URL and check step 2 lists the teams before saving.
- On the edit page the save button is labelled `대회 생성`, and the step 1 `완료` button is always disabled.
- Pick a unit in the team dialog before team names appear.
- A create failure raises a native alert `대회 생성에 실패했습니다: ...` (logged as DIALOG).
