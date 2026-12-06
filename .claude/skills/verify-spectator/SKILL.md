---
name: verify-spectator
description: Launch the hcc spectator web app (apps/spectator, Next.js, mobile web UI) against the dev API, drive it in headless Chrome with Playwright, and capture screenshots, ARIA snapshots and /api network logs as proof. Use when you must show a spectator change working in the real app, check a route or UI flow end to end, or look up which spectator features exist (see features/README.md).
---

# Verify spectator

The spectator app is a read-mostly mobile web UI: a user picks a school (organization), then browses soccer and basketball leagues, teams and games, and cheers on a game. This skill starts one dev server per run, drives it with `scripts/drive.mjs`, and keeps evidence outside the repo.

Read `features/README.md` before driving. It maps every user-facing feature to a recipe.

## Paths and variables

- `S=.claude/skills/verify-spectator/scripts` (run from the repo root).
- `RUN_ID`: any unique string, e.g. `$(date +%Y%m%d-%H%M%S)`. One run = one server = one evidence folder.
- Run folder: `~/.local/state/verify-spectator/<RUN_ID>/` (`$S/spectator.sh dir <RUN_ID>` prints it). Override the root with `VERIFY_HOME`.
  - `instance/`: pid, port, env, live server log. Removed by `down`.
  - `evidence/`: proof. `down` never deletes it and moves `server.log` into it.

## Launch

```bash
S=.claude/skills/verify-spectator/scripts
RUN_ID=$(date +%Y%m%d-%H%M%S)
$S/spectator.sh up $RUN_ID
# READY run=<RUN_ID> url=http://localhost:<PORT> dir=<run folder>
```

- Starts `next dev --turbopack` from `apps/spectator` on the first free port of `3000`, `11113`, `11114` (set `PORT` to override). The dev API's CORS accepts only those `localhost` origins: on any other port reads work but every cheer, cheer-talk and report POST fails with `403 Invalid CORS request`. If all three are busy (`11113` is the user's own `pnpm dev:spectator`), `up` refuses; do not kill a server you did not start.
- Backend defaults to `API_BASE_URL=https://dev-api.hufscheer.com` and `NEXT_PUBLIC_SOCKET_URL=wss://dev-api.hufscheer.com/ws`. Shell env wins over `.env*` files. The main checkout's `apps/spectator/.env.development` points at **production** (`https://api.hufscheer.com`). Never pass that to a run that clicks cheer, cheer-talk or report buttons.
- Ready means `/welcome` renders `시작하기` AND `/api/organizations` returns JSON through the Next rewrite. First compile takes 10-60 s. Timeout is 180 s.
- Preconditions it checks: `packages/{api-base,icons,toolkit,ui}/dist` exist. If not: `pnpm turbo run build --filter=spectator^...`.
- No seeding: data comes from the shared dev API. No migrations.

Use `http://localhost:<PORT>` as `--base`, not `127.0.0.1`. The org redirect logic (`src/proxy.ts`) redirects to `localhost`, so a `127.0.0.1` base loses the org cookie between steps.

## Isolation

`next dev` holds one lock per app directory. `up` refuses to start if another `next dev` already runs in this checkout's `apps/spectator`. Do not kill it: it may be the user's. Use another git worktree for a second instance. Two runs in different worktrees are fine; each gets its own port.

## Doctor

```bash
$S/spectator.sh doctor $RUN_ID
```

Read-only. Prints backend URLs and HEAD, then `OK`/`FAIL` for: process alive, port owned by this run's process tree, `/welcome` renders, `/api` rewrite reaches the backend. Prints `WARN backend is PRODUCTION` if the run points at prod. Exit 0 only if all pass. Run it first whenever a drive fails unexpectedly.

## Drive

```bash
E=$($S/spectator.sh dir $RUN_ID)/evidence
$S/drive.mjs --base http://localhost:<PORT> --out $E/<feature-id> STEP...
```

`drive.mjs` opens headless Chrome at 390x844 (mobile, `ko-KR`) and runs steps in order. It stops at the first failure, saves `fail.png`, and exits 1.

| Step | Meaning |
| --- | --- |
| `goto:/path` | Navigate relative to `--base`. |
| `click:<selector>` | Click the first match. |
| `fill:<selector>::<text>` | Type into a field. |
| `press:<key>` | Keyboard key, e.g. `Escape`. |
| `see:<selector>` / `gone:<selector>` | Wait until visible / hidden (15 s). |
| `url:<substring>` | Wait until the URL contains it. |
| `api:<METHOD> <substring>` | Wait for a matching `/api/...` response. |
| `shot:<name>` | Save `<name>.png` (full page) and `<name>.aria.yaml`. |

Selectors are Playwright selector strings. The app has no `data-testid`; use roles and accessible names:

- `role=link[name="대회"]`, `role=tab[name="라인업"]`, `role=button[name="시작하기"]`
- Substring match for names with emoji or extra text: `role=tab[name*="농구"]` (real name is `🏀 농구`), `role=button[name*="정치외교학과 로고"]`.
- `[aria-label="응원 메시지 입력"]`, `text=경기가 종료되었습니다.`

When a selector fails, open `<out>/fail.png` and run a `shot:` step on the same page; the `.aria.yaml` lists the real roles and names.

Browser: `drive.mjs` loads Playwright from the pnpm store (`node_modules/.pnpm/playwright@*`). If Playwright's own headless shell is not downloaded, it falls back to installed Google Chrome (`channel: 'chrome'`).

## Evidence

Each `--out` folder holds:

- `steps.log`: every step with `PASS`/`FAIL` and the URL after it.
- `network.jsonl`: every `/api/*` call with method, URL, status and POST body.
- `<name>.png` + `<name>.aria.yaml` for each `shot:`; `fail.png` on failure.

Proof standards:

- Drive the real user path: click the link/tab/button. `goto:` a deep URL only to reach a start state or to test URL handling itself.
- Capture the action and the result: a `url:`/`see:` step after each click, and a `shot:` of the result state.
- For write actions (cheer, cheer talk, report), prove the side effect: the `POST` line in `network.jsonl` with status 2xx, plus a second read (`api:GET ...` refetch or reload) that shows the new state.
- Do not call the API with curl to stand in for a UI action. curl against the dev API is fine to discover fixture IDs.
- Report a journey whose precondition the dev data lacks as FAIL with the reason. Never swap in an easier path and call it verified.

## Cleanup

```bash
$S/spectator.sh down $RUN_ID
# DOWN run=<RUN_ID> evidence=<run folder>/evidence
```

Kills only the pid recorded for this run and its child processes. Never `pkill next` or kill by port. Run `down` after every failed attempt too. Evidence stays at `~/.local/state/verify-spectator/<RUN_ID>/evidence/`. Delete old run folders by hand when no longer needed.

## Helpers

- `scripts/spectator.sh up|doctor|down|dir <RUN_ID>`: instance lifecycle. Running it with no args prints usage.
- `scripts/drive.mjs --base URL --out DIR STEP...`: browser driver. Header comment lists steps.
