#!/usr/bin/env bash
# Run with: bash tests/todos.sh (PostgreSQL 15+; no app credentials needed).
set -euo pipefail
cd "$(dirname "$0")/.."
root=$(mktemp -d "${TMPDIR:-/tmp}/todos.XXXXXX")
trap 'pg_ctl -D "$root/data" -m immediate stop >/dev/null 2>&1 || true; rm -rf -- "$root"' EXIT
initdb -D "$root/data" --username=todos_test --auth-local=trust --auth-host=reject >/dev/null
pg_ctl -D "$root/data" -l "$root/postgres.log" -o "-k '$root' -c listen_addresses=''" -w start >/dev/null
TODOS_TEST_SOCKET="$root" node --test tests/todos.test.mjs
