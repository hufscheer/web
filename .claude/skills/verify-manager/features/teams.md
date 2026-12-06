# Teams

The operator manages teams per sport: create a team in two steps (team info with logo, unit and colour, then players), edit it, or delete it.

## Sub-features

- `team-list` `/teams/<sport>` (heading `참가 팀 관리`), links `축구`/`농구`, `편집`, `새로운 팀 추가`. Teams load per unit: `GET /api/manager/teams/units` then `GET /api/manager/teams?units=...`.
- `team-create` `/teams/<sport>/create`: step `팀 정보` (logo `input[type=file]`, `[placeholder="팀 이름"]`, unit `combobox` (native select), colour `색상 #8CBAFF`, `다음 단계`), step `선수 등록` (button `선수 이름을 검색하세요` opens dialog `참가 선수 선택`; pick a player; fields `선수 이름`, `학번`, spinbutton `등번호`; `완료`) → `POST /api/teams` 201, toast `팀이 생성되었어요`.
- `team-logo` logo upload: `GET /api/manager/aws/generate-presigned-url?extension=png` then `PUT` to S3.
- `team-edit` `/teams/<sport>/<id>` → `다음 단계` → `완료` → `PATCH /api/teams/<id>` 200, toast `팀이 수정되었어요`.
- `team-delete` text `삭제` → modal `삭제한 팀은 다시 복구할 수 없어요` → `삭제` → `DELETE /api/teams/<id>` 204.

## How to get to it (user POV)

- Bottom menu `팀 관리`.

## Driving it with drive.mjs

Preconditions:

- Logged in. A `[verify] <RUN_ID>` player exists (see [players](./players.md)).

- **Create.** `goto:/teams/soccer` `click:role=link[name="새로운 팀 추가"]` `url:/create` `upload:input[type=file]::assets/verify-logo.png` `fill:[placeholder="팀 이름"]::[verify] <RUN_ID> A` `select:role=combobox::영어대학` `click:role=button[name="색상 #8CBAFF"]` `click:role=button[name="다음 단계"]` `click:role=button[name="선수 이름을 검색하세요"]` `fill:role=dialog >> role=textbox::verify` `click:role=button[name*="<RUN_ID>"]` `press:Escape` `gone:role=dialog` `fill:role=spinbutton[name="등번호"]::7` `click:role=button[name="완료"]` `api:POST /api/teams` `see:text=팀이 생성되었어요` `see:text=[verify] <RUN_ID> A` `shot:created`. Repeat for team `B` (colour `#FF9A9E`, number 9). Read ids from `/url: /teams/soccer/<id>` in `created.aria.yaml`.
- **Edit.** `goto:/teams/soccer` `click:a[href="/teams/soccer/<id>"]` `see:[placeholder="팀 이름"]` `fill:[placeholder="팀 이름"]::[verify] <RUN_ID> A 수정` `click:role=button[name="다음 단계"]` `click:role=button[name="완료"]` `api:PATCH /api/teams/<id>` `see:text=팀이 수정되었어요` `see:text=[verify] <RUN_ID> A 수정`.
- **Delete (cleanup, after the league).** Open it the same way, `click:text=삭제` `see:text=삭제한 팀은 다시 복구할 수 없어요` `click:role=button[name="삭제"]` `api:DELETE /api/teams/<id>` `gone:a[href="/teams/soccer/<id>"]`.

## Gotchas

- A team without a logo fails: `POST /api/teams` 400 `잘못된 이미지 url 입니다.` and the UI shows no error at all (the form just stays). Always upload `assets/verify-logo.png`.
- The unit picker is a native `<select>`: use `select:`, not `click:role=option`.
- The player picker dialog does not close after a pick; close it with `press:Escape`.
- The list only shows teams after both the units and the teams request; wait with `see:` on a team name.
- Not driven: the NL assistant (floating button, `훕치치 어시스턴트를 활용해보세요`); it calls an LLM on the backend.
