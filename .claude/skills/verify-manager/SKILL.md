---
name: verify-manager
description: Launch the hcc manager web app (apps/manager, Next.js, operator mobile dashboard) against the dev API, log in with a dev manager account, drive it in headless Chrome with Playwright, and capture screenshots, ARIA snapshots and /api network logs as proof. Use when you must show a manager change working in the real app (leagues, games, live timeline, cheer-talk moderation, teams, players), or look up which manager features exist (see features/README.md).
---

# Verify manager

The manager app is the operator's mobile dashboard: log in, create leagues, teams, players and games, record a live game's timeline, and moderate cheer talks. Almost every screen writes to the backend. This skill starts one dev server per run, logs in through the real form, drives it with `scripts/drive.mjs`, and keeps evidence outside the repo.

Read `features/README.md` before driving. It maps every user-facing feature to a recipe and states the data-safety rule.

## Paths and variables

- `S=.claude/skills/verify-manager/scripts` (run from the repo root).
- `RUN_ID`: any unique string, e.g. `$(date +%Y%m%d-%H%M%S)`.
- Run folder: `~/.local/state/verify-manager/<RUN_ID>/` (`$S/manager.sh dir <RUN_ID>`). Override the root with `VERIFY_HOME`.
  - `instance/`: pid, port, env, live server log, `state.json` (session cookie). `down` deletes it.
  - `evidence/`: proof. `down` keeps it and moves `server.log` into it.
- Credentials: `~/.config/verify-manager.env` (override with `MANAGER_CREDS`), outside the repo, mode 600:

  ```bash
  MANAGER_EMAIL=...
  MANAGER_PASSWORD=...
  ```

  A dev API manager account. Never print, commit or paste these values. If the file is missing, ask the user for it; do not guess accounts.

## Launch

```bash
S=.claude/skills/verify-manager/scripts
RUN_ID=$(date +%Y%m%d-%H%M%S)
$S/manager.sh up $RUN_ID       # READY run=<RUN_ID> url=http://localhost:<PORT> dir=<run folder>
$S/manager.sh login $RUN_ID    # LOGGED-IN run=<RUN_ID> state=<run folder>/instance/state.json
```

- `up` starts `next dev --turbopack` from `apps/manager` with `API_BASE_URL=https://dev-api.hufscheer.com` (shell env wins over `.env*`).
- Port: the first free one of `3000`, `11114`, `11113`. The dev API's CORS accepts only those `localhost` origins; on any other port every POST/PUT/PATCH/DELETE fails with `403 Invalid CORS request`. If all three are busy, `up` refuses. Do not kill a server you did not start.
- Ready means `/auth/login` renders `로그인` AND `/api/organizations` returns JSON through the Next rewrite. First compile takes 10-60 s.
- `login` fills the real login form from the credentials file, waits for `POST /api/manager/login` and for the URL to leave `/auth/login`, then saves cookies to `instance/state.json`. Pass that file to every drive with `--state`.
- Preconditions `up` checks: `packages/{api-base,icons,toolkit,ui}/dist` exist. If not: `pnpm turbo run build --filter=manager^...`.
- No seeding. The run creates its own data (see features/README.md) and deletes it.

Use `http://localhost:<PORT>` as `--base`, never `127.0.0.1`: CORS rejects `127.0.0.1` origins.

## Isolation

`next dev` holds one lock per app directory, so `up` refuses if another `next dev` runs in this checkout's `apps/manager`. Use another git worktree for a second instance. Sessions are per run (`state.json`), but all runs share the dev database: never touch data another run or person created.

## Doctor

```bash
$S/manager.sh doctor $RUN_ID
```

Read-only. Prints backend URL and HEAD, then `OK`/`FAIL` for: process alive, port owned by this run, `/auth/login` renders, `/api` rewrite reaches the backend, and (after `login`) the session is valid (`GET /api/leagues/manager` 200). `INFO not logged in` means run `login`. `WARN backend is PRODUCTION` means stop: do not run write journeys. Exit 0 only if every check passes.

## Drive

```bash
E=$($S/manager.sh dir $RUN_ID)/evidence
ST=$($S/manager.sh dir $RUN_ID)/instance/state.json
$S/drive.mjs --base http://localhost:<PORT> --state $ST --out $E/<feature-id> STEP...
```

