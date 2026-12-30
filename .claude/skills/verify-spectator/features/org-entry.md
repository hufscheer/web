# Org entry and routing

A first-time visitor picks a school on `/welcome` and lands on that school's soccer home. The choice is kept in a cookie, so later visits to any URL without an org go straight back to that school. Old `?org=<id>` links and bad org IDs are redirected, and unknown pages show a 404 screen.

## Sub-features

- `org-welcome` shows the school list as a radio group; `시작하기` is disabled until one is picked.
- `org-start` picking a school and pressing `시작하기` opens `/org/<id>/soccer`.
- `org-restore` with the cookie set, `/` redirects to `/org/<id>/soccer`.
- `org-no-cookie` with no cookie, `/` redirects to `/welcome`.
- `org-legacy` `/?org=<id>` redirects (308) to `/org/<id>/soccer`.
- `org-invalid` `/org/abc/...` restores from the cookie or goes to `/welcome`.
- `org-404` an unknown path under a valid org shows the 404 screen with `홈으로 이동`.

## How to get to it (user POV)

- Open the site root or any shared link without an org.
- Open an old link that has `?org=<id>`.
- Mistype a URL.

## Driving it with drive.mjs

Preconditions:

- `doctor` all `OK`. Org `8` (한국외대) and `9` (경희대) exist on the backend.
- Each bullet is a fresh `drive.mjs` call unless it says "same call".

- **Welcome + start.** `goto:/` `url:/welcome` `see:role=radiogroup[name="응원할 학교 선택"]` `shot:01-welcome` `click:role=radio[name*="한국외대"]` `click:role=button[name="시작하기"]` `url:/org/8/soccer` `see:role=link[name="홈"]` `shot:02-home`. `network.jsonl` has `GET /api/organizations` 200.
- **Restore (same call as above).** Append `goto:/` `url:/org/8/soccer`. Proves the cookie.
- **Legacy link.** `goto:/?org=9` `url:/org/9/soccer`.
- **Invalid org with cookie.** `goto:/org/8/soccer` `goto:/org/abc/soccer` `url:/org/8/soccer`.
- **Invalid org without cookie.** `goto:/org/abc/soccer` `url:/welcome`.
- **404.** `goto:/org/8/nope` `see:text=페이지를 찾을 수 없어요` `see:role=button[name="홈으로 이동"]` `shot:404`.

## Gotchas

- The welcome card's accessible name includes the status text (`대회 진행 중` / `대회 진행 예정`), so match with `name*=`.
- `/welcome?org=<id>` preselects a card without navigating. Do not confuse it with the legacy redirect, which only applies to paths that are not `/welcome`.
- Using `127.0.0.1` as base splits the cookie from the `localhost` redirect target and breaks `org-restore`.
- The org list is client-rendered after `GET /api/organizations`. If it fails the page shows `조직 정보를 불러오지 못했어요.`; check `doctor` before blaming the UI.
