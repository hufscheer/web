# Cheer-talk moderation

The operator reviews fans' cheer talks for the organization, a league or a game, hides abusive ones, cancels reports, and restores hidden talks from the blocked list.

## Sub-features

- `ct-list` `/cheertalks` (heading `응원톡 관리`), buttons `전체 응원톡` / `신고된 응원톡`, link `가려진 목록` → `/cheertalks/blocked`. League scope: `/leagues/<id>/cheertalks` (league card button `응원톡 관리`).
- `ct-hide` row button `채팅 가리기` → `PATCH /api/cheer-talks/<leagueId>/<talkId>/block` 200; the talk moves to `가려진 목록` and spectator shows it as blocked.
- `ct-unhide` blocked row `가리기 해제` → modal `해당 채팅 가리기를 해제할게요` → `해제` → `PATCH .../unblock` 200.
- `ct-report-cancel` reported tab `신고 취소하기` → `PATCH .../unblock`. Not driven (needs a reported own talk).

## How to get to it (user POV)

- Bottom menu `응원톡 관리`, or a league card's `응원톡 관리`.

## Driving it with drive.mjs

Preconditions:

- Logged in. For writes: a started `[verify]` game (see [timeline](./timeline.md)) and a talk `[verify] <RUN_ID> 응원` posted on it from spectator (verify-spectator `cheer` feature). Without it report `ct-hide` and `ct-unhide` as FAIL "no own cheer talk".

- **Tabs (read).** `goto:/cheertalks` `api:GET cheer-talks` `click:role=button[name="신고된 응원톡"]` `shot:reported` `click:role=link[name="가려진 목록"]` `url:/blocked` `shot:blocked`.
- **Hide own talk.** Row scope `ROW=:is(li,div):has-text("[verify] <RUN_ID> 응원"):has(button:text-is("채팅 가리기")) >> nth=-1`. Steps: `goto:/leagues/<id>/cheertalks` `see:text=[verify] <RUN_ID> 응원` `click:<ROW> >> button:text-is("채팅 가리기")` `api:PATCH /block` `click:role=link[name="가려진 목록"]` `url:/blocked` `see:text=[verify] <RUN_ID> 응원` `shot:blocked`. Check the PATCH URL's talk id matches the own talk (`GET /games/<gameId>/cheer-talks` shows `isBlocked: true`).
- **Unhide.** Same row scope with `가리기 해제`: `goto:/leagues/<id>/cheertalks/blocked` `click:<ROW'> >> button:text-is("가리기 해제")` `see:text=해당 채팅 가리기를 해제할게요` `click:role=button[name="해제"]` `api:PATCH /unblock`. Reread: reload `/leagues/<id>/cheertalks` → `가려진 목록` no longer lists it; the API shows `isBlocked: false`.

## Gotchas

- After `해제` the blocked list does not refresh: the talk stays visible until the page is reloaded, although the PATCH returned 200. Prove the unhide with a reload, not `gone:`.
- Never click `채팅 가리기` outside a `[verify]` row: hiding a real fan's talk is visible to every spectator. `li:has-text(...)` does not match these rows; use the `:is(li,div)` scope above.
- The organization-wide list mixes all leagues; use the league scope for own talks.