Headless Chrome, 390x844 mobile, `ko-KR`. Steps run in order; the first failure saves `fail.png` and exits 1.

| Step | Meaning |
| --- | --- |
| `goto:/path` | Navigate relative to `--base` and wait for network idle (typing before hydration is lost). |
| `click:<selector>` | Click the first match. |
| `fill:<selector>::<text>` | Type into a field. `env:NAME` reads `$NAME` and logs only the name. |
| `select:<selector>::<label>` | Pick a native `<select>` option by label (team unit picker). |
| `upload:<selector>::<file>` | Set a file input; path relative to the skill dir, e.g. `assets/verify-logo.png`. |
| `press:<key>` | Keyboard key. |
| `see:<selector>` / `gone:<selector>` | Wait until visible / hidden (15 s). |
| `url:<substring>` / `url-not:<substring>` | Wait until the URL contains / stops containing it. |
| `api:<METHOD> <substring>` | Wait for a matching `/api/...` response. |
| `shot:<name>` | Save `<name>.png` and `<name>.aria.yaml`. |
| `save:<file>` | Save cookies and storage (used by `login`). |

- Native `alert`/`confirm` dialogs are accepted automatically and logged as `DIALOG ...` lines in `steps.log`. The app raises them on session expiry (`로그인이 만료되었어요. 다시 로그인해주세요.`), on league-create failure and on picking too many teams. A `DIALOG` line you did not expect is a finding.
- Confirmations inside the app (delete, unblock, game progress) are in-page modals: click their button, e.g. `click:role=button[name="삭제"]`.
- The app has no `data-testid`. Use roles and names (`role=button[name="로그인"]`), `name` attributes (`[name="email"]`) and placeholders (`[placeholder="대회 이름"]`).
- A failing selector: open `<out>/fail.png`, then rerun up to that page with a `shot:` step and read the `.aria.yaml`.
- Playwright loads from the pnpm store (`node_modules/.pnpm/playwright@*`); if its headless shell is missing it falls back to installed Google Chrome.

## Evidence

Each `--out` folder holds `steps.log` (PASS/FAIL, URL after each step, DIALOG lines), `network.jsonl` (every `/api/*` call with method, status, request body, and `error` = response body for 4xx/5xx), `console.log` (browser console errors and `PAGEERROR` lines, only if any), `<name>.png` + `<name>.aria.yaml`, and `fail.png` on failure.

- `api:` starts listening when the step runs. A request that finished during a previous `goto:` wait is missed; then wait with `see:` on the data instead.
- Read new entity ids from the `/url:` lines in a `shot:` aria file.

Proof standards:

- Drive the real UI path. `goto:` only to reach a start screen.
- After every action, a `url:`/`see:`/`api:` step proves its result; `shot:` the end state.
- A write is proven by the 2xx write line in `network.jsonl` AND a second read that shows the change (list reload, detail page, or the other app). Example: a timeline score is proven by `POST .../timelines/score` 2xx plus the new row on the timeline screen; ideally also the score on spectator `/org/<id>/<sport>/games/<gameId>`.
- `network.jsonl` contains request bodies. The login body is not logged in `steps.log`, but it is in `network.jsonl` of the `login` folder. Do not share that file.
- Do not call the API with curl in place of a UI action. Never create data through curl to satisfy a precondition: create it through the UI as part of the journey.
- A missing precondition (no credentials, a needed fixture) is a FAIL with the reason, never a silent skip or an easier path.

## Cleanup

```bash
$S/manager.sh down $RUN_ID   # DOWN run=<RUN_ID> evidence=<run folder>/evidence
```

1. First delete, through the UI, every `[verify]` entity this run created (order in features/README.md). Record the delete journey as evidence too.
2. Then `down`: kills only this run's pid tree, deletes `instance/` (including the session cookie) and keeps `~/.local/state/verify-manager/<RUN_ID>/evidence/`.

Run `down` after failed attempts as well. Never `pkill next` or kill by port.

## Helpers

- `scripts/manager.sh up|login|doctor|down|dir <RUN_ID>`: instance and session lifecycle. No args prints usage.
- `scripts/drive.mjs --base URL [--state FILE] --out DIR STEP...`: browser driver; header comment lists steps.
