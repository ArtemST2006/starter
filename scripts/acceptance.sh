#!/usr/bin/env bash
# Приёмочный smoke-тест Next.js API. Требует запущенный сервер.
# Использование: bash scripts/acceptance.sh [base_url]
set -euo pipefail

BASE="${1:-http://localhost:3000}"
pass=0
fail=0

check() {
  local name="$1" expected="$2" actual="$3"
  if [[ "$actual" == "$expected" ]]; then
    echo "  ✓ $name"; pass=$((pass + 1))
  else
    echo "  ✗ $name (ожидали $expected, получили $actual)"; fail=$((fail + 1))
  fi
}

code() { curl -s -o /dev/null -w '%{http_code}' "$@"; }

echo "Приёмка Next.js API: $BASE"

check "health 200" 200 "$(code "$BASE/api/health")"
check "empty post 400" 400 "$(code -X POST "$BASE/api/posts" -H 'Content-Type: application/json' -d '{}')"

create_result=$(curl -sS -w '\n%{http_code}' -X POST "$BASE/api/posts" \
  -H 'Content-Type: application/json' -d '{"title":"Smoke","body":"test","author":"QA"}')
create_code="${create_result##*$'\n'}"
create="${create_result%$'\n'*}"
id=$(printf '%s' "$create" | sed -E 's/.*"id":"([^"]+)".*/\1/')

check "create 201" 201 "$create_code"
check "list 200" 200 "$(code "$BASE/api/posts")"

if [[ -n "$id" && "$id" != "$create" ]]; then
  check "get 200" 200 "$(code "$BASE/api/posts/$id")"

  changes='{"title":"Updated","body":"updated body","author":"Updated author"}'
  update_result=$(curl -sS -w '\n%{http_code}' -X PUT "$BASE/api/posts/$id" \
    -H 'Content-Type: application/json' -d "$changes")
  check "update 200" 200 "${update_result##*$'\n'}"

  if saved=$(curl -fsS "$BASE/api/posts/$id") && node -e '
    const [id, expectedJson, ...responses] = process.argv.slice(1);
    const expected = JSON.parse(expectedJson);
    for (const response of responses) {
      const post = JSON.parse(response);
      if (post.id !== id || Object.keys(expected).some(key => post[key] !== expected[key])) {
        process.exit(1);
      }
    }
  ' "$id" "$changes" "${update_result%$'\n'*}" "$saved"; then
    echo "  ✓ update returns and saves all fields"; pass=$((pass + 1))
  else
    echo "  ✗ update returns and saves all fields"; fail=$((fail + 1))
  fi

  check "empty update 400" 400 "$(code -X PUT "$BASE/api/posts/$id" -H 'Content-Type: application/json' -d '{}')"
  check "delete 204" 204 "$(code -X DELETE "$BASE/api/posts/$id")"
  check "delete again 404" 404 "$(code -X DELETE "$BASE/api/posts/$id")"
else
  echo "  ✗ не удалось получить id поста"; fail=$((fail + 1))
fi

check "invalid id 400" 400 "$(code "$BASE/api/posts/no-such-id")"
check "missing valid UUID 404" 404 "$(code "$BASE/api/posts/00000000-0000-4000-8000-000000000000")"
check "update missing valid UUID 404" 404 "$(code -X PUT "$BASE/api/posts/00000000-0000-4000-8000-000000000000" \
  -H 'Content-Type: application/json' -d '{"title":"T","body":"B","author":"A"}')"

if sse=$(curl -sN --max-time 2 "$BASE/api/chat/stream" 2>/dev/null || true) \
  && [[ "$sse" == *'data: {"type":"ready"}'* ]]; then
  echo "  ✓ SSE ready"; pass=$((pass + 1))
else
  echo "  ✗ SSE ready"; fail=$((fail + 1))
fi

echo "Итог: pass=$pass fail=$fail"
[[ $fail -eq 0 ]]
