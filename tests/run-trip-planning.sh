#!/usr/bin/env bash
# Requires PostgreSQL 15+ binaries and Node with native TypeScript support.
set -euo pipefail
cd "$(dirname "$0")/.."
root=$(mktemp -d "${TMPDIR:-/tmp}/trip-db.XXXXXX")
trap 'pg_ctl -D "$root/data" -m immediate stop >/dev/null 2>&1 || true; rm -rf -- "$root"' EXIT
initdb -D "$root/data" --username=planner_test --auth-local=trust --auth-host=reject >/dev/null
pg_ctl -D "$root/data" -l "$root/postgres.log" -o "-k '$root' -c listen_addresses=''" -w start >/dev/null
PLANNING_TEST_SOCKET="$root" node --test tests/trip-planning.test.mjs tests/clerk-name.test.mjs
