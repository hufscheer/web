# Cheering (writes)

On the game's `응원` tab a fan can tap a team in the cheer VS bar to add cheers, send a cheer talk (free text or quick chips) for a chosen team, and report someone else's talk. New talks from other fans arrive live over WebSocket. These are the only actions in the spectator app that write to the backend, and they work only while the game is not finished.

## Sub-features

- `cheer-vs` tapping a team button (`<team> 로고 <count>`) batches taps for 1 s, then `POST /api/games/<id>/cheer` `{gameTeamId, cheerCount}` and refetches `GET /api/games/<id>/cheer`.
- `cheer-vs-finished` on a finished game, tapping shows `종료된 리그에는 응원탭을 누를 수 없어요` and sends nothing.
- `cheer-talk-send` pick a team radio, type in `응원 메시지 입력` or tap `가즈아🔥`/`나이스👍`/`까비😭️`, then `POST /api/cheer-talks` `{gameTeamId, content}`.
- `cheer-talk-errors` 400 `부적절한 단어가 포함되어 있어 전송할 수 없어요`, 429 `메시지를 너무 많이 보내고 있어요. 잠시 후 다시 시도해 주세요.`
- `cheer-talk-closed` finished game: inputs disabled, placeholder `경기가 종료되어 응원톡을 남길 수 없습니다.`
- `cheer-report` `신고` → modal `정말 이 응원톡을 신고할까요?` → `신고하기` sends `POST /api/reports` `{cheerTalkId}`; `그만두기` cancels.
- `cheer-talk-live` talks from others arrive over STOMP topic `/topic/games/<id>`; scrolling up loads older pages.

## How to get to it (user POV)

- Open any game: the `응원` tab is the default.

## Driving it with drive.mjs

Preconditions:

- `doctor` all `OK` and **no** `WARN backend is PRODUCTION`. Writes go to the shared dev DB.
- Write journeys need a game that is not FINISHED. Dev usually has none. Create one with the verify-manager skill: build a `[verify]` league and game, then start it in the live timeline (verify-manager `timeline.md`). Post only on that game, and delete it through verify-manager afterwards. Without manager credentials, report `cheer-vs`, `cheer-talk-send` and `cheer-talk-live` as FAIL "no PLAYING game on dev"; do not fall back to the finished-game checks and call them verified.
- Verified 2026-12-06 on a `[verify]` game started from manager: `POST /api/games/<id>/cheer` 200, `POST /api/cheer-talks` 200 and the talk visible in the list, the league shown on home with `Live`, and the manager-recorded goal on the timeline tab.

- **Finished game guards (read-only).** `goto:/org/8/soccer/games/1001` `see:[aria-label="응원 메시지 입력"]` `click:role=button[name*="정치외교학과 로고"]` `see:text=종료된 리그에는 응원탭을 누를 수 없어요` `shot:finished-guards`. `network.jsonl` has no `POST`. `finished-guards.aria.yaml` shows the radios, chips and textbox `[disabled]`.
- **Report cancel (read-only).** Same page: `click:role=button[name="신고"]` `see:text=정말 이 응원톡을 신고할까요?` `shot:report-modal` `click:role=button[name="그만두기"]` `gone:text=정말 이 응원톡을 신고할까요?`. No `POST` in `network.jsonl`.
- **Cheer VS (write).** `goto:/org/<org>/<sport>/games/<live id>` `click:role=button[name*="<team> 로고"]` `api:POST /cheer` `api:GET /cheer` `shot:cheer-vs`. `network.jsonl` shows `POST .../cheer` 2xx with `cheerCount` and the button count increased.
- **Send talk (write).** `click:role=radio[name="<team>"]` `fill:[aria-label="응원 메시지 입력"]::검증 테스트` `press:Enter` `api:POST cheer-talks` `see:text=검증 테스트` `shot:talk-sent`.
- **Report (write).** Only on a talk this run created: `click:role=button[name="신고"]` (on that talk) `click:role=button[name="신고하기"]` `api:POST reports`.

## Gotchas

- Cheer taps are debounced 1 s; `api:POST /cheer` waits for it. Several taps inside 1 s send one request with the summed count.
- The send button is icon-only with no accessible name; submit with `press:Enter` in the textbox.
- `신고하기` shows no toast. Proof is only the `POST /api/reports` line.
- The first focus on the input shows a policy notice once per game per tab session (sessionStorage `cheer-notice-dismissed-<gameId>`). It can cover the chips; dismiss it (basketball: `role=button[name="안내 닫기"]`).
- Talks are filtered for bad words server-side (400). Use neutral text.
- Reporting a real fan's talk hides it after review. Report only talks you created.
- `cheer-talk-live` needs a second browser posting to the same game; one `drive.mjs` call cannot prove it alone.
