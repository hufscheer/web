# Auth

An operator logs in with email and password. The backend sets the `HCC_SES` session cookie and the app opens the home screen. A logged-out user who opens any screen gets the alert `로그인이 만료되었어요. 다시 로그인해주세요.` and lands on the login page.

## Sub-features

- `auth-form` `/auth/login` shows `[name="email"]` (placeholder `이메일`), `[name="password"]` (placeholder `비밀번호`) and button `로그인`; `/auth` redirects there.
- `auth-wrong` wrong credentials: `POST /api/manager/login` 4xx and toast `아이디 또는 비밀번호 오류`; URL stays.
- `auth-login` right credentials: `POST /api/manager/login` 200, `HCC_SES` set, URL moves to `/`.
- `auth-logged-out` no cookie, open `/leagues`: alert, `POST /api/logout`, back to `/auth/login`.

## How to get to it (user POV)

- Open the manager site without a session. There is no logout button in the UI.

## Driving it with drive.mjs

Preconditions:

- `doctor` passes the first four checks. `auth-login` also needs the credentials file.

- **Form + wrong password** (no `--state`). `goto:/auth` `url:/auth/login` `fill:[name="email"]::nobody@example.com` `fill:[name="password"]::x` `click:role=button[name="로그인"]` `api:POST manager/login` `see:text=아이디 또는 비밀번호 오류` `shot:login-error`. `network.jsonl`: `POST /api/manager/login` 404.
- **Logged-out access** (same call). `goto:/leagues` `url:/auth/login` `shot:guard`. `steps.log` has `DIALOG alert "로그인이 만료되었어요. 다시 로그인해주세요."`; `network.jsonl` has `GET /api/leagues/manager/manage` 401 then `POST /api/logout` 200.
- **Login.** `manager.sh login <RUN_ID>`. Proof: `evidence/login/steps.log` all PASS ending at `http://localhost:<PORT>/`, `POST /api/manager/login` 200, and `doctor` prints `OK session valid (GET /api/leagues/manager 200)`.

## Gotchas

- `apps/manager/middleware.ts` does not run: it sits outside `src/` and Next 16 expects `src/proxy.ts`. A logged-out request gets `200` with the page; only the client 401 handler (`api/fetcher.ts`) sends the user to login, through a native alert.
- A page served from a port other than 3000/11114/11113 gets `403 Invalid CORS request` on login, and the toast still says `아이디 또는 비밀번호 오류`. Check the status in `network.jsonl`.
- `evidence/login/network.jsonl` contains the login request body. Keep it private or delete that one file.
