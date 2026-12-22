#!/usr/bin/env bash
# Launch, log in, check, and tear down a manager dev server owned by one verification run.
# Usage:
#   manager.sh up [RUN_ID]      start next dev, wait until usable, print RUN_DIR and URL
#   manager.sh login RUN_ID     log in through the real form; saves the session to instance/state.json
#   manager.sh doctor RUN_ID    read-only health check of that instance (and of the session, if any)
#   manager.sh down RUN_ID      kill only the processes this run started; keep evidence
#   manager.sh dir RUN_ID       print RUN_DIR
set -euo pipefail

SKILL_DIR="$(cd "$(dirname "$0")/.." && pwd)"
REPO="$(cd "$SKILL_DIR/../../.." && pwd)"
APP="$REPO/apps/manager"
VERIFY_HOME="${VERIFY_HOME:-$HOME/.local/state/verify-manager}"
CREDS="${MANAGER_CREDS:-$HOME/.config/verify-manager.env}"
# Dev API by default: almost every manager screen writes data. Never point at api.hufscheer.com (production).
API_BASE_URL="${API_BASE_URL:-https://dev-api.hufscheer.com}"

die() { echo "ERROR: $*" >&2; exit 1; }
run_dir() { echo "$VERIFY_HOME/$1"; }
port_of() { cat "$(run_dir "$1")/instance/port"; }

# dev API CORS accepts only Origin http://localhost:3000, :11113 and :11114 (checked 2026-12-06);
# any other port gets 403 "Invalid CORS request" on every POST/PUT/PATCH/DELETE.
free_port() {
  local p
  for p in ${PORT:-3000 11114 11113}; do
    lsof -nP -iTCP:"$p" -sTCP:LISTEN >/dev/null 2>&1 || { echo "$p"; return 0; }
  done
  die "ports ${PORT:-3000 11114 11113} are all busy; writes need one of them (CORS). Free one; do not kill a server you did not start"
}

kill_tree() {
  local pid="$1" child
  for child in $(pgrep -P "$pid" 2>/dev/null || true); do kill_tree "$child"; done
  kill "$pid" 2>/dev/null || true
}

http_ok() { # url, expected substring
  local body
  body="$(curl -s -m 15 -w '\n%{http_code}' "$1")" || return 1
  [[ "${body##*$'\n'}" == 200 ]] && [[ "$body" == *"$2"* ]]
}

cmd_up() {
  local id="${1:-$(date +%Y%m%d-%H%M%S)}" dir port pid
  dir="$(run_dir "$id")"
  [[ -e "$dir/instance/pid" ]] && die "run $id already has an instance; use a new RUN_ID"
  # next dev keeps one lock per app dir: a second instance in this checkout fails.
  if pgrep -f "$APP/node_modules/.*next dev" >/dev/null 2>&1; then
    die "another next dev already runs in $APP; stop it or use another worktree (do not kill it from here)"
  fi
  for p in api-base icons toolkit ui; do
    [[ -d "$REPO/packages/$p/dist" ]] || die "packages/$p/dist missing; run: pnpm turbo run build --filter=manager^..."
  done
  mkdir -p "$dir/instance" "$dir/evidence"
  port="$(free_port)" || exit 1
  (
    cd "$APP"
    API_BASE_URL="$API_BASE_URL" NEXT_TELEMETRY_DISABLED=1 \
      exec ./node_modules/.bin/next dev --turbopack --port "$port" --hostname 127.0.0.1
  ) >"$dir/instance/server.log" 2>&1 &
  pid=$!
  echo "$pid" >"$dir/instance/pid"
  echo "$port" >"$dir/instance/port"
  printf 'API_BASE_URL=%s\nHEAD=%s\n' "$API_BASE_URL" "$(git -C "$REPO" rev-parse --short HEAD)" >"$dir/instance/env"
  for _ in $(seq 1 90); do
    kill -0 "$pid" 2>/dev/null || { tail -20 "$dir/instance/server.log"; die "next dev exited"; }
    # Ready = login page compiles AND the /api rewrite reaches the backend (organizations is public).
    if http_ok "http://127.0.0.1:$port/auth/login" "로그인" && http_ok "http://127.0.0.1:$port/api/organizations" '"id"'; then
      echo "READY run=$id url=http://localhost:$port dir=$dir"
      return 0
    fi
    sleep 2
  done
  tail -20 "$dir/instance/server.log"
  die "not ready after 180s; run: $0 down $id"
}

