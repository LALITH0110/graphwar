#!/usr/bin/env bash
# Extracts the game logic from index.html and runs every test suite.
set -e
cd "$(dirname "$0")"
node extract.js
fail=0
for t in test_*.js; do
  if node "$t" > /dev/null 2>&1; then
    echo "OK    $t"
  else
    echo "FAIL  $t"
    node "$t" || true
    fail=1
  fi
done
exit $fail
