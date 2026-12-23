#!/usr/bin/env bash
set -euo pipefail
test "$PGHOST" = 127.0.0.1
test "$PGDATABASE" = club_ci
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
psql -X -v ON_ERROR_STOP=1 -At -c "set role service_role; select public.club_redeem_code('00000000-0000-4000-8000-000000000007',repeat('c',64));" > "$tmp/a" &
a=$!
psql -X -v ON_ERROR_STOP=1 -At -c "set role service_role; select public.club_redeem_code('00000000-0000-4000-8000-000000000008',repeat('c',64));" > "$tmp/b" &
b=$!
wait "$a"
wait "$b"
test "$(grep -hxc activated "$tmp/a" "$tmp/b" | awk '{s+=$1} END{print s}')" = 1
test "$(grep -hxc invalid "$tmp/a" "$tmp/b" | awk '{s+=$1} END{print s}')" = 1
test "$(psql -X -v ON_ERROR_STOP=1 -At -c "select count(*) from public.club_memberships m join public.club_activation_codes c on c.id=m.code_id where c.code_hash=repeat('c',64);")" = 1
echo 'Concurrent redemption passed: exactly one successful claimant'