cmd_login() {
  local id="${1:?RUN_ID required}" dir
  dir="$(run_dir "$id")"
  [[ -f "$dir/instance/port" ]] || die "no instance for run $id; run: $0 up $id"
  [[ -f "$CREDS" ]] || die "credentials file $CREDS missing; it must define MANAGER_EMAIL and MANAGER_PASSWORD (dev API manager account)"
  set -a; . "$CREDS"; set +a
  [[ -n "${MANAGER_EMAIL:-}" && -n "${MANAGER_PASSWORD:-}" ]] || die "$CREDS must set MANAGER_EMAIL and MANAGER_PASSWORD"
  # env: values are resolved inside drive.mjs and never written to steps.log.
  "$SKILL_DIR/scripts/drive.mjs" --base "http://localhost:$(port_of "$id")" --out "$dir/evidence/login" \
    'goto:/auth/login' 'fill:[name="email"]::env:MANAGER_EMAIL' 'fill:[name="password"]::env:MANAGER_PASSWORD' \
    'click:role=button[name="로그인"]' 'api:POST manager/login' 'url-not:/auth/login' "save:$dir/instance/state.json"
  echo "LOGGED-IN run=$id state=$dir/instance/state.json"
}

cmd_doctor() {
  local id="${1:?RUN_ID required}" dir pid port ok=0 owner
  dir="$(run_dir "$id")"
  [[ -f "$dir/instance/pid" ]] || die "no instance for run $id (never started or already down)"
  pid="$(cat "$dir/instance/pid")"; port="$(port_of "$id")"
  cat "$dir/instance/env"
  echo "url=http://localhost:$port pid=$pid"
  kill -0 "$pid" 2>/dev/null && echo "OK   process alive" || { echo "FAIL process dead"; ok=1; }
  owner="$(lsof -nP -iTCP:"$port" -sTCP:LISTEN -t 2>/dev/null | head -1 || true)"
  if [[ -n "$owner" ]] && { [[ "$owner" == "$pid" ]] || pgrep -P "$pid" | grep -qx "$owner"; }; then
    echo "OK   port $port owned by this run"
  else
    echo "FAIL port $port not owned by this run (owner=${owner:-none})"; ok=1
  fi
  http_ok "http://127.0.0.1:$port/auth/login" "로그인" && echo "OK   /auth/login renders" || { echo "FAIL /auth/login"; ok=1; }
  http_ok "http://127.0.0.1:$port/api/organizations" '"id"' && echo "OK   /api rewrite reaches backend" || { echo "FAIL /api/organizations"; ok=1; }
  if [[ -f "$dir/instance/state.json" ]]; then
    local ses code
    ses="$(node -e 'const s=require(process.argv[1]);const c=s.cookies.find(c=>c.name==="HCC_SES");process.stdout.write(c?c.value:"")' "$dir/instance/state.json")"
    code="$(curl -s -o /dev/null -m 15 -w '%{http_code}' -H "Cookie: HCC_SES=$ses" "http://127.0.0.1:$port/api/leagues/manager")"
    [[ "$code" == 200 ]] && echo "OK   session valid (GET /api/leagues/manager 200)" || { echo "FAIL session rejected ($code); run: $0 login $id"; ok=1; }
  else
    echo "INFO not logged in; run: $0 login $id"
  fi
  grep -q 'https://api.hufscheer.com' "$dir/instance/env" && echo "WARN backend is PRODUCTION; do not run write journeys"
  return $ok
}

cmd_down() {
  local id="${1:?RUN_ID required}" dir pid
  dir="$(run_dir "$id")"
  [[ -f "$dir/instance/pid" ]] || { echo "nothing to stop for run $id"; return 0; }
  pid="$(cat "$dir/instance/pid")"
  kill_tree "$pid"
  sleep 1
  kill -0 "$pid" 2>/dev/null && kill -9 "$pid" 2>/dev/null || true
  mv "$dir/instance/server.log" "$dir/evidence/server.log" 2>/dev/null || true
  # instance/ holds the session cookie (state.json); it must not outlive the run.
  rm -rf "$dir/instance"
  echo "DOWN run=$id evidence=$dir/evidence"
}

case "${1:-}" in
  up) shift; cmd_up "$@" ;;
  login) shift; cmd_login "$@" ;;
  doctor) shift; cmd_doctor "$@" ;;
  down) shift; cmd_down "$@" ;;
  dir) run_dir "${2:?RUN_ID required}" ;;
  *) sed -n '2,8p' "$0"; exit 2 ;;
esac
