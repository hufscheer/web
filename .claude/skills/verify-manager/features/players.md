# Players

The operator searches, creates, edits and deletes players (name and student number).

## Sub-features

- `player-list` `/players` (heading `선수 관리`), searchbox `선수 검색`, link `편집`, link `새로운 선수 추가`.
- `player-create` `/players/create`: `[placeholder="이름"]`, `[placeholder="학번"]`, button `완료` → `POST /api/players` 201, back to the list.
- `player-invalid` an invalid student number keeps `완료` disabled; nothing is sent.
- `player-edit` `/players/<id>` → `완료` → `PATCH /api/players/<id>` 200.
- `player-delete` text `삭제` → modal `삭제한 선수는 다시 복구할 수 없어요` → `삭제` → `DELETE /api/players/<id>` 204.

## How to get to it (user POV)

- Bottom menu `선수 관리`.

## Driving it with drive.mjs

Preconditions:

- Logged in. `SN=9$(date +%m%d%H%M)`.

- **Invalid + create.** `goto:/players/create` `fill:[placeholder="학번"]::12ab` `fill:[placeholder="이름"]::[verify] <RUN_ID>` `see:role=button[name="완료"][disabled]` `shot:invalid` `fill:[placeholder="학번"]::<SN>` `click:role=button[name="완료"]` `api:POST /api/players` `url-not:/create`.
- **Find.** `goto:/players` `fill:[placeholder="선수 검색"]::[verify]` `see:text=[verify] <RUN_ID>` `shot:found`. Read the id from `/url: /players/<id>` in `found.aria.yaml`.
- **Edit.** `goto:/players` `fill:[placeholder="선수 검색"]::[verify]` `click:a[href="/players/<id>"]` `see:text=선수 수정` `fill:[placeholder="이름"]::[verify] <RUN_ID> edited` `click:role=button[name="완료"]` `api:PATCH /api/players/<id>` `url:/players` `fill:[placeholder="선수 검색"]::edited` `see:text=[verify] <RUN_ID> edited`.
- **Delete (cleanup, last).** Open it the same way, `click:text=삭제` `see:text=삭제한 선수는 다시 복구할 수 없어요` `click:role=button[name="삭제"]` `api:DELETE /api/players/<id>` `url-not:/<id>` `fill:[placeholder="선수 검색"]::[verify]` `gone:text=[verify] <RUN_ID>`.

## Gotchas

- The validation messages in the source (`학번은 숫자만 입력해주세요` etc.) never show: the form validates on change and only disables `완료`. Prove invalid input with `[disabled]`, not with message text.
- After `goto:/players/create` the create page returns with `router.back()`; with no history it lands on `about:blank`. Start from `/players` and click `새로운 선수 추가` when the next step needs the list.
- The `팀` field is read-only (`소속팀이 존재하지 않아요.` for a new player).
- Delete the player after its teams; a player still in a team may fail to delete.
