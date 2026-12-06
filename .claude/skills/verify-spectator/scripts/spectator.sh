#!/usr/bin/env bash
# Launch, check, and tear down a spectator dev server owned by one verification run.
# Usage:
#   spectator.sh up [RUN_ID]      start next dev, wait until usable, print RUN_DIR and URL
#   spectator.sh doctor RUN_ID    read-only health check of that instance
#   spectator.sh down RUN_ID      kill only the processes this run started; keep evidence
#   spectator.sh dir RUN_ID       print RUN_DIR
set -euo pipefail

SKILL_DIR="$(cd "$(dirname "$0")/.." && pwd)"
REPO="$(cd "$SKILL_DIR/../../.." && pwd)"
APP="$REPO/apps/spectator"
VERIFY_HOME="${VERIFY_HOME:-$HOME/.local/state/verify-spectator}"
# Dev API by default: cheer and cheer-talk journeys write data. Never point at api.hufscheer.com (production).
API_BASE_URL="${API_BASE_URL:-https://dev-api.hufscheer.com}"
SOCKET_URL="${NEXT_PUBLIC_SOCKET_URL:-wss://dev-api.hufscheer.com/ws}"

die() { echo "ERROR: $*" >&2; exit 1; }
run_dir() { echo "$VERIFY_HOME/$1"; }

# dev API CORS accepts only Origin http://localhost:3000, :11113 and :11114 (checked 2026-12-06);
# any other port gets 403 "Invalid CORS request" on every POST/PUT/PATCH/DELETE.
free_port() {
  local p
  for p in ${PORT:-3000 11113 11114}; do
    lsof -nP -iTCP:"$p" -sTCP:LISTEN >/dev/null 2>&1 || { echo "$p"; return 0; }
  done
  die "ports ${PORT:-3000 11113 11114} are all busy; writes need one of them (CORS). Free one; do not kill a server you did not start"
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
  local id="${1:-$(date +%Y%m%d-%H%M%S)}" dir port pid i
  dir="$(run_dir "$id")"
  [[ -e "$dir/instance/pid" ]] && die "run $id already has an instance; use a new RUN_ID"
  # next dev keeps one lock per app dir: a second instance in this checkout fails.
  if pgrep -f "$APP/node_modules/.*next dev" >/dev/null 2>&1; then
    die "another next dev already runs in $APP; stop it or use another worktree (do not kill it from here)"
  fi
  for p in api-base icons toolkit ui; do
    [[ -d "$REPO/packages/$p/dist" ]] || die "packages/$p/dist missing; run: pnpm turbo run build --filter=spectator^..."
  done
  mkdir -p "$dir/instance" "$dir/evidence"
  port="$(free_port)" || exit 1
  (
    cd "$APP"
    API_BASE_URL="$API_BASE_URL" NEXT_PUBLIC_SOCKET_URL="$SOCKET_URL" NEXT_TELEMETRY_DISABLED=1 \
      exec ./node_modules/.bin/next dev --turbopack --port "$port" --hostname 127.0.0.1
  ) >"$dir/instance/server.log" 2>&1 &
  pid=$!
  echo "$pid" >"$dir/instance/pid"
  echo "$port" >"$dir/instance/port"
  printf 'API_BASE_URL=%s\nNEXT_PUBLIC_SOCKET_URL=%s\nHEAD=%s\n' \
    "$API_BASE_URL" "$SOCKET_URL" "$(git -C "$REPO" rev-parse --short HEAD)" >"$dir/instance/env"
  for i in $(seq 1 90); do
    kill -0 "$pid" 2>/dev/null || { tail -20 "$dir/instance/server.log"; die "next dev exited"; }
    # Ready = page compiles AND the /api rewrite reaches the backend.
    if http_ok "http://127.0.0.1:$port/welcome" "시작하기" && http_ok "http://127.0.0.1:$port/api/organizations" '"id"'; then
      echo "READY run=$id url=http://localhost:$port dir=$dir"
      return 0
    fi
    sleep 2
  done
  tail -20 "$dir/instance/server.log"
  die "not ready after 180s; run: $0 down $id"
}

cmd_doctor() {
  local id="${1:?RUN_ID required}" dir pid port ok=0
  dir="$(run_dir "$id")"
  [[ -f "$dir/instance/pid" ]] || die "no instance for run $id (never started or already down)"
  pid="$(cat "$dir/instance/pid")"; port="$(cat "$dir/instance/port")"
  cat "$dir/instance/env"
  echo "url=http://localhost:$port pid=$pid"
  kill -0 "$pid" 2>/dev/null && echo "OK   process alive" || { echo "FAIL process dead"; ok=1; }
  local owner
  owner="$(lsof -nP -iTCP:"$port" -sTCP:LISTEN -t 2>/dev/null | head -1 || true)"
  if [[ -n "$owner" ]] && { [[ "$owner" == "$pid" ]] || pgrep -P "$pid" | grep -qx "$owner"; }; then
    echo "OK   port $port owned by this run"
  else
    echo "FAIL port $port not owned by this run (owner=${owner:-none})"; ok=1
  fi
  http_ok "http://127.0.0.1:$port/welcome" "시작하기" && echo "OK   /welcome renders" || { echo "FAIL /welcome"; ok=1; }
  http_ok "http://127.0.0.1:$port/api/organizations" '"id"' && echo "OK   /api rewrite reaches backend" || { echo "FAIL /api/organizations"; ok=1; }
  grep -q 'api.hufscheer.com' "$dir/instance/env" && ! grep -q 'dev-api' "$dir/instance/env" && echo "WARN backend is PRODUCTION; do not run write journeys"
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
  rm -rf "$dir/instance"
  echo "DOWN run=$id evidence=$dir/evidence"
}

case "${1:-}" in
  up) shift; cmd_up "$@" ;;
  doctor) shift; cmd_doctor "$@" ;;
  down) shift; cmd_down "$@" ;;
  dir) echo "$(run_dir "${2:?RUN_ID required}")" ;;
  *) sed -n '2,7p' "$0"; exit 2 ;;
esac
